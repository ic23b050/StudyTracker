package com.anwar.dto;

import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import com.anwar.enums.Priority;
import java.sql.Date;

@Getter
@Setter
@NoArgsConstructor
public class CreateTaskRequest {

    private String title;
    private Priority priority;
    private Date dueDate;

}
