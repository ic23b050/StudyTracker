package com.anwar.coc.repository.snapshot;

import com.anwar.coc.entity.snapshot.PlayerSnapshotEquipment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerSnapshotEquipmentRepository
    extends JpaRepository<PlayerSnapshotEquipment, Long> {}
