package com.anwar.controller;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.anwar.config.JwtAuthenticationEntryPoint;
import com.anwar.config.SecurityConfig;
import com.anwar.entity.Task;
import com.anwar.entity.User;
import com.anwar.enums.Priority;
import com.anwar.exception.GlobalExceptionHandler;
import com.anwar.repository.TaskRepository;
import com.anwar.repository.UserRepository;
import com.anwar.service.CustomUserDetailsService;
import com.anwar.service.JwtService;
import com.anwar.service.TaskService;
import java.sql.Date;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(
    controllers = TaskController.class,
    properties = "app.cors.allowed-origins=https://frontend.example")
@Import({
  SecurityConfig.class,
  JwtAuthenticationEntryPoint.class,
  GlobalExceptionHandler.class,
  TaskService.class
})
public class TaskControllerTest {

  @Autowired private MockMvc mockMvc;

  @MockitoBean private TaskRepository taskRepository;

  @MockitoBean private UserRepository userRepository;

  @MockitoBean private JwtService jwtService;

  @MockitoBean private CustomUserDetailsService userDetailsService;

  @Test
  void getTasksWithoutAuthenticationReturnsUnauthorized() throws Exception {

    mockMvc
        .perform(get("/tasks"))
        .andExpect(status().isUnauthorized())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(header().string(HttpHeaders.WWW_AUTHENTICATE, "Bearer"))
        .andExpect(jsonPath("$.status").value(401))
        .andExpect(jsonPath("$.title").value("Unauthorized"))
        .andExpect(
            jsonPath("$.detail").value("Authentication is required to access this resource."))
        .andExpect(jsonPath("$.code").value("AUTHENTICATION_REQUIRED"))
        .andExpect(jsonPath("$.instance").value("/tasks"));

    verifyNoInteractions(taskRepository, userRepository);
  }

  @Test
  @WithMockUser(username = "Alice")
  void getTasksReturnsSafeResponsesForAuthenticatedUser() throws Exception {
    // Arrange
    User user = new User();
    user.setUsername("Alice");
    user.setPassword("password-hash");

    Task task = new Task();
    task.setId(1L);
    task.setTitle("Sample Task");
    task.setPriority(Priority.MEDIUM);
    task.setCompleted(false);
    task.setUser(user);

    when(taskRepository.findByUserUsername("Alice")).thenReturn(List.of(task));

    // act and assert
    mockMvc
        .perform(get("/tasks"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$").isArray())
        .andExpect(jsonPath("$.length()").value(1))
        .andExpect(jsonPath("$[0].id").value(1))
        .andExpect(jsonPath("$[0].title").value("Sample Task"))
        .andExpect(jsonPath("$[0].priority").value("MEDIUM"))
        .andExpect(jsonPath("$[0].completed").value(false))
        .andExpect(jsonPath("$[0].user").doesNotHaveJsonPath())
        .andExpect(jsonPath("$[0].password").doesNotHaveJsonPath());

    verify(taskRepository).findByUserUsername("Alice");
  }

  @Test
  @WithMockUser(username = "Alice")
  void createTaskAssignsCurrentUserAndReturnsSafeResponse() throws Exception {
    // Arrange
    User user = new User();
    user.setUsername("Alice");
    user.setPassword("password-hash");

    Task task = new Task();
    task.setId(10L);
    task.setTitle("Read a book");
    task.setPriority(Priority.HIGH);
    task.setCompleted(false);
    task.setUser(user);

    when(userRepository.findByUsername("Alice")).thenReturn(Optional.of(user));
    when(taskRepository.save(any(Task.class))).thenReturn(task);

    // Act and assert
    mockMvc
        .perform(
            post("/tasks")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "title": "Read a book",
                      "priority": "HIGH",
                        "dueDate": null
                    }
                    """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(10))
        .andExpect(jsonPath("$.title").value("Read a book"))
        .andExpect(jsonPath("$.priority").value("HIGH"))
        .andExpect(jsonPath("$.completed").value(false))
        .andExpect(jsonPath("$.user").doesNotHaveJsonPath())
        .andExpect(jsonPath("$.password").doesNotHaveJsonPath());

    verify(userRepository).findByUsername("Alice");

    ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);

    verify(taskRepository).save(taskCaptor.capture());

    Task submittedTask = taskCaptor.getValue();

    assertSame(user, submittedTask.getUser());
    assertEquals("Read a book", submittedTask.getTitle());
    assertEquals(Priority.HIGH, submittedTask.getPriority());
    assertEquals(Boolean.FALSE, submittedTask.getCompleted());
    assertNull(submittedTask.getDueDate());
    assertNull(submittedTask.getId());
  }

  @Test
  @WithMockUser(username = "Alice")
  void toggleCompletionForOwnedTaskReturnsUpdatedTaskFalseToTrue() throws Exception {
    // Arrange
    User user = new User();
    user.setUsername("Alice");
    user.setPassword("password-hash");

    Task task = new Task();
    task.setId(10L);
    task.setTitle("Complete assignment");
    task.setPriority(Priority.MEDIUM);
    task.setCompleted(false);
    task.setUser(user);

    when(taskRepository.findByIdAndUserUsername(10L, "Alice")).thenReturn(Optional.of(task));
    when(taskRepository.save(any(Task.class))).thenReturn(task);

    // Act and assert
    mockMvc
        .perform(
            put("/tasks/10/completion")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"completed\":true}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(10))
        .andExpect(jsonPath("$.title").value("Complete assignment"))
        .andExpect(jsonPath("$.priority").value("MEDIUM"))
        .andExpect(jsonPath("$.completed").value(true))
        .andExpect(jsonPath("$.user").doesNotHaveJsonPath())
        .andExpect(jsonPath("$.password").doesNotHaveJsonPath());

    verify(taskRepository).findByIdAndUserUsername(10L, "Alice");
    verify(taskRepository).save(task);
    assertEquals(Boolean.TRUE, task.getCompleted());
  }

  @Test
  @WithMockUser(username = "Alice")
  void toggleCompletionForOwnedTaskReturnsUpdatedTaskTrueToFalse() throws Exception {
    // Arrange
    User user = new User();
    user.setUsername("Alice");
    user.setPassword("password-hash");

    Task task = new Task();
    task.setId(10L);
    task.setTitle("Complete assignment");
    task.setPriority(Priority.MEDIUM);
    task.setCompleted(true);
    task.setUser(user);

    when(taskRepository.findByIdAndUserUsername(10L, "Alice")).thenReturn(Optional.of(task));
    when(taskRepository.save(any(Task.class))).thenReturn(task);

    // Act and assert
    mockMvc
        .perform(
            put("/tasks/10/completion")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"completed\":false}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(10))
        .andExpect(jsonPath("$.title").value("Complete assignment"))
        .andExpect(jsonPath("$.priority").value("MEDIUM"))
        .andExpect(jsonPath("$.completed").value(false))
        .andExpect(jsonPath("$.user").doesNotHaveJsonPath())
        .andExpect(jsonPath("$.password").doesNotHaveJsonPath());

    verify(taskRepository).findByIdAndUserUsername(10L, "Alice");
    verify(taskRepository).save(task);
    assertEquals(Boolean.FALSE, task.getCompleted());
  }

  @Test
  @WithMockUser(username = "Alice")
  void toggleCompletionWhenTaskIsUnavailableReturnsNotFound() throws Exception {
    // Arrange
    when(taskRepository.findByIdAndUserUsername(99L, "Alice")).thenReturn(Optional.empty());

    // Act and assert
    mockMvc
        .perform(
            put("/tasks/99/completion")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"completed\":true}"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"))
        .andExpect(jsonPath("$.status").value(404))
        .andExpect(jsonPath("$.detail").value("Task not found."));

    verify(taskRepository).findByIdAndUserUsername(99L, "Alice");
    verify(taskRepository, never()).save(any(Task.class));
  }

  @Test
  @WithMockUser(username = "Alice")
  void deleteOwnedTaskReturnsNoContent() throws Exception {
    // Arrange
    User user = new User();
    user.setUsername("Alice");

    Task task = new Task();
    task.setId(10L);
    task.setUser(user);

    when(taskRepository.findByIdAndUserUsername(10L, "Alice")).thenReturn(Optional.of(task));

    // Act and assert
    mockMvc
        .perform(delete("/tasks/10"))
        .andExpect(status().isNoContent())
        .andExpect(content().string(""));

    verify(taskRepository).findByIdAndUserUsername(10L, "Alice");
    verify(taskRepository).delete(task);
  }

  @Test
  @WithMockUser(username = "Alice")
  void deleteTaskWhenUnavailableReturnsNotFound() throws Exception {
    // Arrange
    when(taskRepository.findByIdAndUserUsername(99L, "Alice")).thenReturn(Optional.empty());
    // Act and assert
    mockMvc
        .perform(delete("/tasks/99"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"))
        .andExpect(jsonPath("$.status").value(404))
        .andExpect(jsonPath("$.detail").value("Task not found."));
    verify(taskRepository).findByIdAndUserUsername(99L, "Alice");
    verify(taskRepository, never()).delete(any(Task.class));
  }

  @Nested
  @WithMockUser(username = "Alice")
  class UpdatePriorityTests {
    @ParameterizedTest(name = "[{index}] rejects body: {0}")
    @ValueSource(strings = {"{}", "{\"priority\":null}"})
    void missingOrNullPriorityReturnsBadRequest(String body) throws Exception {

      mockMvc
          .perform(put("/tasks/10/priority").contentType(MediaType.APPLICATION_JSON).content(body))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.status").value(400))
          .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
          .andExpect(jsonPath("$.detail").value("Priority is required."));

      verifyNoInteractions(taskRepository);
    }

    @Test
    void validPriorityUpdatesOwnedTask() throws Exception {
      // Arrange
      User user = new User();
      user.setUsername("Alice");
      user.setPassword("password-hash");

      Task task = new Task();
      task.setId(10L);
      task.setPriority(Priority.MEDIUM);
      task.setUser(user);

      when(taskRepository.findByIdAndUserUsername(10L, "Alice")).thenReturn(Optional.of(task));
      when(taskRepository.save(any(Task.class))).thenReturn(task);

      // Act and assert
      mockMvc
          .perform(
              put("/tasks/10/priority")
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"priority\":\"HIGH\"}"))
          .andExpect(status().isOk())
          .andExpect(jsonPath("$.id").value(10))
          .andExpect(jsonPath("$.priority").value("HIGH"))
          .andExpect(jsonPath("$.user").doesNotHaveJsonPath())
          .andExpect(jsonPath("$.password").doesNotHaveJsonPath());

      verify(taskRepository).findByIdAndUserUsername(10L, "Alice");
      verify(taskRepository).save(task);
      assertEquals(Priority.HIGH, task.getPriority());
    }

    @Test
    void unknownPriorityReturnsBadRequest() throws Exception {
      // Act and assert
      mockMvc
          .perform(
              put("/tasks/10/priority")
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"priority\":\"URGENT\"}"))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.status").value(400))
          .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));

      verifyNoInteractions(taskRepository);
    }

    @Test
    void updatingUnavailableTaskReturnsNotFound() throws Exception {
      // Arrange
      when(taskRepository.findByIdAndUserUsername(99L, "Alice")).thenReturn(Optional.empty());

      // Act and assert
      mockMvc
          .perform(
              put("/tasks/99/priority")
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"priority\":\"LOW\"}"))
          .andExpect(status().isNotFound())
          .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"))
          .andExpect(jsonPath("$.status").value(404))
          .andExpect(jsonPath("$.detail").value("Task not found."));

      verify(taskRepository).findByIdAndUserUsername(99L, "Alice");
      verify(taskRepository, never()).save(any(Task.class));
    }
  }

  @Nested
  @WithMockUser(username = "Alice")
  class UpdateDueDateTests {

    @Test
    void validDueDateUpdatesOwnedTask() throws Exception {
      // Arrange
      User user = new User();
      user.setUsername("Alice");
      user.setPassword("password-hash");

      Task task = new Task();
      task.setId(10L);
      task.setDueDate(Date.valueOf("2024-12-01"));
      task.setUser(user);

      when(taskRepository.findByIdAndUserUsername(10L, "Alice")).thenReturn(Optional.of(task));
      when(taskRepository.save(any(Task.class))).thenReturn(task);

      // Act and assert
      mockMvc
          .perform(
              put("/tasks/10/dueDate")
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"dueDate\":\"2024-12-31\"}"))
          .andExpect(status().isOk())
          .andExpect(jsonPath("$.id").value(10))
          .andExpect(jsonPath("$.dueDate").value("2024-12-31"))
          .andExpect(jsonPath("$.user").doesNotHaveJsonPath())
          .andExpect(jsonPath("$.password").doesNotHaveJsonPath());

      verify(taskRepository).findByIdAndUserUsername(10L, "Alice");
      verify(taskRepository).save(task);
      assertEquals(Date.valueOf("2024-12-31"), task.getDueDate());
    }

    @Test
    void nullDueDateClearsOwnedTaskDate() throws Exception {
      // Arrange
      User user = new User();
      user.setUsername("Alice");
      user.setPassword("password-hash");

      Task task = new Task();
      task.setId(10L);
      task.setDueDate(Date.valueOf("2024-12-31"));
      task.setUser(user);

      when(taskRepository.findByIdAndUserUsername(10L, "Alice")).thenReturn(Optional.of(task));
      when(taskRepository.save(any(Task.class))).thenReturn(task);

      // Act and assert
      mockMvc
          .perform(
              put("/tasks/10/dueDate")
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"dueDate\":null}"))
          .andExpect(status().isOk())
          .andExpect(jsonPath("$.id").value(10))
          .andExpect(jsonPath("$.dueDate").hasJsonPath())
          .andExpect(jsonPath("$.dueDate").value(nullValue()))
          .andExpect(jsonPath("$.user").doesNotHaveJsonPath())
          .andExpect(jsonPath("$.password").doesNotHaveJsonPath());

      verify(taskRepository).findByIdAndUserUsername(10L, "Alice");
      verify(taskRepository).save(task);
      assertNull(task.getDueDate());
    }

    @ParameterizedTest(name = "[{index}] rejects body: {0}")
    @ValueSource(strings = {"{\"dueDate\":\"not-a-date\"}", "{\"dueDate\":\"2026-02-30\"}"})
    void invalidDueDateReturnsBadRequest(String body) throws Exception {
      // Act and assert
      mockMvc
          .perform(put("/tasks/10/dueDate").contentType(MediaType.APPLICATION_JSON).content(body))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.status").value(400))
          .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));

      verifyNoInteractions(taskRepository);
    }

    @Test
    void updatingUnavailableTaskDueDateReturnsNotFound() throws Exception {
      // Arrange
      when(taskRepository.findByIdAndUserUsername(99L, "Alice")).thenReturn(Optional.empty());

      // Act and assert
      mockMvc
          .perform(
              put("/tasks/99/dueDate")
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"dueDate\":\"2024-12-31\"}"))
          .andExpect(status().isNotFound())
          .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"))
          .andExpect(jsonPath("$.status").value(404))
          .andExpect(jsonPath("$.detail").value("Task not found."));

      verify(taskRepository).findByIdAndUserUsername(99L, "Alice");
      verify(taskRepository, never()).save(any(Task.class));
    }
  }

  @Test
  @WithMockUser(username = "Alice")
  void getTasksWhenUserHasNoTasksReturnsEmptyList() throws Exception {
    // Arrange
    when(taskRepository.findByUserUsername("Alice")).thenReturn(List.of());

    // Act and assert
    mockMvc
        .perform(get("/tasks"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$").isArray())
        .andExpect(jsonPath("$.length()").value(0));

    verify(taskRepository).findByUserUsername("Alice");
  }

  @Nested
  @WithMockUser(username = "Alice")
  class CreateTaskValidationTests {

    @ParameterizedTest(name = "[{index}] rejects title body: {0}")
    @ValueSource(
        strings = {
          "{\"priority\":\"HIGH\"}",
          "{\"title\":\"\",\"priority\":\"HIGH\"}",
          "{\"title\":\"   \",\"priority\":\"HIGH\"}"
        })
    void invalidTitleReturnsBadRequest(String body) throws Exception {
      // Act and assert
      mockMvc
          .perform(post("/tasks").contentType(MediaType.APPLICATION_JSON).content(body))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.status").value(400))
          .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
          .andExpect(jsonPath("$.errors.title").value("Title is required."));

      verifyNoInteractions(taskRepository, userRepository);
    }

    @ParameterizedTest(name = "[{index}] defaults priority for body: {0}")
    @ValueSource(
        strings = {"{\"title\":\"Read a book\"}", "{\"title\":\"Read a book\",\"priority\":null}"})
    void missingOrNullPriorityDefaultsToMedium(String body) throws Exception {
      // Arrange
      User alice = new User();
      alice.setUsername("Alice");
      alice.setPassword("password-hash");

      Task savedTask = new Task();
      savedTask.setId(10L);
      savedTask.setTitle("Read a book");
      savedTask.setPriority(Priority.MEDIUM);
      savedTask.setCompleted(false);
      savedTask.setUser(alice);

      when(userRepository.findByUsername("Alice")).thenReturn(Optional.of(alice));

      when(taskRepository.save(any(Task.class))).thenReturn(savedTask);

      // Act and assert
      mockMvc
          .perform(post("/tasks").contentType(MediaType.APPLICATION_JSON).content(body))
          .andExpect(status().isOk())
          .andExpect(jsonPath("$.id").value(10))
          .andExpect(jsonPath("$.priority").value("MEDIUM"));

      // Verify the service submitted the default for persistence
      ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);

      verify(taskRepository).save(taskCaptor.capture());
      verify(userRepository).findByUsername("Alice");

      assertEquals(Priority.MEDIUM, taskCaptor.getValue().getPriority());
    }
  }

  @Test
  void allowedOriginPreflightSucceedsWithoutAuthentication() throws Exception {

    mockMvc
        .perform(
            options("/tasks/10/completion")
                .header(HttpHeaders.ORIGIN, "https://frontend.example")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PUT")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type"))
        .andExpect(status().isOk())
        .andExpect(
            header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://frontend.example"))
        .andExpect(
            header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, containsString("PUT")));

    verifyNoInteractions(taskRepository, userRepository);
  }

  @Test
  void disallowedOriginPreflightIsRejected() throws Exception {
    mockMvc
        .perform(
            options("/tasks/10/completion")
                .header(HttpHeaders.ORIGIN, "https://untrusted.example")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PUT")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type"))
        .andExpect(status().isForbidden())
        .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));

    verifyNoInteractions(taskRepository, userRepository);
  }
}
