package com.finance.goldguild.dto.dues;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class DuesPersonResponse {
    private Long id;
    private String name;
    private boolean friend;
    private String friendUsername;
    // Positive: they owe you. Negative: you owe them. Zero: settled.
    private BigDecimal balance;
    private long entryCount;
}
