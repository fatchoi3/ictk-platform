// src/main/java/com/ictk/platform/domain/auth/controller/AuthController.java
package com.ictk.platform.domain.auth.controller;

import com.ictk.platform.common.response.ApiResponse;
import com.ictk.platform.domain.auth.dto.*;
import com.ictk.platform.domain.auth.service.AuthService;
import com.ictk.platform.security.JwtTokenProvider;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;  // ← 추가

    // 로그인
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request
    ) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // TOTP 설정 (QR코드 발급)
    @PostMapping("/totp/setup")
    public ResponseEntity<ApiResponse<TotpSetupResponse>> setupTotp(
            @RequestHeader("Authorization") String authorization  // ← 변경
    ) {
        // Bearer 토큰에서 이메일 직접 추출
        String token = authorization.replace("Bearer ", "");
        String email = jwtTokenProvider.getEmail(token);

        TotpSetupResponse response = authService.setupTotp(email);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    // TOTP 검증
    @PostMapping("/totp/verify")
    public ResponseEntity<ApiResponse<LoginResponse>> verifyTotp(
            @Valid @RequestBody TotpVerifyRequest request
    ) {
        LoginResponse response = authService.verifyTotp(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}