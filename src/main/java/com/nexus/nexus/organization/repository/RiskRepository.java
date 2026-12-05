package com.nexus.nexus.organization.repository;
import com.nexus.nexus.organization.entity.Organization;
import com.nexus.nexus.organization.entity.Risk;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface RiskRepository extends JpaRepository<Risk, Long> { List<Risk> findByOrganizationOrderByCreatedAtDesc(Organization organization); }
