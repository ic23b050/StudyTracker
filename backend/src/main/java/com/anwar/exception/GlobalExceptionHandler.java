package com.anwar.exception;

import com.anwar.coc.ClashLookupException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

  @ExceptionHandler(BadCredentialsException.class)
  public ProblemDetail handleBadCredentials(BadCredentialsException exception) {

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, "Invalid username or password.");

    problem.setTitle("Unauthorized");
    problem.setProperty("code", "INVALID_CREDENTIALS");

    return problem;
  }

  @ExceptionHandler(UsernameAlreadyExistsException.class)
  public ProblemDetail handleUsernameAlreadyExists(UsernameAlreadyExistsException exception) {

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Username already exists.");

    problem.setTitle("Conflict");
    problem.setProperty("code", "USERNAME_ALREADY_EXISTS");

    return problem;
  }

  @ExceptionHandler(TaskNotFoundException.class)
  public ProblemDetail handleTaskNotFound(TaskNotFoundException exception) {

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Task not found.");

    problem.setTitle("Not Found");
    problem.setProperty("code", "TASK_NOT_FOUND");

    return problem;
  }

  @ExceptionHandler(InvalidRequestException.class)
  public ProblemDetail handleInvalidRequest(InvalidRequestException exception) {

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, exception.getMessage());

    problem.setTitle("Bad Request");
    problem.setProperty("code", "INVALID_REQUEST");

    return problem;
  }

  @ExceptionHandler(ClashLookupException.class)
  public ProblemDetail handleClashLookup(ClashLookupException exception) {
    if (exception.getStatus().is5xxServerError()) {
      log.warn("Clash player lookup failed: code={}, upstreamStatus={}",
          exception.getCode(), exception.getUpstreamStatus());
    }

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(exception.getStatus(), exception.getMessage());
    problem.setTitle(exception.getStatus().getReasonPhrase());
    problem.setProperty("code", exception.getCode());
    return problem;
  }

  @Override
  protected ResponseEntity<Object> handleHttpMessageNotReadable(
      HttpMessageNotReadableException exception,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(
            status, "The request body is missing, malformed, or contains an invalid value.");

    problem.setTitle("Bad Request");
    problem.setProperty("code", "INVALID_REQUEST");

    return handleExceptionInternal(exception, problem, headers, status, request);
  }

  @ExceptionHandler(Exception.class)
  public ProblemDetail handleUnexpectedException(Exception exception, HttpServletRequest request) {

    log.error(
        "Unexpected error while handling {} {}",
        request.getMethod(),
        request.getRequestURI(),
        exception);

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "An unexpected error occurred. Please try again later.");

    problem.setTitle("Internal Server Error");
    problem.setProperty("code", "INTERNAL_SERVER_ERROR");

    return problem;
  }

  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException exception,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {

    Map<String, String> fieldErrors = new LinkedHashMap<>();

    for (FieldError error : exception.getBindingResult().getFieldErrors()) {

      String message =
          error.getDefaultMessage() != null ? error.getDefaultMessage() : "Invalid value.";

      fieldErrors.putIfAbsent(error.getField(), message);
    }

    ProblemDetail problem =
        ProblemDetail.forStatusAndDetail(status, "One or more fields are invalid.");

    problem.setTitle("Bad Request");
    problem.setProperty("code", "INVALID_REQUEST");
    problem.setProperty("errors", fieldErrors);

    return handleExceptionInternal(exception, problem, headers, status, request);
  }
}
