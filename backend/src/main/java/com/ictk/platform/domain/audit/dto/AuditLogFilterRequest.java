// src/main/java/com/ictk/platform/domain/audit/dto/AuditLogFilterRequest.java
package com.ictk.platform.domain.audit.dto;

import com.ictk.platform.domain.audit.entity.AuditLog;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@NoArgsConstructor
public class AuditLogFilterRequest {

    private String action;
    private String result;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate startDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate endDate;

    public AuditLog.AuditAction getAuditAction() {
        try {
            return action != null ? AuditLog.AuditAction.valueOf(action) : null;
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    public AuditLog.AuditResult getAuditResult() {
        try {
            return result != null ? AuditLog.AuditResult.valueOf(result) : null;
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    public LocalDateTime getStartDateTime() {
        return startDate != null ? startDate.atStartOfDay() : null;
    }

    public LocalDateTime getEndDateTime() {
        return endDate != null ? endDate.atTime(23, 59, 59) : null;
    }
}