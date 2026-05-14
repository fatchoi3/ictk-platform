// src/main/java/com/ictk/platform/domain/auth/dto/TotpSetupResponse.java
package com.ictk.platform.domain.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TotpSetupResponse {
    private String secret;
    private String qrCodeUrl;    // base64 인코딩된 QR 이미지
    private String otpAuthUrl;   // otpauth:// URL
}