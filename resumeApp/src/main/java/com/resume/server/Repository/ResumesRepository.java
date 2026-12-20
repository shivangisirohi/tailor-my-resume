package com.resume.server.Repository;

import com.resume.server.entity.Resumes;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResumesRepository extends JpaRepository<Resumes, Integer> {
    List<Resumes> findByUserId(Integer userId);
    Page<Resumes> findByUserId(Integer userId, Pageable pageable);
    boolean existsByIdAndUserId(Integer id, Integer userId);
    Optional<Resumes> findByIdAndUserId(Integer id, Integer userId);


}
