package com.nexus.nexus.organization.controller;
import com.nexus.nexus.organization.dto.*;
import com.nexus.nexus.organization.service.RiskService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/organizations/{organizationId}/risks")
public class RiskController {
 private final RiskService service; public RiskController(RiskService s){service=s;}
 @GetMapping public List<RiskResponse> list(@PathVariable Long organizationId){return service.list(organizationId);}
 @PostMapping public ResponseEntity<RiskResponse> create(@PathVariable Long organizationId,@Valid @RequestBody CreateRiskRequest request){return ResponseEntity.status(HttpStatus.CREATED).body(service.create(organizationId,request));}
}
