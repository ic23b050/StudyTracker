package com.anwar.repository;

import com.anwar.entity.Task;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserUsername(String username);

    Optional<Task> findByIdAndUserUsername(
            Long id,
            String username);
}