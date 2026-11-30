package com.jgroup.jtasks.commons;

import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${app.mail.from}")
    private String from;

    @Value("${app.otp.expiration}")
    private String expiration;

    @Value("${app.otp.max-tries}")
    private int otpMaxTries;


    @Async
    public void sendOtpEmail(String recipient, String otp) {

        Context context = new Context();
        context.setVariable("otp", otp);
        context.setVariable("expiryMinutes", expiration.replace("m", ""));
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
            log.info("Verification OTP email sent");

        } catch (Exception e) {
            throw new RuntimeException("Failed to send OTP email", e);
        }
    }
}
