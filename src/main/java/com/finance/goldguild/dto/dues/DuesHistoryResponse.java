package com.finance.goldguild.dto.dues;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class DuesHistoryResponse {
    private DuesPersonResponse person;
    private List<DuesEntryResponse> entries;
}
