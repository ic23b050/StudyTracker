package com.anwar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.anwar.entity.Task;
import com.anwar.entity.User;
import com.anwar.exception.TaskNotFoundException;
import com.anwar.repository.TaskRepository;
import com.anwar.repository.UserRepository;
import com.anwar.service.TaskService;
import jakarta.persistence.EntityManager;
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
      "spring.jpa.hibernate.ddl-auto=create-drop"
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
    bobTask.setUser(bob);
    Task savedBobTask = taskRepository.save(bobTask);

    Task aliceTask = new Task();
    aliceTask.setTitle("Complete the assignment");
    aliceTask.setUser(alice);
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
  void userCannotToggleAnotherUsersTask() {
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
    Task savedBobTask = taskRepository.save(bobTask);
    Long bobTaskId = savedBobTask.getId();

    entityManager.flush();
    entityManager.clear();

    // Act and assert
    assertThrows(
        TaskNotFoundException.class,
        () -> taskService.toggleCompletionForUser(alice.getUsername(), bobTaskId));

    entityManager.flush();
    entityManager.clear();

    Task reloadedBobTask = taskRepository.findById(bobTaskId).orElseThrow();

    assertEquals(Boolean.FALSE, reloadedBobTask.getCompleted());
  }
}
