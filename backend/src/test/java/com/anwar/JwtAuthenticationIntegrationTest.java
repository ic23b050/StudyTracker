package com.anwar;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.anwar.entity.User;
import com.anwar.repository.UserRepository;
import com.anwar.service.JwtService;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.persistence.EntityManager;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(
    properties = {
      "jwt.secret=test-only-signing-secret-that-is-longer-than-32-bytes",
      "jwt.expiration=3600000",
      "spring.datasource.password=test",
      "spring.jpa.hibernate.ddl-auto=validate",
      "clash.api.key=test-only-dummy"
    })
@AutoConfigureMockMvc
@Import(BackendApplicationTests.DatabaseConfiguration.class)
@Transactional
class JwtAuthenticationIntegrationTest {

  @Autowired private MockMvc mockMvc;

  @Autowired private JwtService jwtService;

  @Autowired private UserRepository userRepository;

  @Autowired private EntityManager entityManager;

  @Value("${jwt.secret}")
  private String jwtSecret;

  @Test
  void validTokenAuthenticatesUser() throws Exception {
    User user = persistUser();
    String token = jwtService.generateToken(user.getUsername());

    mockMvc
        .perform(get("/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
        .andExpect(status().isOk())
        .andExpect(content().string(user.getUsername()));
  }

  @Test
  void expiredTokenIsRejected() throws Exception {
    User user = persistUser();
    String token = expiredTokenFor(user.getUsername());

    assertAuthenticationRequired(token);
  }

  @Test
  void tamperedSignatureIsRejected() throws Exception {
    User user = persistUser();
    String token = jwtService.generateToken(user.getUsername());
    String tamperedToken = tamperWithSignature(token);

    assertAuthenticationRequired(tamperedToken);
  }

  @Test
  void tokenForDeletedUserIsRejected() throws Exception {
    User user = persistUser();
    String token = jwtService.generateToken(user.getUsername());

    userRepository.deleteById(user.getId());
    userRepository.flush();
    entityManager.clear();

    assertAuthenticationRequired(token);
  }

  private User persistUser() {
    User user = new User();
    user.setUsername("jwt-user-" + UUID.randomUUID());
    user.setPassword("not-used-for-bearer-authentication");

    User savedUser = userRepository.saveAndFlush(user);
    entityManager.clear();

    return savedUser;
  }

  private String expiredTokenFor(String username) {
    Instant now = Instant.now();

    SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));

    return Jwts.builder()
        .subject(username)
        .issuedAt(Date.from(now.minusSeconds(120)))
        .expiration(Date.from(now.minusSeconds(60)))
        .signWith(key)
        .compact();
  }

  private String tamperWithSignature(String token) {
    int signatureStart = token.lastIndexOf('.') + 1;

    char replacement = token.charAt(signatureStart) == 'A' ? 'B' : 'A';

    return token.substring(0, signatureStart) + replacement + token.substring(signatureStart + 1);
  }

  private void assertAuthenticationRequired(String token) throws Exception {

    mockMvc
        .perform(get("/auth/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.status").value(401))
        .andExpect(jsonPath("$.code").value("AUTHENTICATION_REQUIRED"));
  }
}
