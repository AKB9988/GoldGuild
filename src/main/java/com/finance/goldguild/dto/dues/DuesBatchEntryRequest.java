package com.finance.goldguild.dto.dues;

import com.finance.goldguild.models.DuesEntryType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class DuesBatchEntryRequest {

    @NotEmpty(message = "Select at least one person")
    @Valid
    private List<Item> entries;

    @Data
    public static class Item {
        @NotNull(message = "Person is required")
        private Long personId;

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
        private BigDecimal amount;

        @NotNull(message = "Entry type is required")
        private DuesEntryType type;

        @NotBlank(message = "Reason is required")
        private String reason;

        // Defaults to today on the server when omitted
        private LocalDate date;
    }
}
