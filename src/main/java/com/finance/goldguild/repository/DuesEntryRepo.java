package com.finance.goldguild.repository;

import com.finance.goldguild.models.DuesEntry;
import com.finance.goldguild.models.DuesPerson;
import com.finance.goldguild.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DuesEntryRepo extends JpaRepository<DuesEntry, Long> {

    List<DuesEntry> findByPersonOrderByDateAscIdAsc(DuesPerson person);

    List<DuesEntry> findByPersonOwner(User owner);

    Optional<DuesEntry> findByIdAndPersonOwner(Long id, User owner);
}
