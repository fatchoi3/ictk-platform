// src/main/java/com/ictk/platform/domain/device/service/DeviceService.java
package com.ictk.platform.domain.device.service;

import com.ictk.platform.domain.device.dto.DeviceResponse;
import com.ictk.platform.domain.device.dto.DeviceUpdateRequest;
import com.ictk.platform.domain.device.entity.Device;
import com.ictk.platform.domain.device.repository.DeviceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DeviceService {

    private final DeviceRepository deviceRepository;

    // 기기 목록 조회
    @Transactional(readOnly = true)
    public List<DeviceResponse> getDevices() {
        return deviceRepository.findAll()
                .stream()
                .map(DeviceResponse::from)
                .toList();
    }

    // 기기 상세 조회
    @Transactional(readOnly = true)
    public DeviceResponse getDevice(Long id) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("기기를 찾을 수 없습니다"));
        return DeviceResponse.from(device);
    }

    // 기기 수정
    @Transactional
    public DeviceResponse updateDevice(Long id, DeviceUpdateRequest request) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("기기를 찾을 수 없습니다"));
        device.update(request.getName(), request.getLocation());
        return DeviceResponse.from(deviceRepository.save(device));
    }
}