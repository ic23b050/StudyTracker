package com.anwar.coc.repository;

import com.anwar.coc.entity.Spell;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpellRepository extends JpaRepository<Spell, Integer> {}
