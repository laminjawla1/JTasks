package com.jgroup.jtasks.commons;

import org.springframework.stereotype.Component;
import java.util.Locale;

@Component
public class EmailNormalizer {

    public static String normalize(String email) {
        String trimmed = email.trim().toLowerCase(Locale.ROOT);
        int atIndex = trimmed.lastIndexOf('@');
        if (atIndex <= 0) {
            return trimmed;
        }

        String localPart = trimmed.substring(0, atIndex);
        String domain = trimmed.substring(atIndex + 1);

        // Optional: Strip '+alias' sub-addressing
        int plusIndex = localPart.indexOf('+');
        if (plusIndex != -1) {
            localPart = localPart.substring(0, plusIndex);
        }

        // Optional: Normalize Gmail/Googlemail dots
        if (domain.equals("gmail.com") || domain.equals("googlemail.com")) {
            localPart = localPart.replace(".", "");
            domain = "gmail.com";
        }

        return localPart + "@" + domain;
    }
}

