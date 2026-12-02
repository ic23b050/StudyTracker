package com.anwar.coc.entity.snapshot;

import com.anwar.coc.entity.Troop;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "player_snapshot_troops",
    uniqueConstraints = {@UniqueConstraint(columnNames = {"snapshot_id", "troop_id"})})
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class PlayerSnapshotTroop {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "snapshot_id", nullable = false)
  private PlayerSnapshot snapshot;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "troop_id", nullable = false)
  private Troop troop;

  @Column(nullable = false)
  private Integer level;

  @Column(name = "max_level", nullable = false)
  private Integer maxLevel;
}
