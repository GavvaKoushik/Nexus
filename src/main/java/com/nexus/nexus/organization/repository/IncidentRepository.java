package com.nexus.nexus.organization.repository;
import com.nexus.nexus.organization.entity.Incident;
import com.nexus.nexus.organization.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface IncidentRepository extends JpaRepository<Incident, Long> { List<Incident> findByOrganizationOrderByCreatedAtDesc(Organization organization); }
