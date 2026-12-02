package com.anwar.coc.repository.PlayerRelationshipRepository;

import com.anwar.coc.entity.ClanMember;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClanMemberRepository extends JpaRepository<ClanMember, String> {}
