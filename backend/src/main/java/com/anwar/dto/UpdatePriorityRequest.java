package com.anwar.dto;

import com.anwar.enums.Priority;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdatePriorityRequest {

    private Priority priority;
}
