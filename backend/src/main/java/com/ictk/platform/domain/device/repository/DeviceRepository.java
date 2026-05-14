// src/main/java/com/ictk/platform/domain/device/repository/DeviceRepository.java
package com.ictk.platform.domain.device.repository;

import com.ictk.platform.domain.device.entity.Device;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DeviceRepository extends JpaRepository<Device, Long> {
    Optional<Device> findByChipId(String chipId);
}