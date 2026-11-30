package com.anwar.dto;

import com.anwar.enums.Priority;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TaskResponse {

  private final Long id;
  private final String title;
  private final boolean completed;
  private final Priority priority;
  private final LocalDate dueDate;
}
