package com.nexus.nexus.organization.service;
import com.nexus.nexus.common.exception.ForbiddenException;
import com.nexus.nexus.organization.dto.*;
import com.nexus.nexus.organization.entity.*;
import com.nexus.nexus.organization.repository.*;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.util.List;
@Service public class IncidentService {
 private final OrganizationRepository orgs; private final OrganizationMemberRepository members; private final UserRepository users; private final IncidentRepository incidents;
 public IncidentService(OrganizationRepository o, OrganizationMemberRepository m, UserRepository u, IncidentRepository i){orgs=o;members=m;users=u;incidents=i;}
 private Organization authorized(Long id){User user=users.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName()).orElseThrow(()->new RuntimeException("User not found"));Organization org=orgs.findById(id).orElseThrow(()->new RuntimeException("Organization not found"));if(members.findByOrganizationAndUser(org,user).isEmpty())throw new ForbiddenException("You are not a member of this organization");return org;}
 public List<IncidentResponse> list(Long id){return incidents.findByOrganizationOrderByCreatedAtDesc(authorized(id)).stream().map(this::toResponse).toList();}
 public IncidentResponse create(Long id, CreateIncidentRequest r){Incident incident=new Incident();incident.setOrganization(authorized(id));incident.setTitle(r.getTitle());incident.setAffectedSystem(r.getAffectedSystem());incident.setSeverity(r.getSeverity());incident.setStatus("OPEN");return toResponse(incidents.save(incident));}
 private IncidentResponse toResponse(Incident i){return new IncidentResponse(i.getId(),i.getTitle(),i.getAffectedSystem(),i.getResolutionNotes(),i.getSeverity(),i.getStatus(),i.getCreatedAt());}
}
