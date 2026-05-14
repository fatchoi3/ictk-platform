// src/main/java/com/ictk/platform/domain/device/entity/Device.java
package com.ictk.platform.domain.device.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "devices")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Device {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "chip_id", nullable = false, unique = true)
    private String chipId;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DeviceType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private DeviceStatus status = DeviceStatus.active;

    @Column(name = "ip_address")
    private String ipAddress;

    private String location;

    @Column(name = "firmware_version")
    private String firmwareVersion;

    @Column(name = "auth_count")
    @Builder.Default
    private Integer authCount = 0;

    @Column(name = "auth_fail_count")
    @Builder.Default
    private Integer authFailCount = 0;

    @Column(name = "last_seen_at")
    private LocalDateTime lastSeenAt;

    @CreatedDate
    @Column(name = "registered_at", updatable = false)
    private LocalDateTime registeredAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public void update(String name, String location) {
        this.name = name;
        this.location = location;
    }

    public enum DeviceType { IoT, Gateway, Server, Mobile }
    public enum DeviceStatus { active, warning, error, offline }
}