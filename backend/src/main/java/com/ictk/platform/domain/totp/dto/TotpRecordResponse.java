// src/main/java/com/ictk/platform/domain/totp/dto/TotpRecordResponse.java
package com.ictk.platform.domain.totp.dto;

import com.ictk.platform.domain.totp.entity.TotpRecord;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class TotpRecordResponse {

    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private String userRole;
    private String status;
    private String deviceName;
    private String ipAddress;
    private Integer failCount;
    private LocalDateTime lastUsedAt;
    private LocalDateTime expiresAt;
    private LocalDateTime registeredAt;

    public static TotpRecordResponse from(TotpRecord record) {
        return TotpRecordResponse.builder()
                .id(record.getId())
                .userId(record.getUser().getId())
                .userName(record.getUser().getName())
                .userEmail(record.getUser().getEmail())
                .userRole(record.getUser().getRole().name())
                .status(record.getStatus().name())
                .deviceName(record.getDeviceName())
                .ipAddress(record.getIpAddress())
                .failCount(record.getFailCount())
                .lastUsedAt(record.getLastUsedAt())
                .expiresAt(record.getExpiresAt())
                .registeredAt(record.getRegisteredAt())
                .build();
    }
}