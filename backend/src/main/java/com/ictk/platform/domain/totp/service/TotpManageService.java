// src/main/java/com/ictk/platform/domain/totp/service/TotpManageService.java
package com.ictk.platform.domain.totp.service;

import com.ictk.platform.domain.totp.dto.TotpRecordResponse;
import com.ictk.platform.domain.totp.entity.TotpRecord;
import com.ictk.platform.domain.totp.repository.TotpRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TotpManageService {

    private final TotpRepository totpRepository;

    // TOTP 전체 목록 조회
    @Transactional(readOnly = true)
    public List<TotpRecordResponse> getRecords() {
        return totpRepository.findAllByOrderByRegisteredAtDesc()
                .stream()
                .map(TotpRecordResponse::from)
                .toList();
    }

    // TOTP 상세 조회
    @Transactional(readOnly = true)
    public TotpRecordResponse getRecord(Long id) {
        TotpRecord record = totpRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("TOTP 레코드를 찾을 수 없습니다"));
        return TotpRecordResponse.from(record);
    }

    // TOTP 폐기
    @Transactional
    public TotpRecordResponse revoke(Long id) {
        TotpRecord record = totpRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("TOTP 레코드를 찾을 수 없습니다"));

        if (record.getStatus() == TotpRecord.TotpStatus.revoked) {
            throw new RuntimeException("이미 폐기된 TOTP입니다");
        }

        record.revoke();
        return TotpRecordResponse.from(totpRepository.save(record));
    }

    // TOTP 활성화
    @Transactional
    public TotpRecordResponse activate(Long id) {
        TotpRecord record = totpRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("TOTP 레코드를 찾을 수 없습니다"));

        if (record.getStatus() == TotpRecord.TotpStatus.active) {
            throw new RuntimeException("이미 활성화된 TOTP입니다");
        }

        record.activate();
        return TotpRecordResponse.from(totpRepository.save(record));
    }
}