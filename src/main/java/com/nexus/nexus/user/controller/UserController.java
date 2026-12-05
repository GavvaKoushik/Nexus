package com.nexus.nexus.user.controller;

import com.nexus.nexus.user.dto.LoginRequest;
import com.nexus.nexus.user.dto.LoginResponse;
import jakarta.validation.Valid;
import com.nexus.nexus.user.dto.CreateUserRequest;
import com.nexus.nexus.user.dto.UserResponse;
import com.nexus.nexus.user.entity.User;
import com.nexus.nexus.user.service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }
    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }
    @PostMapping
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request) {
        return userService.createUser(request);
    }
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return userService.login(request);
    }

    @GetMapping("/admin/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> getAllUsersForAdmin() {
        return userService.getAllUsers();
    }

}