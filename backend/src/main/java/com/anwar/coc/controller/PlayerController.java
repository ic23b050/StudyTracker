package com.anwar.coc.controller;

import com.anwar.coc.entity.Player;
import com.anwar.coc.service.PlayerService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/players")
public class PlayerController {

  private final PlayerService playerService;

  public PlayerController(PlayerService playerService) {
    this.playerService = playerService;
  }

  @GetMapping("/{tag}")
  public Player getPlayer(@PathVariable String tag) {
    return playerService.getPlayerData(tag);
  }
}
