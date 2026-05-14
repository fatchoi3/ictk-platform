// src/main/java/com/ictk/platform/domain/audit/repository/AuditLogRepository.java
package com.ictk.platform.domain.audit.repository;

import com.ictk.platform.domain.audit.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    // 날짜 범위 + 액션 + 결과 필터링
    @Query("""
        SELECT a FROM AuditLog a
        WHERE (:action IS NULL OR a.action = :action)
        AND (:result IS NULL OR a.result = :result)
        AND (:startDate IS NULL OR a.createdAt >= :startDate)
        AND (:endDate IS NULL OR a.createdAt <= :endDate)
        ORDER BY a.createdAt DESC
    """)
    List<AuditLog> findWithFilters(
        @Param("action") AuditLog.AuditAction action,
        @Param("result") AuditLog.AuditResult result,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
}