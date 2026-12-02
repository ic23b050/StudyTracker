package com.anwar;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.testcontainers.postgresql.PostgreSQLContainer;

@SpringBootTest(
    properties = {
      "jwt.secret=test-only-signing-secret-that-is-longer-than-32-bytes",
      "jwt.expiration=3600000",
      "spring.datasource.password=test",
      "spring.jpa.hibernate.ddl-auto=validate",
      "clash.api.key=test-only-dummy"
    })
@Import(BackendApplicationTests.DatabaseConfiguration.class)
class BackendApplicationTests {

  @Test
  void contextLoads() {}

  @TestConfiguration(proxyBeanMethods = false)
  static class DatabaseConfiguration {

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgres() {
      return new PostgreSQLContainer("postgres:17-alpine")
          .withDatabaseName("studytrack_test")
          .withUsername("test")
          .withPassword("test");
    }
  }
}
