package com.anwar.service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

  @Value("${jwt.secret}")
  private String jwtSecret;

  @Value("${jwt.expiration}")
  private long jwtExpirationInMs;

  private SecretKey key;

  @PostConstruct
  public void init() {
    this.key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
  }

  public String generateToken(String username) {
    return Jwts.builder()
        .subject(username)
        .issuedAt(new Date())
        .expiration(new Date(System.currentTimeMillis() + jwtExpirationInMs))
        .signWith(key)
        .compact();
  }

  public String getUsernameFromToken(String token) {
    if (token == null || token.isBlank()) {
      throw new MalformedJwtException("JWT is missing.");
    }

    String username =
        Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject();

    if (username == null || username.isBlank()) {
      throw new MalformedJwtException("JWT subject is missing.");
    }

    return username;
  }
}
