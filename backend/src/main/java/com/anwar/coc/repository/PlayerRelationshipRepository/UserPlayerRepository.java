package com.anwar.coc.repository.PlayerRelationshipRepository;

import com.anwar.coc.entity.UserPlayer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserPlayerRepository extends JpaRepository<UserPlayer, Long> {}
