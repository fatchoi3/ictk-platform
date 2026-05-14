// src/main/java/com/ictk/platform/domain/device/controller/DeviceController.java
package com.ictk.platform.domain.device.controller;

import com.ictk.platform.common.response.ApiResponse;
import com.ictk.platform.domain.device.dto.DeviceResponse;
import com.ictk.platform.domain.device.dto.DeviceUpdateRequest;
import com.ictk.platform.domain.device.service.DeviceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/devices")
@RequiredArgsConstructor
public class DeviceController {

    private final DeviceService deviceService;

    // 기기 목록
    @GetMapping
    public ResponseEntity<ApiResponse<List<DeviceResponse>>> getDevices() {
        return ResponseEntity.ok(ApiResponse.success(deviceService.getDevices()));
    }

    // 기기 상세
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DeviceResponse>> getDevice(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(deviceService.getDevice(id)));
    }

    // 기기 수정
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<DeviceResponse>> updateDevice(
            @PathVariable Long id,
            @Valid @RequestBody DeviceUpdateRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success(deviceService.updateDevice(id, request)));
    }
}