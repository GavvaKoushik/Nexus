package com.nexus.nexus.organization.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
public class CreateIncidentRequest {
 @NotBlank @Size(max=200) private String title; @Size(max=2000) private String affectedSystem;
 @Pattern(regexp="LOW|MEDIUM|HIGH|CRITICAL") private String severity;
 public String getTitle(){return title;} public void setTitle(String v){title=v;} public String getAffectedSystem(){return affectedSystem;} public void setAffectedSystem(String v){affectedSystem=v;} public String getSeverity(){return severity;} public void setSeverity(String v){severity=v;}
}
