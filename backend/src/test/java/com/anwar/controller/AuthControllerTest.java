package com.anwar.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.anwar.config.JwtAuthenticationEntryPoint;
import com.anwar.config.SecurityConfig;
import com.anwar.entity.User;
import com.anwar.exception.GlobalExceptionHandler;
import com.anwar.repository.UserRepository;
import com.anwar.service.AuthService;
import com.anwar.service.CustomUserDetailsService;
import com.anwar.service.JwtService;
import java.util.Optional;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AuthController.class)
@Import({
  SecurityConfig.class,
  JwtAuthenticationEntryPoint.class,
  GlobalExceptionHandler.class,
  AuthService.class,
  CustomUserDetailsService.class
})
public class AuthControllerTest {
  @Autowired private MockMvc mockMvc;

  @MockitoBean private UserRepository userRepository;

  @MockitoBean private PasswordEncoder passwordEncoder;

  @MockitoBean private JwtService jwtService;

  @BeforeEach
  void configurePasswordEncoder() {
    when(passwordEncoder.encode(anyString())).thenReturn("test-encoded-password");
  }

  @Test
  void loginWithWrongPasswordReturnsUnauthorized() throws Exception {
    // Arrange
    User user = new User();
    user.setUsername("alice");
    user.setPassword("stored-password-hash");

    when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));

    when(passwordEncoder.matches("wrong-password", "stored-password-hash")).thenReturn(false);

    // Act and assert
    mockMvc
        .perform(
            post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "username": "alice",
                      "password": "wrong-password"
                    }
                    """))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.status").value(401))
        .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
        .andExpect(jsonPath("$.detail").value("Invalid username or password."));

    verify(passwordEncoder).matches("wrong-password", "stored-password-hash");

    verifyNoInteractions(jwtService);
  }

  @Test
  void loginWithUnknownUsernameReturnsUnauthorized() throws Exception {
    // Arrange
    when(userRepository.findByUsername("unknown-user")).thenReturn(Optional.empty());

    // Act and assert
    mockMvc
        .perform(
            post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "username": "unknown-user",
                      "password": "any-password"
                    }
                    """))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.status").value(401))
        .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
        .andExpect(jsonPath("$.detail").value("Invalid username or password."));

    verify(userRepository).findByUsername("unknown-user");
    verifyNoInteractions(jwtService);
  }

  @Test
  void loginWithValidCredentialsReturnsToken() throws Exception {
    // Arrange
    User user = new User();
    user.setUsername("alice");
    user.setPassword("stored-password-hash");

    when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));

    when(passwordEncoder.matches("correct-password", "stored-password-hash")).thenReturn(true);

    when(jwtService.generateToken(user.getUsername())).thenReturn("mock-jwt-token");

    // Act and assert
    mockMvc
        .perform(
            post("/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "username": "alice",
                      "password": "correct-password"
                    }
                    """))
        .andExpect(status().isOk())
        .andExpect(content().string("mock-jwt-token"));

    verify(passwordEncoder).matches("correct-password", "stored-password-hash");

    verify(jwtService).generateToken(user.getUsername());
    verify(userRepository).findByUsername("alice");
  }

  @Test
  void registerWithExistingUsernameReturnsConflict() throws Exception {
    // Arrange
    when(userRepository.existsByUsername("alice")).thenReturn(true);

    // Act and assert
    mockMvc
        .perform(
            post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "username": "alice",
                      "password": "any-password"
                    }
                    """))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.status").value(409))
        .andExpect(jsonPath("$.code").value("USERNAME_ALREADY_EXISTS"))
        .andExpect(jsonPath("$.detail").value("Username already exists."));

    verify(userRepository).existsByUsername("alice");
    verifyNoInteractions(passwordEncoder);
    verifyNoInteractions(jwtService);
    verify(userRepository, never()).save(any(User.class));
  }

  @Test
  void registerWithNewUsernameCreatesUser() throws Exception {
    // Arrange
    when(userRepository.existsByUsername("new-user")).thenReturn(false);

    when(passwordEncoder.encode("new-password")).thenReturn("encoded-password");

    // Act and assert
    mockMvc
        .perform(
            post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "username": "new-user",
                      "password": "new-password"
                    }
                    """))
        .andExpect(status().isCreated())
        .andExpect(content().string(""));

    verify(userRepository).existsByUsername("new-user");
    verify(passwordEncoder).encode("new-password");
    ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
    verify(userRepository).save(userCaptor.capture());
    User submittedUser = userCaptor.getValue();
    assertEquals("new-user", submittedUser.getUsername());
    assertEquals("encoded-password", submittedUser.getPassword());
    verifyNoInteractions(jwtService);
  }

  @ParameterizedTest(name = "{0}")
  @MethodSource("invalidRegistrationRequests")
  void invalidRegistrationReturnsBadRequest(
      String scenario, String body, String invalidField, String expectedMessage) throws Exception {

    mockMvc
        .perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.status").value(400))
        .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
        .andExpect(jsonPath("$.errors." + invalidField).value(expectedMessage));

    verifyNoInteractions(userRepository, passwordEncoder, jwtService);
  }

  static Stream<Arguments> invalidRegistrationRequests() {
    return Stream.of(
        Arguments.of(
            "Rejects missing username",
            "{\"password\":\"valid-test-password\"}",
            "username",
            "Username is required."),
        Arguments.of(
            "Rejects empty username",
            "{\"username\":\"\",\"password\":\"valid-test-password\"}",
            "username",
            "Username is required."),
        Arguments.of(
            "Rejects whitespace-only username",
            "{\"username\":\"   \",\"password\":\"valid-test-password\"}",
            "username",
            "Username is required."),
        Arguments.of(
            "Rejects missing password",
            "{\"username\":\"valid-user\"}",
            "password",
            "Password is required."),
        Arguments.of(
            "Rejects empty password",
            "{\"username\":\"valid-user\",\"password\":\"\"}",
            "password",
            "Password is required."),
        Arguments.of(
            "Rejects whitespace-only password",
            "{\"username\":\"valid-user\",\"password\":\"   \"}",
            "password",
            "Password is required."));
  }
}
