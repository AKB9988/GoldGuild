package com.finance.goldguild.controller;

import com.finance.goldguild.dto.dues.DuesBatchEntryRequest;
import com.finance.goldguild.dto.dues.DuesEntryResponse;
import com.finance.goldguild.dto.dues.DuesHistoryResponse;
import com.finance.goldguild.dto.dues.DuesPersonRequest;
import com.finance.goldguild.dto.dues.DuesPersonResponse;
import com.finance.goldguild.service.DuesService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dues")
@AllArgsConstructor
public class DuesController {

    private final DuesService duesService;

    private String currentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    @GetMapping("/people")
    public ResponseEntity<List<DuesPersonResponse>> listPeople() {
        return ResponseEntity.ok(duesService.listPeople(currentUserEmail()));
    }

    @PostMapping("/people")
    public ResponseEntity<DuesPersonResponse> addPerson(
            @Valid @RequestBody DuesPersonRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(duesService.addPerson(currentUserEmail(), request));
    }

    @PostMapping("/entries")
    public ResponseEntity<List<DuesEntryResponse>> addEntries(
            @Valid @RequestBody DuesBatchEntryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(duesService.addEntries(currentUserEmail(), request));
    }

    @GetMapping("/people/{personId}/history")
    public ResponseEntity<DuesHistoryResponse> getHistory(@PathVariable Long personId) {
        return ResponseEntity.ok(duesService.getHistory(currentUserEmail(), personId));
    }

    @DeleteMapping("/entries/{entryId}")
    public ResponseEntity<Void> deleteEntry(@PathVariable Long entryId) {
        duesService.deleteEntry(currentUserEmail(), entryId);
        return ResponseEntity.noContent().build();
    }
}
