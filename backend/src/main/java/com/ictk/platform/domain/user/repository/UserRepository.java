// src/main/java/com/ictk/platform/domain/user/repository/UserRepository.java
package com.ictk.platform.domain.user.repository;

import com.ictk.platform.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}