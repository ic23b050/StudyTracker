package com.anwar.controller;

import static org.springframework.http.HttpStatus.CREATED;

import com.anwar.dto.LoginRequest;
import com.anwar.dto.RegisterRequest;
import com.anwar.service.AuthService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173")
@AllArgsConstructor
public class AuthController {
  private final AuthService authService;

  @PostMapping("/register")
  public ResponseEntity<Void> register(@Valid @RequestBody RegisterRequest request) {

    authService.registerUser(request.getUsername(), request.getPassword());

    return ResponseEntity.status(CREATED).build();
  }

  @PostMapping("/login")
  public String login(@RequestBody LoginRequest loginRequest) {
    return authService.loginUser(loginRequest.getUsername(), loginRequest.getPassword());
  }

  @GetMapping("/me")
  public String getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
    return userDetails.getUsername();
  }
}
