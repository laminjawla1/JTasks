package com.jgroup.jtasks.otp;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OTPRepository extends JpaRepository<OTP, UUID> {
    Optional<OTP> findFirstByUserIdOrderByCreatedAtDesc(UUID userId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
    UPDATE OTP otp
    SET otp.expiresAt = :now
    WHERE otp.user.id = :userId
      AND otp.expiresAt > :now
      AND otp.used = false
""")
    int bulkUpdateOTPExpiry(UUID userId, Instant now);
}
