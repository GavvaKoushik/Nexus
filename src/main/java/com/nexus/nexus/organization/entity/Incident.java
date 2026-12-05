package com.nexus.nexus.organization.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "incidents")
public class Incident {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(nullable = false)
    private Organization organization;
    @Column(nullable = false, length = 200) private String title;
    @Column(length = 2000) private String affectedSystem;
    @Column(length = 4000) private String resolutionNotes;
    @Column(nullable = false) private String severity;
    @Column(nullable = false) private String status;
    @Column(nullable = false) private LocalDateTime createdAt;
    @PrePersist void onCreate() { createdAt = LocalDateTime.now(); }
    public Long getId(){return id;} public Organization getOrganization(){return organization;} public void setOrganization(Organization v){organization=v;}
    public String getTitle(){return title;} public void setTitle(String v){title=v;} public String getAffectedSystem(){return affectedSystem;} public void setAffectedSystem(String v){affectedSystem=v;}
    public String getResolutionNotes(){return resolutionNotes;} public void setResolutionNotes(String v){resolutionNotes=v;} public String getSeverity(){return severity;} public void setSeverity(String v){severity=v;}
    public String getStatus(){return status;} public void setStatus(String v){status=v;} public LocalDateTime getCreatedAt(){return createdAt;}
}
