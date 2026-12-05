package com.nexus.nexus.organization.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "risks")
public class Risk {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(nullable = false)
    private Organization organization;
    @Column(nullable = false, length = 200)
    private String title;
    @Column(length = 2000)
    private String mitigationPlan;
    @Column(nullable = false) private String likelihood;
    @Column(nullable = false) private String impact;
    @Column(nullable = false) private String status;
    @Column(nullable = false) private LocalDateTime createdAt;
    @PrePersist void onCreate() { createdAt = LocalDateTime.now(); }
    public Long getId(){return id;} public Organization getOrganization(){return organization;} public void setOrganization(Organization v){organization=v;}
    public String getTitle(){return title;} public void setTitle(String v){title=v;} public String getMitigationPlan(){return mitigationPlan;} public void setMitigationPlan(String v){mitigationPlan=v;}
    public String getLikelihood(){return likelihood;} public void setLikelihood(String v){likelihood=v;} public String getImpact(){return impact;} public void setImpact(String v){impact=v;}
    public String getStatus(){return status;} public void setStatus(String v){status=v;} public LocalDateTime getCreatedAt(){return createdAt;}
}
