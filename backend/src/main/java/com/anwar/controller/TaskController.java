package com.anwar.controller;

import com.anwar.dto.CreateTaskRequest;
import com.anwar.dto.TaskResponse;
import com.anwar.dto.UpdateCompletionRequest;
import com.anwar.dto.UpdateDueDateRequest;
import com.anwar.dto.UpdatePriorityRequest;
import com.anwar.entity.Task;
import com.anwar.service.TaskService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/tasks")
@CrossOrigin(origins = "http://localhost:5173")
@AllArgsConstructor
public class TaskController {

  private final TaskService taskService;

  private String getCurrentUsername() {
    return SecurityContextHolder.getContext().getAuthentication().getName();
  }

  private TaskResponse toTaskResponse(Task task) {
    return new TaskResponse(
        task.getId(),
        task.getTitle(),
        task.getCompleted(),
        task.getPriority(),
        task.getDueDate() == null ? null : task.getDueDate().toLocalDate());
  }

  // Get all tasks for the current user.
  @GetMapping
  public List<TaskResponse> getAllTasks() {

    return taskService.getTasksForUser(getCurrentUsername()).stream()
        .map(this::toTaskResponse)
        .toList();
  }

  // Create a new task for the current user.
  @PostMapping
  public TaskResponse createTask(@Valid @RequestBody CreateTaskRequest request) {
    Task savedTask = taskService.createTaskForUser(getCurrentUsername(), request);
    return toTaskResponse(savedTask);
  }

  // Change the completion status of a task for the current user.
  @PutMapping("/{id}/completion")
  public ResponseEntity<TaskResponse> updateCompletion(
      @PathVariable Long id, @Valid @RequestBody UpdateCompletionRequest request) {

    Task task =
        taskService.updateCompletionForUser(getCurrentUsername(), id, request.getCompleted());

    return ResponseEntity.ok(toTaskResponse(task));
  }

  // Delete a task for the current user.
  @DeleteMapping("/{id}")
  public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
    taskService.deleteTaskForUser(getCurrentUsername(), id);
    return ResponseEntity.noContent().build();
  }

  // Update the priority of a task for the current user
  @PutMapping("/{id}/priority")
  public ResponseEntity<TaskResponse> updatePriority(
      @PathVariable Long id, @RequestBody UpdatePriorityRequest request) {
    Task task = taskService.updatePriorityForUser(getCurrentUsername(), id, request.getPriority());
    return ResponseEntity.ok(toTaskResponse(task));
  }

  // Update the due date of a task for the current user
  @PutMapping("/{id}/dueDate")
  public ResponseEntity<TaskResponse> updateDueDate(
      @PathVariable Long id, @RequestBody UpdateDueDateRequest request) {

    Task task = taskService.updateDueDateForUser(getCurrentUsername(), id, request.getDueDate());
    return ResponseEntity.ok(toTaskResponse(task));
  }
}
