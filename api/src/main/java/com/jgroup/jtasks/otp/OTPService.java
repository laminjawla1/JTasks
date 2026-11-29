package com.jgroup.jtasks.otp;

import com.jgroup.jtasks.commons.EmailService;
import com.jgroup.jtasks.users.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class OTPService {

    @Value("${app.otp.expiration}")
    private Duration otpExpiresAt;

    private final EmailService emailService;
    private final OTPRepository otpRepository;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public void generate(User user) {
        Instant now = Instant.now();

        String code = generateCode();
        String codeHash = passwordEncoder.encode(code);

        OTP otp = new OTP();
        otp.setCodeHash(codeHash);
        otp.setUser(user);
        otp.setExpiresAt(now.plus(otpExpiresAt));
        otpRepository.save(otp);
        log.info("OTP Generate: {}", code);
        send(user.getEmail(), code);
    }


    private String generateCode() {
        return String.format("%06d", secureRandom.nextInt(1_000_000));
    }

    private void send(String recipient, String code) {
        emailService.sendOtpEmail(recipient, code);
        log.info("OTP sent");
    }

    public void resend(User user) {
        generate(user);
    }
}
