package com.jgroup.jtasks.users;

import com.jgroup.jtasks.authorization.roles.Role;
import com.jgroup.jtasks.commons.EmailNormalizer;
import com.jgroup.jtasks.commons.InvalidOTPException;
import com.jgroup.jtasks.commons.MembershipStatus;
import com.jgroup.jtasks.commons.MessageResponse;
import com.jgroup.jtasks.jwt.JwtService;
import com.jgroup.jtasks.otp.OTP;
import com.jgroup.jtasks.otp.OTPRepository;
import com.jgroup.jtasks.otp.OTPService;
import com.jgroup.jtasks.workspaces.domains.WorkspaceMember;
import com.jgroup.jtasks.workspaces.dto.WorkspaceMemberResponse;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceMemberRepository;
import com.jgroup.jtasks.workspaces.repositories.WorkspaceRepository;
import jakarta.persistence.EntityExistsException;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;


@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {
    @Value("${app.otp.max-tries}")
    private int maxTries;

    private final OTPService otpService;
    private final JwtService jwtService;
    private final OTPRepository otpRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final WorkspaceRepository workspaceRepository;
    private final AuthenticationManager authenticationManager;
    private final WorkspaceMemberRepository workspaceMemberRepository;

    @Transactional
    public UserResponse createUser(UserRequest request) {
        String email = EmailNormalizer.normalize(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new EntityExistsException("User with this email already exist");
        }
        User user = new User();
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setStatus(Status.ACTIVE);
        user = userRepository.save(user);

        otpService.generate(user);
        return user.response();
    }

    public LoginResponse login(@Valid LoginRequest req) {
        try {
            String email = EmailNormalizer.normalize(req.email());
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, req.password())
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);
            User user = (User) authentication.getPrincipal();

            assert user != null;

            String jwt = jwtService.generate(user);
            return new LoginResponse(jwt, user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(), user.getEmailVerified());
        } catch (BadCredentialsException _) {
            throw new SecurityException("Invalid email or password");
        }
    }

    @Transactional(readOnly = true)
    public UserResponse profile(User user) {
        return userRepository
                .findById(user.getId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"))
                .response();
    }

    @Transactional
    public UserResponse update(UUID id, UserUpdate request) {
        var user = userRepository
                .findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setEmail(request.email());
        return userRepository.save(user).response();
    }

    @Transactional(readOnly = true)
    public Authorities getAuthorities(UUID userId, String workspaceSlug) {
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        var workspace = workspaceRepository.findBySlug(workspaceSlug)
                .orElseThrow(() -> new EntityNotFoundException("Workspace not found"));

        var membership = workspaceMemberRepository.findByUserIdAndWorkspaceId(user.getId(), workspace.getId())
                .orElseThrow(() -> new AccessDeniedException("You are not authorized to view this workspace."));

        var roles = membership.getRoles().stream().map(Role::getName).collect(Collectors.toSet());
        var privileges = new HashSet<String>();
        for (var role : membership.getRoles()) {
            privileges.addAll(role.getPrivileges().stream().map(p -> p.getName().name()).collect(Collectors.toSet()));
        }
        return new Authorities(roles, privileges);
    }

    @Transactional(readOnly = true)
    public List<WorkspaceMemberResponse> getMemberships(User currentUser, UUID userId) {
        if (!currentUser.getId().equals(userId)) {
            throw new AccessDeniedException("You are not authorized to view these sets of workspaces");
        }
        var memberships = workspaceMemberRepository.findAllByUserIdAndStatusEquals(userId, MembershipStatus.ACTIVE);
        return memberships.stream().map(WorkspaceMember::response).toList();
    }

    @Transactional(noRollbackFor = InvalidOTPException.class)
    public MessageResponse verifyEmail(User currentUser, VerifyEmailRequest request) {
        User user = userRepository.findById(currentUser.getId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        if (user.getEmailVerified()) {
            throw new SecurityException("Email is already verified");
        }

        OTP otp = otpRepository.findFirstByUserIdOrderByCreatedAtDesc(user.getId())
                .orElseThrow(() -> new EntityNotFoundException("OTP not found"));

        String otpErrorMsg = "The provided code is invalid. Please enter a valid code.";
        if (!otp.isValid() || otp.getTries() >= maxTries) {
            throw new InvalidOTPException(otpErrorMsg);
        }

        if (!passwordEncoder.matches(request.code(), otp.getCodeHash())) {
            otp.setTries(otp.getTries() + 1);
            throw new InvalidOTPException(otpErrorMsg);
        }

        user.setEmailVerified(true);
        otp.setUsed(true);
        return new MessageResponse("Email verified successfully");
    }


    @Transactional
    public MessageResponse resendVerification(User currentUser) {
        User user = userRepository.findById(currentUser.getId())
            .orElseThrow(() -> new EntityNotFoundException("User not found"));
        otpService.resend(user);
        return new MessageResponse("Verification code sent successfully");
    }
}
