package com.anwar.coc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.anwar.coc.client.ClashApiClient;
import com.anwar.coc.config.ClashApiConfig;
import com.anwar.coc.controller.PlayerController;
import com.anwar.coc.entity.Player;
import com.anwar.coc.repository.PlayerRepository;
import com.anwar.coc.service.PlayerService;
import com.anwar.exception.GlobalExceptionHandler;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Stream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(OutputCaptureExtension.class)
@Timeout(10)
class PlayerLookupTest {

  private static final String KEY = "dummy-bearer-sentinel";
  private static final String UPSTREAM_HEADER = "private-upstream-header-sentinel";
  private static final String UPSTREAM_BODY = "private-upstream-body-sentinel";
  private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(2);
  private static final Duration RESPONSE_TIMEOUT = Duration.ofSeconds(5);
  private static final URI PLAYER_URI = URI.create("/players/%23ABC123");
  private static final String PROFILE =
      """
      {
        "tag": "#ABC123", "name": "Sample Player", "townHallLevel": 10, "expLevel": 50,
        "trophies": 1040, "bestTrophies": 1300, "warStars": 56, "attackWins": 13,
        "defenseWins": 0, "builderHallLevel": 4, "builderBaseTrophies": 800,
        "bestBuilderBaseTrophies": 900, "warPreference": "in", "donations": 100,
        "donationsReceived": 25, "clanCapitalContributions": 3000000000, "heroes": []
      }
      """;
  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final PlayerRepository repository = mock(PlayerRepository.class);
  private final AtomicInteger upstreamCalls = new AtomicInteger();
  private HttpServer server;
  private HttpComponentsClientHttpRequestFactory requestFactory;

  @AfterEach
  void closeResources() throws Exception {
    if (server != null) {
      server.stop(0);
    }
    if (requestFactory != null) {
      requestFactory.destroy();
    }
  }

  @ParameterizedTest
  @ValueSource(strings = {"%20abc123%20", "%23abc123"})
  void lookupPreservesEncodingAuthorizationAndResponseShape(String tag) throws Exception {
    var requestPath = new AtomicReference<String>();
    var requestMethod = new AtomicReference<String>();
    var authorization = new AtomicReference<String>();
    var accept = new AtomicReference<String>();
    MockMvc mvc =
        endpoint(exchange -> {
          requestPath.set(exchange.getRequestURI().getRawPath());
          requestMethod.set(exchange.getRequestMethod());
          authorization.set(exchange.getRequestHeaders().getFirst("Authorization"));
          accept.set(exchange.getRequestHeaders().getFirst("Accept"));
          send(exchange, 200, PROFILE);
        });
    when(repository.save(any(Player.class))).thenAnswer(call -> call.getArgument(0));

    mvc.perform(get(URI.create("/players/" + tag)))
        .andExpect(status().isOk())
        .andExpect(
            content()
                .json(
                    """
                    {
                      "tag": "#ABC123", "playerName": "Sample Player", "townHallLevel": 10, "expLevel": 50,
                      "trophies": 1040, "bestTrophies": 1300, "warStars": 56, "attackWins": 13,
                      "defenseWins": 0, "builderHallLevel": 4, "builderBaseTrophies": 800,
                      "bestBuilderBaseTrophies": 900, "warPreference": "in", "donations": 100,
                      "donationsReceived": 25, "clanCapitalContributions": 3000000000
                    }
                    """,
                    org.springframework.test.json.JsonCompareMode.STRICT));
    assertThat(requestPath.get()).isEqualTo("/v1/players/%23ABC123");
    assertThat(requestMethod.get()).isEqualTo("GET");
    assertThat(authorization.get()).isEqualTo("Bearer " + KEY);
    assertThat(accept.get()).isEqualTo(MediaType.APPLICATION_JSON_VALUE);
    verify(repository).save(any(Player.class));
    assertThat(upstreamCalls.get()).isEqualTo(1);
  }

  @ParameterizedTest
  @ValueSource(strings = {"%23POLY", "%23poly", "POLY", "%23P0LY"})
  void playerTagAliasesAreCanonicalized(String tag) throws Exception {
    var requestPath = new AtomicReference<String>();
    var response = JSON.readTree(PROFILE).asObject();
    response.put("tag", "#P0LY");

    MockMvc mvc =
        endpoint(exchange -> {
          requestPath.set(exchange.getRequestURI().getRawPath());
          send(exchange, 200, response.toString());
        });

    when(repository.save(any(Player.class))).thenAnswer(call -> call.getArgument(0));

    mvc.perform(get(URI.create("/players/" + tag)))
        .andExpectAll(status().isOk(), jsonPath("$.tag").value("#P0LY"));

    assertThat(requestPath.get()).isEqualTo("/v1/players/%23P0LY");

    var savedPlayer = org.mockito.ArgumentCaptor.forClass(Player.class);

    verify(repository).save(savedPlayer.capture());

    assertThat(savedPlayer.getValue().getTag()).isEqualTo("#P0LY");

    assertThat(upstreamCalls.get()).isEqualTo(1);
  }

  @ParameterizedTest
  @ValueSource(strings = {"%20", "%23", "%23%23ABC123", "A%20B", "A%3FB", "A%2BB"})
  void invalidTagDoesNotCallUpstreamOrRepository(String tag) throws Exception {
    MockMvc mvc = endpoint(exchange -> send(exchange, 200, PROFILE));

    mvc.perform(get(URI.create("/players/" + tag)))
        .andExpectAll(status().isBadRequest(), jsonPath("$.code").value("INVALID_REQUEST"));
    assertThat(upstreamCalls.get()).isZero();
    verifyNoInteractions(repository);
  }

  @ParameterizedTest
  @CsvSource({
    "302, 502, CLASH_API_UNAVAILABLE",
    "400, 400, INVALID_REQUEST",
    "401, 502, CLASH_API_UNAVAILABLE",
    "403, 502, CLASH_API_UNAVAILABLE",
    "404, 404, PLAYER_NOT_FOUND",
    "429, 503, CLASH_API_RATE_LIMITED",
    "500, 502, CLASH_API_UNAVAILABLE",
    "503, 502, CLASH_API_UNAVAILABLE"
  })
  void upstreamStatusesBecomeSafeProblems(
      int upstreamStatus, int responseStatus, String code, CapturedOutput output) throws Exception {
    MockMvc mvc =
        endpoint(exchange -> {
          exchange.getResponseHeaders().set("WWW-Authenticate", UPSTREAM_HEADER);
          exchange.getResponseHeaders().set("Location", "/v1/players/redirected");
          send(exchange, upstreamStatus, UPSTREAM_BODY);
        });

    assertProblem(mvc, responseStatus, code, output);
    assertThat(upstreamCalls.get()).isEqualTo(1);
  }

  @Test
  void omittedAndExplicitNullOptionalStatsAreAccepted() throws Exception {
    var response = JSON.readTree(PROFILE).asObject();
    response.remove("builderHallLevel");
    response.putNull("builderBaseTrophies");
    response.remove("bestBuilderBaseTrophies");
    response.remove("warPreference");
    response.putNull("clanCapitalContributions");
    MockMvc mvc = endpoint(exchange -> send(exchange, 200, response.toString()));
    when(repository.save(any(Player.class))).thenAnswer(call -> call.getArgument(0));

    mvc.perform(get(PLAYER_URI))
        .andExpectAll(
            status().isOk(),
            jsonPath("$.playerName").value("Sample Player"),
            jsonPath("$.builderHallLevel").value(org.hamcrest.Matchers.nullValue()),
            jsonPath("$.builderBaseTrophies").value(org.hamcrest.Matchers.nullValue()),
            jsonPath("$.bestBuilderBaseTrophies").value(org.hamcrest.Matchers.nullValue()),
            jsonPath("$.warPreference").value(org.hamcrest.Matchers.nullValue()),
            jsonPath("$.clanCapitalContributions").value(org.hamcrest.Matchers.nullValue()));
    verify(repository).save(any(Player.class));
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "tag",
        "name",
        "townHallLevel",
        "expLevel",
        "trophies",
        "bestTrophies",
        "warStars",
        "attackWins",
        "defenseWins",
        "donations",
        "donationsReceived"
      })
  void missingRequiredFieldsCannotReachRepository(String field, CapturedOutput output)
      throws Exception {
    var response = JSON.readTree(PROFILE).asObject();
    response.remove(field);
    assertProblem(
        endpoint(exchange -> send(exchange, 200, response.toString())),
        502,
        "CLASH_API_INVALID_RESPONSE",
        output);
  }

  @ParameterizedTest
  @MethodSource("invalidFields")
  void malformedFieldValuesCannotReachRepository(
      String field, String jsonValue, CapturedOutput output) throws Exception {
    var response = JSON.readTree(PROFILE).asObject();
    response.set(field, JSON.readTree(jsonValue));
    assertProblem(
        endpoint(exchange -> send(exchange, 200, response.toString())),
        502,
        "CLASH_API_INVALID_RESPONSE",
        output);
  }

  private static Stream<Arguments> invalidFields() {
    return Stream.of(
        Arguments.of("tag", "\"#OTHER\""),
        Arguments.of("name", "false"),
        Arguments.of("name", "\" \""),
        Arguments.of("name", "\"a\\u0000b\""),
        Arguments.of("name", "\"" + "a".repeat(256) + "\""),
        Arguments.of("townHallLevel", "0"),
        Arguments.of("expLevel", "null"),
        Arguments.of("trophies", "\"100\""),
        Arguments.of("bestTrophies", "25.5"),
        Arguments.of("attackWins", "-1"),
        Arguments.of("defenseWins", "2147483648"),
        Arguments.of("warStars", "true"),
        Arguments.of("builderHallLevel", "-1"),
        Arguments.of("builderBaseTrophies", "[]"),
        Arguments.of("bestBuilderBaseTrophies", "1.0"),
        Arguments.of("warPreference", "\"maybe\""),
        Arguments.of("clanCapitalContributions", "9223372036854775808"),
        Arguments.of("clanCapitalContributions", "-1"));
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "null", "[]", "{\"private-upstream-body-sentinel\":", PROFILE + "{}"})
  void emptyOrInvalidJsonBecomesInvalidResponse(String body, CapturedOutput output)
      throws Exception {
    assertProblem(
        endpoint(exchange -> send(exchange, 200, body)), 502, "CLASH_API_INVALID_RESPONSE", output);
  }

  @Test
  void noContentBecomesInvalidResponse(CapturedOutput output) throws Exception {
    assertProblem(
        endpoint(exchange -> exchange.sendResponseHeaders(204, -1)),
        502,
        "CLASH_API_INVALID_RESPONSE",
        output);
  }

  @Test
  void unexpectedContentTypeBecomesInvalidResponse(CapturedOutput output) throws Exception {
    assertProblem(
        endpoint(exchange -> {
          exchange.getResponseHeaders().set("Content-Type", "text/html");
          exchange.sendResponseHeaders(200, 0);
          exchange.getResponseBody().write(UPSTREAM_BODY.getBytes(StandardCharsets.UTF_8));
        }),
        502,
        "CLASH_API_INVALID_RESPONSE",
        output);
  }

  @ParameterizedTest
  @ValueSource(booleans = {false, true})
  void configuredReadTimeoutAppliesToHeadersAndBody(boolean sendPartialBody, CapturedOutput output)
      throws Exception {
    var release = new CountDownLatch(1);
    var partialBodySent = new CountDownLatch(1);
    MockMvc mvc =
        endpoint(
            exchange -> {
              if (sendPartialBody) {
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, 0);
                exchange.getResponseBody().write("{\"tag\":".getBytes(StandardCharsets.UTF_8));
                exchange.getResponseBody().flush();
                partialBodySent.countDown();
              }
              try {
                release.await(8, TimeUnit.SECONDS);
              } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
              }
            },
            Duration.ofMillis(750));

    try {
      assertProblem(mvc, 504, "CLASH_API_TIMEOUT", output);
      assertThat(upstreamCalls.get()).isEqualTo(1);
      assertThat(partialBodySent.getCount()).isEqualTo(sendPartialBody ? 0L : 1L);
    } finally {
      release.countDown();
    }
  }

  @Test
  void refusedConnectionBecomesUnavailable(CapturedOutput output) throws Exception {
    String url = startServer(exchange -> send(exchange, 200, PROFILE));
    server.stop(0);
    server = null;
    assertProblem(mvc(url, RESPONSE_TIMEOUT), 502, "CLASH_API_UNAVAILABLE", output);
  }

  @Test
  void droppedConnectionIsNeverRetried(CapturedOutput output) throws Exception {
    MockMvc mvc = endpoint(exchange -> exchange.close());
    assertProblem(mvc, 502, "CLASH_API_UNAVAILABLE", output);
    assertThat(upstreamCalls.get()).isEqualTo(1);
  }

  @ParameterizedTest
  @ValueSource(longs = {-1, 0, 2147483648L})
  void invalidTimeoutConfigurationIsRejected(long millis) {
    Duration invalid = Duration.ofMillis(millis);
    ClashApiConfig config = new ClashApiConfig();
    assertThatThrownBy(() -> config.clashApiRequestFactory(invalid, RESPONSE_TIMEOUT))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessageContaining("clash.api.connect-timeout");
    assertThatThrownBy(() -> config.clashApiRequestFactory(CONNECT_TIMEOUT, invalid))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessageContaining("clash.api.response-timeout");
  }

  @Test
  void repositoryFailureStillUsesExistingInternalServerError() throws Exception {
    when(repository.save(any(Player.class)))
        .thenThrow(new IllegalStateException("test database failure"));
    endpoint(exchange -> send(exchange, 200, PROFILE))
        .perform(get(PLAYER_URI))
        .andExpectAll(
            status().isInternalServerError(), jsonPath("$.code").value("INTERNAL_SERVER_ERROR"));
    verify(repository).save(any(Player.class));
  }

  private void assertProblem(MockMvc mvc, int expectedStatus, String code, CapturedOutput output)
      throws Exception {
    var result =
        mvc.perform(get(PLAYER_URI))
            .andExpectAll(
                status().is(expectedStatus),
                content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON),
                jsonPath("$.status").value(expectedStatus),
                jsonPath("$.code").value(code),
                jsonPath("$.detail").isNotEmpty())
            .andReturn();
    assertThat(result.getResponse().getHeader("WWW-Authenticate")).isNull();
    assertThat(result.getResponse().getHeader("Location")).isNull();
    assertThat(result.getResponse().getContentAsString())
        .doesNotContain(KEY, UPSTREAM_HEADER, UPSTREAM_BODY);
    assertThat(output.getAll()).doesNotContain(KEY, UPSTREAM_HEADER, UPSTREAM_BODY);
    verifyNoInteractions(repository);
  }

  private MockMvc endpoint(HttpHandler handler) throws IOException {
    return endpoint(handler, RESPONSE_TIMEOUT);
  }

  private MockMvc endpoint(HttpHandler handler, Duration responseTimeout) throws IOException {
    return mvc(startServer(handler), responseTimeout);
  }

  private String startServer(HttpHandler handler) throws IOException {
    server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    server.createContext(
        "/v1/players/",
        exchange -> {
          upstreamCalls.incrementAndGet();
          try (exchange) {
            handler.handle(exchange);
          }
        });
    server.start();
    return "http://127.0.0.1:" + server.getAddress().getPort() + "/v1";
  }

  private MockMvc mvc(String url, Duration responseTimeout) {
    var config = new ClashApiConfig();
    requestFactory = config.clashApiRequestFactory(CONNECT_TIMEOUT, responseTimeout);
    var client = new ClashApiClient(config.clashApiRestClient(url, KEY, requestFactory), JSON);
    return MockMvcBuilders.standaloneSetup(
            new PlayerController(new PlayerService(client, repository)))
        .setControllerAdvice(new GlobalExceptionHandler())
        .build();
  }

  private static void send(HttpExchange exchange, int status, String body) throws IOException {
    exchange.getResponseHeaders().set("Content-Type", "application/json");
    byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(status, bytes.length == 0 ? -1 : bytes.length);
    exchange.getResponseBody().write(bytes);
  }
}
