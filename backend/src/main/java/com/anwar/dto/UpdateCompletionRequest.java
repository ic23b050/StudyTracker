package com.anwar.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateCompletionRequest {

  @NotNull(message = "Completion status is required.")
  private Boolean completed;
}
