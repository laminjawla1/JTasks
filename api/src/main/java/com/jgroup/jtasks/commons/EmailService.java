package com.jgroup.jtasks.commons;

import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${app.mail.from}")
    private String from;

    @Value("${app.otp.expiration}")
    private Duration expiresAt;

    @Value("${app.otp.max-tries}")
    private int otpMaxTries;


    public void sendOtpEmail(String recipient, String otp) {

        Context context = new Context();
        context.setVariable("otp", otp);
        context.setVariable("expiresAt", expiresAt);
        context.setVariable("maxTries", otpMaxTries);

        String html = templateEngine.process("emails/email-verification-otp", context);

        try {
            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(
                    message, true, "UTF-8"
            );

            helper.setFrom(from);
            helper.setTo(recipient);
            helper.setSubject("Your Verification Code");
            helper.setText(html, true);

            mailSender.send(message);

        } catch (Exception e) {
            throw new RuntimeException("Failed to send OTP email", e);
        }
    }
}
