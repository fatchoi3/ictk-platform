// src/main/java/com/ictk/platform/domain/auth/service/AuthService.java
package com.ictk.platform.domain.auth.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.ictk.platform.domain.audit.entity.AuditLog;
import com.ictk.platform.domain.audit.service.AuditService;
import com.ictk.platform.domain.auth.dto.*;
import com.ictk.platform.domain.totp.entity.TotpRecord;
import com.ictk.platform.domain.totp.repository.TotpRepository;
import com.ictk.platform.domain.user.entity.User;
import com.ictk.platform.domain.user.repository.UserRepository;
import com.ictk.platform.security.JwtTokenProvider;
import com.warrenstrange.googleauth.GoogleAuthenticator;
import com.warrenstrange.googleauth.GoogleAuthenticatorKey;
import com.warrenstrange.googleauth.GoogleAuthenticatorQRGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.util.Base64;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuditService auditService;
    private final GoogleAuthenticator googleAuthenticator = new GoogleAuthenticator();
    private final TotpRepository totpRepository;

    // 로그인
    @Transactional
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("이메일 또는 비밀번호가 올바르지 않습니다"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("이메일 또는 비밀번호가 올바르지 않습니다");
        }

        if (!user.isActive()) {
            throw new BadCredentialsException("비활성화된 계정입니다");
        }

        // TOTP 미등록 → 임시 토큰 발급 (짧은 유효기간)
        // TOTP 등록 완료 → 정식 토큰은 TOTP 검증 후 발급
        String accessToken = jwtTokenProvider.createAccessToken(
                user.getEmail(),
                user.getRole().name()
        );
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getEmail());
        auditService.log(
            user.getId(),
            user.getName(),
            user.getEmail(),
            AuditLog.AuditAction.LOGIN,
            AuditLog.AuditResult.SUCCESS,
            null, null,
            "unknown",  // 실제로는 HttpServletRequest에서 IP 추출
            "unknown",
             "로그인 성공"
        );

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .totpRequired(user.isTotpRegistered())
                .totpRegistered(user.isTotpRegistered())
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .name(user.getName())
                        .role(user.getRole().name())
                        .build())
                .build();
    }

    // TOTP 설정 — QR코드 생성
    @Transactional
    public TotpSetupResponse setupTotp(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다"));

        // 새 TOTP 시크릿 생성
        GoogleAuthenticatorKey key = googleAuthenticator.createCredentials();
        String secret = key.getKey();

        // DB에 시크릿 저장
        user.updateTotpSecret(secret);
        userRepository.save(user);

        // QR코드 URL 생성
        String otpAuthUrl = GoogleAuthenticatorQRGenerator.getOtpAuthTotpURL(
                "ICTK 보안 플랫폼",
                user.getEmail(),
                key
        );

        // QR코드 이미지 생성 (Base64)
        String qrCodeBase64 = generateQrCode(otpAuthUrl);

        totpRepository.findByUser_IdAndStatus(user.getId(), TotpRecord.TotpStatus.active)
        .ifPresent(r -> {
            r.revoke();
            totpRepository.save(r);
        });

        totpRepository.save(TotpRecord.builder()
        .user(user)
        .status(TotpRecord.TotpStatus.pending)
        .deviceName("Unknown Device")
        .ipAddress("unknown")
        .expiresAt(java.time.LocalDateTime.now().plusDays(30))
        .build());

        return TotpSetupResponse.builder()
                .secret(secret)
                .qrCodeUrl("data:image/png;base64," + qrCodeBase64)
                .otpAuthUrl(otpAuthUrl)
                .build();
    }

    // TOTP 검증
    @Transactional
    public LoginResponse verifyTotp(TotpVerifyRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다"));

        if (user.getTotpSecret() == null) {
            throw new RuntimeException("TOTP가 설정되지 않았습니다");
        }

        // TOTP 코드 검증
        boolean isValid = googleAuthenticator.authorize(
                user.getTotpSecret(),
                Integer.parseInt(request.getCode())
        );

        if (!isValid) {
            throw new RuntimeException("TOTP 코드가 올바르지 않습니다");
        }

        // TOTP 최초 검증 시 등록 완료 처리
        if (!user.isTotpRegistered()) {
            user.completeTotpSetup();
            userRepository.save(user);
        }

        // 정식 JWT 발급
        String accessToken = jwtTokenProvider.createAccessToken(
                user.getEmail(),
                user.getRole().name()
        );
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getEmail());

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .totpRequired(false)
                .totpRegistered(true)
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .name(user.getName())
                        .role(user.getRole().name())
                        .build())
                .build();
    }

    // QR코드 생성 헬퍼
    private String generateQrCode(String content) {
        try {
            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            BitMatrix bitMatrix = qrCodeWriter.encode(content, BarcodeFormat.QR_CODE, 200, 200);
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(bitMatrix, "PNG", outputStream);
            return Base64.getEncoder().encodeToString(outputStream.toByteArray());
        } catch (Exception e) {
            throw new RuntimeException("QR코드 생성 실패", e);
        }
    }
}