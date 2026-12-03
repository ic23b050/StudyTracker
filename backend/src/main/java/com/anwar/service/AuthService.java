package com.anwar.service;

import com.anwar.entity.User;
import com.anwar.exception.UsernameAlreadyExistsException;
import com.anwar.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;
  private final AuthenticationManager authenticationManager;

  public AuthService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      JwtService jwtService,
      AuthenticationManager authenticationManager) {

    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
    this.authenticationManager = authenticationManager;
  }

  @Transactional
  public void registerUser(String username, String password) {
    if (userRepository.existsByUsername(username)) {
      throw new UsernameAlreadyExistsException();
    }

    User user = new User();
    user.setUsername(username);
    user.setPassword(passwordEncoder.encode(password));

    userRepository.save(user);
  }

  public String loginUser(String username, String password) {
    Authentication authentication =
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(username, password));

    return jwtService.generateToken(authentication.getName());
  }
}
