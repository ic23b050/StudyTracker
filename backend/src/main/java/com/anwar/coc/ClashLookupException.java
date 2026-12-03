package com.anwar.coc;

import org.springframework.http.HttpStatus;

public class ClashLookupException extends RuntimeException {

  public enum Failure {
    PLAYER_NOT_FOUND(HttpStatus.NOT_FOUND, "No player found for that tag."),
    CLASH_API_UNAVAILABLE(HttpStatus.BAD_GATEWAY, "Player lookup is temporarily unavailable."),
    CLASH_API_RATE_LIMITED(HttpStatus.SERVICE_UNAVAILABLE, "Player lookup is busy. Please try again later."),
    CLASH_API_TIMEOUT(HttpStatus.GATEWAY_TIMEOUT, "Player lookup timed out. Please try again."),
    CLASH_API_INVALID_RESPONSE(HttpStatus.BAD_GATEWAY, "Player lookup is temporarily unavailable.");

    private final HttpStatus status;
    private final String detail;

    Failure(HttpStatus status, String detail) {
      this.status = status;
      this.detail = detail;
    }
  }

  private final Failure failure;
  private final Integer upstreamStatus;

  public ClashLookupException(Failure failure) {
    this(failure, null);
  }

  public ClashLookupException(Failure failure, Integer upstreamStatus) {
    super(failure.detail);
    this.failure = failure;
    this.upstreamStatus = upstreamStatus;
  }

  public HttpStatus getStatus() {
    return failure.status;
  }

  public String getCode() {
    return failure.name();
  }

  public Integer getUpstreamStatus() {
    return upstreamStatus;
  }
}
