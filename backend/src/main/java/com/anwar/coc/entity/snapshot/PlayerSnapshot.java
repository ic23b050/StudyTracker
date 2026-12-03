package com.anwar.coc.entity.snapshot;

import com.anwar.coc.entity.Clan;
import com.anwar.coc.entity.Player;
import com.anwar.coc.enums.ClanRole;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "player_snapshots",
    indexes = {
      @Index(name = "idx_snapshot_player_captured", columnList = "player_tag, captured_at")
    })
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class PlayerSnapshot {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "player_tag", nullable = false)
  private Player player;

  @Column(name = "captured_at", nullable = false)
  private LocalDateTime capturedAt;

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

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "clan_tag")
  private Clan clan;

  @Enumerated(EnumType.STRING)
  @Column(name = "clan_role")
  private ClanRole clanRole;
}
