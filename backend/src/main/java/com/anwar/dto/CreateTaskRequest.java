package com.anwar.dto;

import com.anwar.enums.Priority;
import jakarta.validation.constraints.NotBlank;
import java.sql.Date;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateTaskRequest {

  @NotBlank(message = "Title is required.")
  private String title;

  private Priority priority;
  private Date dueDate;
}
