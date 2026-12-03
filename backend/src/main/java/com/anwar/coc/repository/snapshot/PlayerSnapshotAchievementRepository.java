package com.anwar.coc.repository.snapshot;

import com.anwar.coc.entity.snapshot.PlayerSnapshotAchievement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerSnapshotAchievementRepository
    extends JpaRepository<PlayerSnapshotAchievement, Long> {}
