package com.nexus.nexus.user.controller;

import com.nexus.nexus.user.dto.LoginRequest;
import com.nexus.nexus.user.dto.LoginResponse;
import com.nexus.nexus.user.service.UserService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        return userService.login(request);
    }
}