package com.nexus.nexus.organization.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
public class CreateRiskRequest {
 @NotBlank @Size(max=200) private String title;
 @Size(max=2000) private String mitigationPlan;
 @Pattern(regexp="LOW|MEDIUM|HIGH") private String likelihood;
 @Pattern(regexp="LOW|MEDIUM|HIGH") private String impact;
 public String getTitle(){return title;} public void setTitle(String v){title=v;} public String getMitigationPlan(){return mitigationPlan;} public void setMitigationPlan(String v){mitigationPlan=v;}
 public String getLikelihood(){return likelihood;} public void setLikelihood(String v){likelihood=v;} public String getImpact(){return impact;} public void setImpact(String v){impact=v;}
}
