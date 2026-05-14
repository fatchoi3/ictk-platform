// src/main/java/com/ictk/platform/domain/auth/dto/LoginResponse.java
package com.ictk.platform.domain.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private String accessToken;
    private String refreshToken;
    private UserInfo user;
    private boolean totpRequired;    // TOTP 인증 필요 여부
    private boolean totpRegistered;  // TOTP 등록 여부

    @Getter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private Long id;
        private String email;
        private String name;
        private String role;
    }
}