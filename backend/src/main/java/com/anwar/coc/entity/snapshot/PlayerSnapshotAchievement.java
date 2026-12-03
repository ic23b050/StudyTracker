package com.anwar.coc.entity.snapshot;

import com.anwar.coc.entity.Achievement;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "player_snapshot_achievements",
    uniqueConstraints = {@UniqueConstraint(columnNames = {"snapshot_id", "achievement_id"})})
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class PlayerSnapshotAchievement {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "snapshot_id", nullable = false)
  private PlayerSnapshot snapshot;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "achievement_id", nullable = false)
  private Achievement achievement;

  @Column(nullable = false)
  private Integer stars;

  @Column(nullable = false)
  private Integer value;

  @Column(nullable = false)
  private Integer target;
}
