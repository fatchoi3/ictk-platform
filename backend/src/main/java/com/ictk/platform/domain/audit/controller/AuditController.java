// src/main/java/com/ictk/platform/domain/audit/controller/AuditController.java
package com.ictk.platform.domain.audit.controller;

import com.ictk.platform.common.response.ApiResponse;
import com.ictk.platform.domain.audit.dto.AuditLogFilterRequest;
import com.ictk.platform.domain.audit.dto.AuditLogResponse;
import com.ictk.platform.domain.audit.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditService auditService;

    // 감사 로그 목록 (쿼리 파라미터로 필터링)
    @GetMapping
    public ResponseEntity<ApiResponse<List<AuditLogResponse>>> getLogs(
            AuditLogFilterRequest filter
    ) {
        return ResponseEntity.ok(ApiResponse.success(auditService.getLogs(filter)));
    }
}