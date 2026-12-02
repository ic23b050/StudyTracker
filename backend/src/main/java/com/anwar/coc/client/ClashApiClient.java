package com.anwar.coc.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

@Component
public class ClashApiClient {

  private final RestClient clashApiRestClient;

  public ClashApiClient(RestClient clashApiRestClient) {
    this.clashApiRestClient = clashApiRestClient;
  }

  public JsonNode getPlayer(String playerTag) {
    return clashApiRestClient
        .get()
        .uri("/players/{playerTag}", playerTag)
        .retrieve()
        .body(JsonNode.class);
  }
}
