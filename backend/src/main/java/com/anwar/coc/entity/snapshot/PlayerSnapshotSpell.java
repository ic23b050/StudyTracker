package com.anwar.coc.entity.snapshot;

import com.anwar.coc.entity.Spell;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "player_snapshot_spells",
    uniqueConstraints = {@UniqueConstraint(columnNames = {"snapshot_id", "spell_id"})})
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class PlayerSnapshotSpell {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "snapshot_id", nullable = false)
  private PlayerSnapshot snapshot;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "spell_id", nullable = false)
  private Spell spell;

  @Column(nullable = false)
  private Integer level;

  @Column(name = "max_level", nullable = false)
  private Integer maxLevel;
}
