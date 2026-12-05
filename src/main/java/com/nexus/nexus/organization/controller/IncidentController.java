package com.nexus.nexus.organization.controller;
import com.nexus.nexus.organization.dto.*;
import com.nexus.nexus.organization.service.IncidentService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/organizations/{organizationId}/incidents")
public class IncidentController {
 private final IncidentService service; public IncidentController(IncidentService s){service=s;}
 @GetMapping public List<IncidentResponse> list(@PathVariable Long organizationId){return service.list(organizationId);}
 @PostMapping public ResponseEntity<IncidentResponse> create(@PathVariable Long organizationId,@Valid @RequestBody CreateIncidentRequest request){return ResponseEntity.status(HttpStatus.CREATED).body(service.create(organizationId,request));}
}
