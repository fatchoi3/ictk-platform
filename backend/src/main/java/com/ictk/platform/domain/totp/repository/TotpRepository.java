// src/main/java/com/ictk/platform/domain/totp/repository/TotpRepository.java
package com.ictk.platform.domain.totp.repository;

import com.ictk.platform.domain.totp.entity.TotpRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TotpRepository extends JpaRepository<TotpRecord, Long> {
    List<TotpRecord> findAllByOrderByRegisteredAtDesc();
    Optional<TotpRecord> findByUser_IdAndStatus(
        Long userId, TotpRecord.TotpStatus status
    );
}