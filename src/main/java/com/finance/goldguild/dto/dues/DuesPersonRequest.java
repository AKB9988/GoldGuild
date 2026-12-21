package com.finance.goldguild.dto.dues;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DuesPersonRequest {

    @NotBlank(message = "Name is required")
    @Size(max = 80, message = "Name must be 80 characters or less")
    private String name;
}
