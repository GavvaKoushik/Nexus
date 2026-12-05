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
@Service public class RiskService {
 private final OrganizationRepository orgs; private final OrganizationMemberRepository members; private final UserRepository users; private final RiskRepository risks;
 public RiskService(OrganizationRepository o, OrganizationMemberRepository m, UserRepository u, RiskRepository r){orgs=o;members=m;users=u;risks=r;}
 private Organization authorized(Long id){ User user=users.findByEmail(SecurityContextHolder.getContext().getAuthentication().getName()).orElseThrow(()->new RuntimeException("User not found")); Organization org=orgs.findById(id).orElseThrow(()->new RuntimeException("Organization not found")); if(members.findByOrganizationAndUser(org,user).isEmpty())throw new ForbiddenException("You are not a member of this organization");return org; }
 public List<RiskResponse> list(Long id){return risks.findByOrganizationOrderByCreatedAtDesc(authorized(id)).stream().map(this::toResponse).toList();}
 public RiskResponse create(Long id, CreateRiskRequest r){Risk risk=new Risk();risk.setOrganization(authorized(id));risk.setTitle(r.getTitle());risk.setMitigationPlan(r.getMitigationPlan());risk.setLikelihood(r.getLikelihood());risk.setImpact(r.getImpact());risk.setStatus("OPEN");return toResponse(risks.save(risk));}
 private RiskResponse toResponse(Risk r){return new RiskResponse(r.getId(),r.getTitle(),r.getMitigationPlan(),r.getLikelihood(),r.getImpact(),r.getStatus(),r.getCreatedAt());}
}
