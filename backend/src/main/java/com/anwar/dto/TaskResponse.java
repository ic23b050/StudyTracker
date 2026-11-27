package com.anwar.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import com.anwar.enums.Priority;
import java.sql.Date;

@Getter
@AllArgsConstructor
public class TaskResponse {

    private final Long id;
    private final String title;
    private final boolean completed;
    private final Priority priority;
    private final Date dueDate;
}
