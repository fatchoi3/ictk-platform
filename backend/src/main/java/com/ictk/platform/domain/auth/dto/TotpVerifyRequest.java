// src/main/java/com/ictk/platform/domain/auth/dto/TotpVerifyRequest.java
package com.ictk.platform.domain.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class TotpVerifyRequest {

    @NotBlank(message = "이메일을 입력해주세요")
    private String email;

    @NotBlank(message = "코드를 입력해주세요")
    @Size(min = 6, max = 6, message = "6자리 코드를 입력해주세요")
    private String code;
}