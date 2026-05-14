// src/main/java/com/ictk/platform/domain/audit/service/AuditService.java
package com.ictk.platform.domain.audit.service;

import com.ictk.platform.domain.audit.dto.AuditLogFilterRequest;
import com.ictk.platform.domain.audit.dto.AuditLogResponse;
import com.ictk.platform.domain.audit.entity.AuditLog;
import com.ictk.platform.domain.audit.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    // 감사 로그 목록 조회 (필터링)
    @Transactional(readOnly = true)
    public List<AuditLogResponse> getLogs(AuditLogFilterRequest filter) {
        return auditLogRepository.findWithFilters(
                filter.getAuditAction(),
                filter.getAuditResult(),
                filter.getStartDateTime(),
                filter.getEndDateTime()
        ).stream().map(AuditLogResponse::from).toList();
    }

    // 감사 로그 기록 (다른 서비스에서 호출)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(
            Long userId,
            String userName,
            String userEmail,
            AuditLog.AuditAction action,
            AuditLog.AuditResult result,
            String targetId,
            String targetName,
            String ipAddress,
            String userAgent,
            String detail
    ) {
        auditLogRepository.save(AuditLog.builder()
                .userId(userId)
                .userName(userName)
                .userEmail(userEmail)
                .action(action)
                .result(result)
                .targetId(targetId)
                .targetName(targetName)
                .ipAddress(ipAddress)
                .userAgent(userAgent)
                .detail(detail)
                .build());
    }
}