package com.anwar.coc.config;

import java.time.Duration;
import org.apache.hc.client5.http.config.ConnectionConfig;
import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.config.TlsConfig;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import org.apache.hc.core5.util.Timeout;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class ClashApiConfig {

  @Bean
  public HttpComponentsClientHttpRequestFactory clashApiRequestFactory(
      @Value("${clash.api.connect-timeout}") Duration connectTimeout,
      @Value("${clash.api.response-timeout}") Duration responseTimeout) {
    Timeout connect = validatedTimeout(connectTimeout, "clash.api.connect-timeout");
    Timeout response = validatedTimeout(responseTimeout, "clash.api.response-timeout");
    var connectionManager = PoolingHttpClientConnectionManagerBuilder.create()
        .setDefaultConnectionConfig(ConnectionConfig.custom()
            .setConnectTimeout(connect)
            .setSocketTimeout(response)
            .build())
        .setDefaultTlsConfig(TlsConfig.custom().setHandshakeTimeout(connect).build())
        .build();
    var httpClient = HttpClients.custom()
        .setConnectionManager(connectionManager)
        .setDefaultRequestConfig(RequestConfig.custom()
            .setConnectionRequestTimeout(connect)
            .setResponseTimeout(response)
            .setAuthenticationEnabled(false)
            .build())
        .disableAutomaticRetries()
        .disableRedirectHandling()
        .disableCookieManagement()
        .build();
    return new HttpComponentsClientHttpRequestFactory(httpClient);
  }

  @Bean
  public RestClient clashApiRestClient(
      @Value("${clash.api.base-url}") String baseUrl,
      @Value("${clash.api.key}") String apiKey,
      HttpComponentsClientHttpRequestFactory clashApiRequestFactory) {
    return RestClient.builder()
        .requestFactory(clashApiRequestFactory)
        .baseUrl(baseUrl)
        .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
        .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
        .build();
  }

  private static Timeout validatedTimeout(Duration timeout, String property) {
    if (timeout.compareTo(Duration.ofMillis(1)) < 0
        || timeout.compareTo(Duration.ofMillis(Integer.MAX_VALUE)) > 0) {
      throw new IllegalArgumentException(property + " must be between 1 ms and 2147483647 ms.");
    }
    return Timeout.ofMilliseconds(timeout.toMillis());
  }
}
