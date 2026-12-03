package com.anwar.service;

import com.anwar.dto.CreateTaskRequest;
import com.anwar.entity.Task;
import com.anwar.entity.User;
import com.anwar.enums.Priority;
import com.anwar.exception.InvalidRequestException;
import com.anwar.exception.TaskNotFoundException;
import com.anwar.repository.TaskRepository;
import com.anwar.repository.UserRepository;
import java.sql.Date;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

  private final TaskRepository taskRepository;
  private final UserRepository userRepository;

  public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
    this.taskRepository = taskRepository;
    this.userRepository = userRepository;
  }

  private Task findOwnedTask(String username, Long taskId) {
    return taskRepository
        .findByIdAndUserUsername(taskId, username)
        .orElseThrow(() -> new TaskNotFoundException());
  }

  public List<Task> getTasksForUser(String username) {
    return taskRepository.findByUserUsername(username);
  }

  @Transactional
  public Task createTaskForUser(String username, CreateTaskRequest request) {
    User user =
        userRepository
            .findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
    Task newTask = new Task();
    newTask.setTitle(request.getTitle());
    newTask.setPriority(request.getPriority() == null ? Priority.MEDIUM : request.getPriority());
    newTask.setDueDate(request.getDueDate());
    newTask.setCompleted(false);
    newTask.setUser(user);

    return taskRepository.save(newTask);
  }

  @Transactional
  public Task updateCompletionForUser(String username, Long taskId, boolean completed) {

    Task task = findOwnedTask(username, taskId);
    task.setCompleted(completed);

    return taskRepository.save(task);
  }

  @Transactional
  public void deleteTaskForUser(String username, Long taskId) {
    Task task = findOwnedTask(username, taskId);
    taskRepository.delete(task);
  }

  @Transactional
  public Task updatePriorityForUser(String username, Long taskId, Priority newPriority) {
    if (newPriority == null) {
      throw new InvalidRequestException("Priority is required.");
    }
    Task task = findOwnedTask(username, taskId);
    task.setPriority(newPriority);
    return taskRepository.save(task);
  }

  @Transactional
  public Task updateDueDateForUser(String username, Long taskId, LocalDate newDueDate) {
    Task task = findOwnedTask(username, taskId);
    if (newDueDate == null) {
      task.setDueDate(null);
    } else {
      task.setDueDate(Date.valueOf(newDueDate));
    }
    return taskRepository.save(task);
  }
}
