// src/main/java/com/ictk/platform/domain/device/dto/DeviceResponse.java
package com.ictk.platform.domain.device.dto;

import com.ictk.platform.domain.device.entity.Device;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class DeviceResponse {

    private Long id;
    private String chipId;
    private String name;
    private String type;
    private String status;
    private String ipAddress;
    private String location;
    private String firmwareVersion;
    private Integer authCount;
    private Integer authFailCount;
    private LocalDateTime lastSeenAt;
    private LocalDateTime registeredAt;

    public static DeviceResponse from(Device device) {
        return DeviceResponse.builder()
                .id(device.getId())
                .chipId(device.getChipId())
                .name(device.getName())
                .type(device.getType().name())
                .status(device.getStatus().name())
                .ipAddress(device.getIpAddress())
                .location(device.getLocation())
                .firmwareVersion(device.getFirmwareVersion())
                .authCount(device.getAuthCount())
                .authFailCount(device.getAuthFailCount())
                .lastSeenAt(device.getLastSeenAt())
                .registeredAt(device.getRegisteredAt())
                .build();
    }
}