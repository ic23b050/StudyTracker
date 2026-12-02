package com.anwar.coc.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "players")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Player {

  @Id
  @Column(nullable = false, unique = true)
  private String tag;

  @Column(name = "player_name")
  private String playerName;

  private Integer townHallLevel;
  private Integer expLevel;
  private Integer trophies;
  private Integer bestTrophies;
  private Integer warStars;
  private Integer attackWins;
  private Integer defenseWins;
  private Integer builderHallLevel;
  private Integer builderBaseTrophies;
  private Integer bestBuilderBaseTrophies;

  private String warPreference;

  private Integer donations;
  private Integer donationsReceived;

  private Long clanCapitalContributions;
}
