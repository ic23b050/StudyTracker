package com.anwar.coc.client;

import static com.anwar.coc.ClashLookupException.Failure.CLASH_API_INVALID_RESPONSE;
import static com.anwar.coc.ClashLookupException.Failure.CLASH_API_RATE_LIMITED;
import static com.anwar.coc.ClashLookupException.Failure.CLASH_API_TIMEOUT;
import static com.anwar.coc.ClashLookupException.Failure.CLASH_API_UNAVAILABLE;
import static com.anwar.coc.ClashLookupException.Failure.PLAYER_NOT_FOUND;

import com.anwar.coc.ClashLookupException;
import com.anwar.exception.InvalidRequestException;
import java.net.SocketTimeoutException;
import org.apache.hc.core5.http.ConnectionRequestTimeoutException;
import org.springframework.http.InvalidMediaTypeException;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectReader;
import tools.jackson.databind.json.JsonMapper;

@Component
public class ClashApiClient {

  private static final MediaType JSON_SUFFIX = MediaType.parseMediaType("application/*+json");

  private final RestClient clashApiRestClient;
  private final ObjectReader playerReader;

  public ClashApiClient(RestClient clashApiRestClient, JsonMapper jsonMapper) {
    this.clashApiRestClient = clashApiRestClient;
    this.playerReader = jsonMapper.reader().with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS);
  }

  public JsonNode getPlayer(String playerTag) {
    try {
      return clashApiRestClient.get()
          .uri("/players/{playerTag}", playerTag)
          .exchange((request, response) -> {
            var statusCode = response.getStatusCode();
            int status = statusCode.value();
            if (status != 200) {
              throw switch (status) {
                case 400 -> new InvalidRequestException("Enter a valid player tag.");
                case 404 -> new ClashLookupException(PLAYER_NOT_FOUND, status);
                case 429 -> new ClashLookupException(CLASH_API_RATE_LIMITED, status);
                default -> new ClashLookupException(
                    statusCode.is2xxSuccessful() ? CLASH_API_INVALID_RESPONSE : CLASH_API_UNAVAILABLE,
                    status);
              };
            }

            MediaType contentType = response.getHeaders().getContentType();
            if (contentType == null
                || !(MediaType.APPLICATION_JSON.includes(contentType)
                    || JSON_SUFFIX.includes(contentType))) {
              throw new ClashLookupException(CLASH_API_INVALID_RESPONSE);
            }
            return playerReader.readTree(response.getBody());
          });
    } catch (ResourceAccessException exception) {
      throw new ClashLookupException(
          isTimeout(exception) ? CLASH_API_TIMEOUT : CLASH_API_UNAVAILABLE);
    } catch (JacksonException | InvalidMediaTypeException exception) {
      throw new ClashLookupException(
          isTimeout(exception) ? CLASH_API_TIMEOUT : CLASH_API_INVALID_RESPONSE);
    }
  }

  private static boolean isTimeout(Throwable exception) {
    for (Throwable cause = exception; cause != null; cause = cause.getCause()) {
      if (cause instanceof SocketTimeoutException
          || cause instanceof ConnectionRequestTimeoutException) {
        return true;
      }
    }
    return false;
  }
}
