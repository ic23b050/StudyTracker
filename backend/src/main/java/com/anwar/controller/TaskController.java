package com.anwar.controller;

import com.anwar.entity.Task;
import com.anwar.repository.TaskRepository;
import com.anwar.repository.UserRepository;
import com.anwar.entity.User;
import com.anwar.dto.TaskResponse;
import com.anwar.dto.CreateTaskRequest;
import com.anwar.exception.TaskNotFoundException;
import com.anwar.dto.UpdatePriorityRequest;
import com.anwar.exception.InvalidRequestException;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    private final UserRepository userRepository;

    private final TaskRepository taskRepository;

    public TaskController(UserRepository userRepository, TaskRepository taskRepository) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
    }

    private String getCurrentUsername() {
        return SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();
    }

    private TaskResponse toTaskResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getCompleted(),
                task.getPriority(),
                task.getDueDate());
    }

    @GetMapping
    public List<TaskResponse> getAllTasks() {

        return taskRepository.findByUserUsername(getCurrentUsername())
                .stream()
                .map(this::toTaskResponse)
                .toList();
    }

    @PostMapping
    public TaskResponse createTask(@RequestBody CreateTaskRequest request) {
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setPriority(request.getPriority());
        task.setDueDate(request.getDueDate());
        task.setCompleted(false);

        User user = userRepository.findByUsername(getCurrentUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        task.setUser(user);

        Task savedTask = taskRepository.save(task);
        return toTaskResponse(savedTask);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> toggleCompletion(@PathVariable Long id) {

        return taskRepository.findByIdAndUserUsername(id, getCurrentUsername())
                .map(task -> {
                    task.setCompleted(!task.getCompleted());
                    Task savedTask = taskRepository.save(task);
                    return ResponseEntity.ok(toTaskResponse(savedTask));
                })
                .orElseThrow(() -> new TaskNotFoundException());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        return taskRepository.findByIdAndUserUsername(id, getCurrentUsername())
                .map(task -> {
                    taskRepository.delete(task);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseThrow(() -> new TaskNotFoundException());
    }

    @PutMapping("/{id}/priority")
    public ResponseEntity<TaskResponse> updatePriority(
            @PathVariable Long id,
            @RequestBody UpdatePriorityRequest request) {
        if (request.getPriority() == null) {
            throw new InvalidRequestException("Priority is required.");
        }

        return taskRepository.findByIdAndUserUsername(id, getCurrentUsername())
                .map(task -> {
                    task.setPriority(request.getPriority());
                    Task savedTask = taskRepository.save(task);
                    return ResponseEntity.ok(toTaskResponse(savedTask));
                })
                .orElseThrow(() -> new TaskNotFoundException());
    }

    @PutMapping("/{id}/dueDate")
    public ResponseEntity<TaskResponse> updateDueDate(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String dueDate = body.get("dueDate");

        return taskRepository.findByIdAndUserUsername(id, getCurrentUsername())
                .map(task -> {
                    if (dueDate == null || dueDate.isEmpty()) {
                        task.setDueDate(null);
                    } else {
                        task.setDueDate(Date.valueOf(dueDate));
                    }
                    Task savedTask = taskRepository.save(task);
                    return ResponseEntity.ok(toTaskResponse(savedTask));
                })
                .orElseThrow(() -> new TaskNotFoundException());
    }

}
