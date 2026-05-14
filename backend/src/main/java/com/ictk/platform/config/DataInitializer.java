// src/main/java/com/ictk/platform/config/DataInitializer.java
package com.ictk.platform.config;

import com.ictk.platform.domain.user.entity.User;
import com.ictk.platform.domain.user.repository.UserRepository;

import com.ictk.platform.domain.device.entity.Device;
import com.ictk.platform.domain.device.repository.DeviceRepository;

import com.ictk.platform.domain.audit.entity.AuditLog;
import com.ictk.platform.domain.audit.repository.AuditLogRepository;

import com.ictk.platform.domain.totp.entity.TotpRecord;
import com.ictk.platform.domain.totp.repository.TotpRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DeviceRepository deviceRepository;
    private final AuditLogRepository auditLogRepository;
    private final TotpRepository totpRepository;

    @Override
    public void run(ApplicationArguments args) {
        // 관리자 계정이 없으면 생성
        if (!userRepository.existsByEmail("admin@ictk.com")) {
        userRepository.save(User.builder()
                .email("admin@ictk.com")
                .password(passwordEncoder.encode("password123"))
                .name("관리자")
                .role(User.UserRole.ADMIN)
                .build());
        log.info("Admin account created");
        }

        // 기기 초기 데이터 (없으면 생성)
        if (deviceRepository.count() == 0) {
            String[] names = {"공장 게이트웨이", "창고 센서", "사무실 IoT", "서버룸 모니터", "출입 단말기"};
            Device.DeviceType[] types = Device.DeviceType.values();
            Device.DeviceStatus[] statuses = Device.DeviceStatus.values();
            String[] locations = {"서울 본사", "부산 지사", "인천 공장", "대전 R&D"};

            for (int i = 0; i < 20; i++) {
                deviceRepository.save(Device.builder()
                        .chipId(String.format("ICTK-PUF-%04d", i + 1))
                        .name(names[i % names.length] + " " + (i + 1))
                        .type(types[i % types.length])
                        .status(i % 5 == 0 ? Device.DeviceStatus.warning : Device.DeviceStatus.active)
                        .ipAddress("192.168.1." + (i + 1))
                        .location(locations[i % locations.length])
                        .firmwareVersion("v1." + i + ".0")
                        .authCount(100 + i * 10)
                        .authFailCount(i % 3)
                        .lastSeenAt(java.time.LocalDateTime.now().minusHours(i))
                        .build());
            }
            log.info("Device initial data created: 20 devices");
        }

        if (auditLogRepository.count() == 0) {
            String[] names = {"관리자 1", "관리자 2", "뷰어 1", "관리자 3"};
            String[] emails = {
                "admin@ictk.com", "admin2@ictk.com",
                "viewer@ictk.com", "admin3@ictk.com"
            };
            AuditLog.AuditAction[] actions = AuditLog.AuditAction.values();
            AuditLog.AuditResult[] results = {
                AuditLog.AuditResult.SUCCESS,
                AuditLog.AuditResult.SUCCESS,
                AuditLog.AuditResult.SUCCESS,
                AuditLog.AuditResult.FAIL,
                AuditLog.AuditResult.WARNING
            };

            for (int i = 0; i < 50; i++) {
                auditLogRepository.save(AuditLog.builder()
                        .userId((long) (i % 4 + 1))
                        .userName(names[i % names.length])
                        .userEmail(emails[i % emails.length])
                        .action(actions[i % actions.length])
                        .result(results[i % results.length])
                        .targetId(i % 3 == 0 ? "device-" + (i % 20 + 1) : null)
                        .targetName(i % 3 == 0 ? "ICTK-PUF-" + String.format("%04d", i % 20 + 1) : null)
                        .ipAddress("192.168.1." + (i % 254 + 1))
                        .userAgent(i % 2 == 0 ? "Chrome/120.0 Windows" : "Safari/17.0 macOS")
                        .detail(actions[i % actions.length].name() + " 실행")
                        .build());
            }
            log.info("Audit log initial data created: 50 logs");
        }

        if (totpRepository.count() == 0) {
            User adminUser = userRepository.findByEmail("admin@ictk.com")
                    .orElse(null);

            if (adminUser != null) {
                TotpRecord.TotpStatus[] statuses = {
                    TotpRecord.TotpStatus.active,
                    TotpRecord.TotpStatus.active,
                    TotpRecord.TotpStatus.pending,
                    TotpRecord.TotpStatus.revoked,
                    TotpRecord.TotpStatus.expired
                };
                String[] devices = {
                    "iPhone 15", "Galaxy S24",
                    "Google Pixel", "MacBook Pro", "Windows PC"
                };

                for (int i = 0; i < 10; i++) {
                    totpRepository.save(TotpRecord.builder()
                            .user(adminUser)
                            .status(statuses[i % statuses.length])
                            .deviceName(devices[i % devices.length])
                            .ipAddress("192.168.1." + (i + 1))
                            .failCount(i % 3)
                            .lastUsedAt(i % 4 == 0 ? null
                                : java.time.LocalDateTime.now().minusHours(i))
                            .expiresAt(java.time.LocalDateTime.now().plusDays(30))
                            .build());
                }
                log.info("TOTP record initial data created: 10 records");
            }
        }
    }
}