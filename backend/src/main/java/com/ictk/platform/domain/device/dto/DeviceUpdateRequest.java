// src/main/java/com/ictk/platform/domain/device/dto/DeviceUpdateRequest.java
package com.ictk.platform.domain.device.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class DeviceUpdateRequest {

    @NotBlank(message = "기기 이름을 입력해주세요")
    private String name;

    private String location;
}