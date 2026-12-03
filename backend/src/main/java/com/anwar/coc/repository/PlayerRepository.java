package com.anwar.coc.repository;

import com.anwar.coc.entity.Player;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayerRepository extends JpaRepository<Player, String> {}
