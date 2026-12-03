package com.anwar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.anwar.dto.CreateTaskRequest;
import com.anwar.entity.Task;
import com.anwar.entity.User;
import com.anwar.enums.Priority;
import com.anwar.exception.TaskNotFoundException;
import com.anwar.repository.TaskRepository;
import com.anwar.repository.UserRepository;
import com.anwar.service.TaskService;
import jakarta.persistence.EntityManager;
import java.sql.Date;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(
    properties = {
      "jwt.secret=test-only-signing-secret-that-is-longer-than-32-bytes",
      "jwt.expiration=3600000",
      "spring.datasource.password=test",
      "spring.jpa.hibernate.ddl-auto=validate",
      "clash.api.key=test-only-dummy"
    })
@Import(BackendApplicationTests.DatabaseConfiguration.class)
@Transactional
class TaskServiceIntegrationTest {

  @Autowired private TaskService taskService;

  @Autowired private UserRepository userRepository;

  @Autowired private TaskRepository taskRepository;

  @Autowired private EntityManager entityManager;

  @Test
  void getTasksForUserReturnsOnlyThatUsersTasks() {
    // Arrange
    User alice = new User();
    alice.setUsername("alice-" + UUID.randomUUID());
    alice.setPassword("password-hash");
    userRepository.save(alice);

    User bob = new User();
    bob.setUsername("bob-" + UUID.randomUUID());
    bob.setPassword("password-hash1");
    userRepository.save(bob);

    Task bobTask = new Task();
    bobTask.setTitle("Read two chapters of a book");
    bobTask.setCompleted(false);
    bobTask.setPriority(Priority.HIGH);
    bobTask.setUser(bob);
    Task savedBobTask = taskRepository.save(bobTask);

    Task aliceTask = new Task();
    aliceTask.setTitle("Complete the assignment");
    aliceTask.setUser(alice);
    aliceTask.setCompleted(true);
    aliceTask.setPriority(Priority.MEDIUM);
    Task savedAliceTask = taskRepository.save(aliceTask);

    entityManager.flush();
    entityManager.clear();

    // Act and Assert
    List<Task> tasksForAlice = taskService.getTasksForUser(alice.getUsername());
    assertEquals(1, tasksForAlice.size());
    assertEquals(savedAliceTask.getId(), tasksForAlice.get(0).getId());
    assertFalse(tasksForAlice.stream().anyMatch(task -> task.getId().equals(savedBobTask.getId())));
  }

  @Test
  void userCannotUpdateCompletionOfAnotherUsersTask() {
    // Arrange
    User alice = new User();
    alice.setUsername("alice-" + UUID.randomUUID());
    alice.setPassword("password-hash");
    userRepository.save(alice);

    User bob = new User();
    bob.setUsername("bob-" + UUID.randomUUID());
    bob.setPassword("password-hash1");
    userRepository.save(bob);

    Task bobTask = new Task();
    bobTask.setTitle("Bob's Task");
    bobTask.setCompleted(false);
    bobTask.setUser(bob);
    bobTask.setPriority(Priority.MEDIUM);
    Task savedBobTask = taskRepository.save(bobTask);
    Long bobTaskId = savedBobTask.getId();

    entityManager.flush();
    entityManager.clear();

    // Act and assert
    assertThrows(
        TaskNotFoundException.class,
        () -> taskService.updateCompletionForUser(alice.getUsername(), bobTaskId, true));

    entityManager.flush();
    entityManager.clear();

    Task reloadedBobTask = taskRepository.findById(bobTaskId).orElseThrow();

    assertEquals(Boolean.FALSE, reloadedBobTask.getCompleted());
  }

  @Test
  void createTaskForUserPersistsTaskWithCorrectOwnerAndDefaults() {
    // Arrange
    User alice = new User();
    alice.setUsername("alice-" + UUID.randomUUID());
    alice.setPassword("password-hash");
    User savedAlice = userRepository.save(alice);
    Long aliceId = savedAlice.getId();
    String aliceUsername = savedAlice.getUsername();

    CreateTaskRequest aliceTask = new CreateTaskRequest();
    aliceTask.setTitle("Read books");
    aliceTask.setPriority(Priority.HIGH);
    aliceTask.setDueDate(Date.valueOf("2026-12-15"));

    Task createdTask = taskService.createTaskForUser(aliceUsername, aliceTask);

    Long createdTaskId = createdTask.getId();

    assertNotNull(createdTaskId);

    entityManager.flush();
    entityManager.clear();

    Task reloadedTask = taskRepository.findById(createdTaskId).orElseThrow();

    assertEquals(aliceTask.getTitle(), reloadedTask.getTitle());
    assertEquals(aliceTask.getPriority(), reloadedTask.getPriority());
    assertEquals(aliceTask.getDueDate(), reloadedTask.getDueDate());
    assertEquals(Boolean.FALSE, reloadedTask.getCompleted());
    assertEquals(aliceId, reloadedTask.getUser().getId());
  }

  @Test
  void settingCompletionToTrueTwiceKeepsTaskCompleted() {
    // Arrange
    User alice = new User();
    alice.setUsername("alice-" + UUID.randomUUID());
    alice.setPassword("password-hash");
    User savedAlice = userRepository.save(alice);

    Task task = new Task();
    task.setTitle("Alice's task");
    task.setCompleted(false);
    task.setUser(savedAlice);
    task.setPriority(Priority.HIGH);

    Task savedTask = taskRepository.save(task);
    Long taskId = savedTask.getId();
    Long aliceId = savedAlice.getId();
    String aliceUsername = savedAlice.getUsername();

    entityManager.flush();
    entityManager.clear();

    // Act
    taskService.updateCompletionForUser(aliceUsername, taskId, true);

    entityManager.flush();
    entityManager.clear();

    taskService.updateCompletionForUser(aliceUsername, taskId, true);

    entityManager.flush();
    entityManager.clear();

    // Assert
    Task reloadedTask = taskRepository.findById(taskId).orElseThrow();

    assertEquals(Boolean.TRUE, reloadedTask.getCompleted());
    assertEquals(aliceId, reloadedTask.getUser().getId());
  }

  @Test
  void userCannotDeleteAnotherUsersTask() {
    // Arrange
    User alice = new User();
    alice.setUsername("alice-" + UUID.randomUUID());
    alice.setPassword("password-hash");
    User savedAlice = userRepository.save(alice);

    User bob = new User();
    bob.setUsername("bob-" + UUID.randomUUID());
    bob.setPassword("password-hash");
    User savedBob = userRepository.save(bob);

    Task bobTask = new Task();
    bobTask.setTitle("Bob's task");
    bobTask.setCompleted(false);
    bobTask.setUser(savedBob);
    bobTask.setPriority(Priority.HIGH);

    Task savedBobTask = taskRepository.save(bobTask);
    Long bobTaskId = savedBobTask.getId();
    Long bobId = savedBob.getId();
    String aliceUsername = savedAlice.getUsername();

    entityManager.flush();
    entityManager.clear();

    // Act and assert rejection
    assertThrows(
        TaskNotFoundException.class, () -> taskService.deleteTaskForUser(aliceUsername, bobTaskId));

    entityManager.flush();
    entityManager.clear();

    // Assert Bob's task still exists and is unchanged
    Task reloadedBobTask = taskRepository.findById(bobTaskId).orElseThrow();

    assertEquals(bobId, reloadedBobTask.getUser().getId());
    assertEquals("Bob's task", reloadedBobTask.getTitle());
    assertEquals(Boolean.FALSE, reloadedBobTask.getCompleted());
  }
}
