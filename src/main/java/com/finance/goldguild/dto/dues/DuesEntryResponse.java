package com.finance.goldguild.dto.dues;

import com.finance.goldguild.models.DuesEntryType;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class DuesEntryResponse {
    private Long id;
    private Long personId;
    private String personName;
    private BigDecimal amount;
    private DuesEntryType type;
    private String reason;
    private LocalDate date;
    private BigDecimal runningBalance;
    private LocalDateTime createdAt;
}
