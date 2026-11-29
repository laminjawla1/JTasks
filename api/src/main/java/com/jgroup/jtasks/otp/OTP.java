package com.jgroup.jtasks.otp;

import com.jgroup.jtasks.commons.BaseEntity;
import com.jgroup.jtasks.users.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Value;

import java.time.Instant;

import static java.lang.IO.println;

@Entity
@Getter
@Setter
@Table(name = "otp")
public class OTP extends BaseEntity {

    @Column(nullable = false)
    private String codeHash;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private boolean used = false;

    @Column(nullable = false)
    private int tries = 0;

    @Column(nullable = false)
    private Instant expiresAt;

    public boolean isExpired() {
        return Instant.now().isAfter(expiresAt);
    }

    public boolean isValid() {
        return !isExpired() && !used;
    }
}