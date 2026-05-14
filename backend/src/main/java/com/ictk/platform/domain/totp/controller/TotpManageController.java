// src/main/java/com/ictk/platform/domain/totp/controller/TotpManageController.java
package com.ictk.platform.domain.totp.controller;

import com.ictk.platform.common.response.ApiResponse;
import com.ictk.platform.domain.totp.dto.TotpRecordResponse;
import com.ictk.platform.domain.totp.service.TotpManageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/totp")
@RequiredArgsConstructor
public class TotpManageController {

    private final TotpManageService totpManageService;

    // TOTP 목록
    @GetMapping
    public ResponseEntity<ApiResponse<List<TotpRecordResponse>>> getRecords() {
        return ResponseEntity.ok(ApiResponse.success(totpManageService.getRecords()));
    }

    // TOTP 상세
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TotpRecordResponse>> getRecord(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.success(totpManageService.getRecord(id)));
    }

    // TOTP 폐기
    @PutMapping("/{id}/revoke")
    public ResponseEntity<ApiResponse<TotpRecordResponse>> revoke(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.success(totpManageService.revoke(id)));
    }

    // TOTP 활성화
    @PutMapping("/{id}/activate")
    public ResponseEntity<ApiResponse<TotpRecordResponse>> activate(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.success(totpManageService.activate(id)));
    }
}