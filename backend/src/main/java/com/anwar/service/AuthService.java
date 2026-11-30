package com.anwar.service;

import com.anwar.entity.User;
import com.anwar.exception.UsernameAlreadyExistsException;
import com.anwar.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthService(
      UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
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
    User foundUser =
        userRepository
            .findByUsername(username)
            .orElseThrow(() -> new BadCredentialsException("Invalid username or password."));
    if (!passwordEncoder.matches(password, foundUser.getPassword())) {
      throw new BadCredentialsException("Invalid username or password.");
    }
    return jwtService.generateToken(foundUser.getUsername());
  }
}
