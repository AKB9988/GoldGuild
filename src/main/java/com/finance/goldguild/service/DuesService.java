package com.finance.goldguild.service;

import com.finance.goldguild.dto.dues.DuesBatchEntryRequest;
import com.finance.goldguild.dto.dues.DuesEntryResponse;
import com.finance.goldguild.dto.dues.DuesHistoryResponse;
import com.finance.goldguild.dto.dues.DuesPersonRequest;
import com.finance.goldguild.dto.dues.DuesPersonResponse;
import com.finance.goldguild.models.DuesEntry;
import com.finance.goldguild.models.DuesEntryType;
import com.finance.goldguild.models.DuesPerson;
import com.finance.goldguild.models.FriendStatus;
import com.finance.goldguild.models.Friendship;
import com.finance.goldguild.models.User;
import com.finance.goldguild.repository.DuesEntryRepo;
import com.finance.goldguild.repository.DuesPersonRepo;
import com.finance.goldguild.repository.FriendshipRepo;
import com.finance.goldguild.repository.UserRepo;
import jakarta.persistence.EntityNotFoundException;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@AllArgsConstructor
public class DuesService {

    private final DuesPersonRepo duesPersonRepo;
    private final DuesEntryRepo duesEntryRepo;
    private final FriendshipRepo friendshipRepo;
    private final UserRepo userRepo;

    // Lists all people (syncing accepted friends first) with their net balance
    @Transactional
    public List<DuesPersonResponse> listPeople(String email) {
        User owner = findUserByEmail(email);
        syncAcceptedFriends(owner);

        List<DuesPerson> people = duesPersonRepo.findByOwnerOrderByNameAsc(owner);
        List<DuesEntry> allEntries = duesEntryRepo.findByPersonOwner(owner);

        Map<Long, BigDecimal> balances = new HashMap<>();
        Map<Long, Long> counts = new HashMap<>();
        for (DuesEntry entry : allEntries) {
            Long personId = entry.getPerson().getId();
            BigDecimal current = balances.getOrDefault(personId, BigDecimal.ZERO);
            BigDecimal delta = entry.getType() == DuesEntryType.GAVE
                    ? entry.getAmount()
                    : entry.getAmount().negate();
            balances.put(personId, current.add(delta));
            counts.put(personId, counts.getOrDefault(personId, 0L) + 1L);
        }

        List<DuesPersonResponse> result = new ArrayList<>();
        for (DuesPerson person : people) {
            result.add(toPersonResponse(
                    person,
                    balances.getOrDefault(person.getId(), BigDecimal.ZERO),
                    counts.getOrDefault(person.getId(), 0L)
            ));
        }
        return result;
    }

    // Adds a non-user contact by name for the current user
    @Transactional
    public DuesPersonResponse addPerson(String email, DuesPersonRequest request) {
        User owner = findUserByEmail(email);
        String trimmedName = request.getName().trim();
        if (trimmedName.isEmpty()) {
            throw new IllegalArgumentException("Name cannot be empty");
        }
        if (duesPersonRepo.existsByOwnerAndFriendIsNullAndNameIgnoreCase(owner, trimmedName)) {
            throw new IllegalArgumentException(trimmedName + " is already in your Guild Dues list");
        }

        DuesPerson person = new DuesPerson();
        person.setOwner(owner);
        person.setName(trimmedName);
        person.setFriend(null);
        person = duesPersonRepo.save(person);

        return toPersonResponse(person, BigDecimal.ZERO, 0L);
    }

    // Saves one or more entries for the owner's people in a single transaction
    @Transactional
    public List<DuesEntryResponse> addEntries(String email, DuesBatchEntryRequest request) {
        User owner = findUserByEmail(email);
        List<DuesEntry> toSave = new ArrayList<>();

        for (DuesBatchEntryRequest.Item item : request.getEntries()) {
            if (item.getAmount() == null || item.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Amount must be greater than 0");
            }
            DuesPerson person = findOwnedPerson(owner, item.getPersonId());

            DuesEntry entry = new DuesEntry();
            entry.setPerson(person);
            entry.setAmount(item.getAmount());
            entry.setType(item.getType());
            entry.setReason(item.getReason().trim());
            entry.setDate(item.getDate() != null ? item.getDate() : LocalDate.now());
            toSave.add(entry);
        }

        List<DuesEntry> saved = duesEntryRepo.saveAll(toSave);
        List<DuesEntryResponse> result = new ArrayList<>();
        for (DuesEntry entry : saved) {
            result.add(new DuesEntryResponse(
                    entry.getId(),
                    entry.getPerson().getId(),
                    entry.getPerson().getName(),
                    entry.getAmount(),
                    entry.getType(),
                    entry.getReason(),
                    entry.getDate(),
                    null,
                    entry.getCreatedAt()
            ));
        }
        return result;
    }

    // Returns a person's full history with running balance (newest first for display)
    @Transactional(readOnly = true)
    public DuesHistoryResponse getHistory(String email, Long personId) {
        User owner = findUserByEmail(email);
        DuesPerson person = findOwnedPerson(owner, personId);
        List<DuesEntry> entries = duesEntryRepo.findByPersonOrderByDateAscIdAsc(person);

        BigDecimal running = BigDecimal.ZERO;
        List<DuesEntryResponse> responseList = new ArrayList<>();
        for (DuesEntry entry : entries) {
            BigDecimal delta = entry.getType() == DuesEntryType.GAVE
                    ? entry.getAmount()
                    : entry.getAmount().negate();
            running = running.add(delta);
            responseList.add(new DuesEntryResponse(
                    entry.getId(),
                    person.getId(),
                    person.getName(),
                    entry.getAmount(),
                    entry.getType(),
                    entry.getReason(),
                    entry.getDate(),
                    running,
                    entry.getCreatedAt()
            ));
        }

        Collections.reverse(responseList);
        DuesPersonResponse personResponse = toPersonResponse(person, running, entries.size());
        return new DuesHistoryResponse(personResponse, responseList);
    }

    // Deletes a single entry owned by the current user
    @Transactional
    public void deleteEntry(String email, Long entryId) {
        User owner = findUserByEmail(email);
        DuesEntry entry = duesEntryRepo.findByIdAndPersonOwner(entryId, owner)
                .orElseThrow(() -> new EntityNotFoundException("Entry not found"));
        duesEntryRepo.delete(entry);
    }

    // Creates DuesPerson rows for accepted friends missing from the owner's list
    private void syncAcceptedFriends(User owner) {
        List<User> friends = new ArrayList<>();
        for (Friendship f : friendshipRepo.findByUserAndStatus(owner, FriendStatus.ACCEPTED)) {
            friends.add(f.getFriend());
        }
        for (Friendship f : friendshipRepo.findByFriendAndStatus(owner, FriendStatus.ACCEPTED)) {
            friends.add(f.getUser());
        }

        for (User friend : friends) {
            if (duesPersonRepo.findByOwnerAndFriend(owner, friend).isEmpty()) {
                DuesPerson person = new DuesPerson();
                person.setOwner(owner);
                person.setFriend(friend);
                person.setName(friend.getUsername());
                duesPersonRepo.save(person);
            }
        }
    }

    private User findUserByEmail(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
    }

    private DuesPerson findOwnedPerson(User owner, Long personId) {
        return duesPersonRepo.findByIdAndOwner(personId, owner)
                .orElseThrow(() -> new EntityNotFoundException("Person not found"));
    }

    private DuesPersonResponse toPersonResponse(DuesPerson person, BigDecimal balance, long count) {
        boolean isFriend = person.getFriend() != null;
        String friendUsername = isFriend ? person.getFriend().getUsername() : null;
        return new DuesPersonResponse(
                person.getId(),
                person.getName(),
                isFriend,
                friendUsername,
                balance,
                count
        );
    }
}
