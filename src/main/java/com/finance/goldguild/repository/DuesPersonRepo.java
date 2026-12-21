package com.finance.goldguild.repository;

import com.finance.goldguild.models.DuesPerson;
import com.finance.goldguild.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DuesPersonRepo extends JpaRepository<DuesPerson, Long> {

    List<DuesPerson> findByOwnerOrderByNameAsc(User owner);

    Optional<DuesPerson> findByIdAndOwner(Long id, User owner);

    Optional<DuesPerson> findByOwnerAndFriend(User owner, User friend);

    boolean existsByOwnerAndFriendIsNullAndNameIgnoreCase(User owner, String name);
}
