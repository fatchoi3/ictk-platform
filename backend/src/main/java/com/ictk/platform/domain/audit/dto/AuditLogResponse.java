// src/main/java/com/ictk/platform/domain/audit/dto/AuditLogResponse.java
package com.ictk.platform.domain.audit.dto;

import com.ictk.platform.domain.audit.entity.AuditLog;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class AuditLogResponse {

    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private String action;
    private String result;
    private String targetId;
    private String targetName;
    private String ipAddress;
    private String userAgent;
    private String detail;
    private LocalDateTime createdAt;

    public static AuditLogResponse from(AuditLog log) {
        return AuditLogResponse.builder()
                .id(log.getId())
                .userId(log.getUserId())
                .userName(log.getUserName())
                .userEmail(log.getUserEmail())
                .action(log.getAction().name())
                .result(log.getResult().name())
                .targetId(log.getTargetId())
                .targetName(log.getTargetName())
                .ipAddress(log.getIpAddress())
                .userAgent(log.getUserAgent())
                .detail(log.getDetail())
                .createdAt(log.getCreatedAt())
                .build();
    }
}