package com.anwar.coc.entity;

import com.anwar.coc.enums.ClanRole;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "clan_members")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class ClanMember {

  @Id
  @Column(name = "player_tag", nullable = false)
  private String playerTag;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "player_tag", insertable = false, updatable = false)
  private Player player;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "clan_tag", nullable = false)
  private Clan clan;

  @Enumerated(EnumType.STRING)
  private ClanRole role;

  @Column(name = "joined_at")
  private LocalDateTime joinedAt;
}
