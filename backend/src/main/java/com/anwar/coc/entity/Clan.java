package com.anwar.coc.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "clans")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class Clan {

  @Id
  @Column(nullable = false, unique = true)
  private String tag;

  private String name;

  private Integer level;

  @Column(name = "badge_url_small")
  private String badgeUrlSmall;

  @Column(name = "badge_url_medium")
  private String badgeUrlMedium;

  @Column(name = "badge_url_large")
  private String badgeUrlLarge;
}
