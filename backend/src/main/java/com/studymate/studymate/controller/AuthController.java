package com.studymate.studymate.controller;

import com.studymate.studymate.config.AuthInterceptor;
import com.studymate.studymate.config.SendCodeRateLimiter;
import com.studymate.studymate.dto.auth.LoginResponse;
import com.studymate.studymate.dto.auth.SendCodeRequest;
import com.studymate.studymate.dto.auth.VerifyCodeRequest;
import com.studymate.studymate.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SendCodeRateLimiter rateLimiter;
    private final String proxySecret;

    public AuthController(
            AuthService authService,
            SendCodeRateLimiter rateLimiter,
            @Value("${studymate.proxy-secret}") String proxySecret) {

        this.authService = authService;
        this.rateLimiter = rateLimiter;
        this.proxySecret = proxySecret;
    }

    // Emails a one-time code to the student's SDU address.
    @PostMapping("/send-code")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void sendCode(@Valid @RequestBody SendCodeRequest request, HttpServletRequest httpRequest) {
        rateLimiter.check(visitorAddress(httpRequest), request.studentId());
        authService.sendCode(request);
    }

    // Logs in with that code and returns the session token
    @PostMapping("/verify-code")
    public LoginResponse verifyCode(@Valid @RequestBody VerifyCodeRequest request) {
        return authService.verifyCode(request);
    }

    // Ends the session of the token in the Authorization header (if any)
    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        String token = AuthInterceptor.tokenFrom(request);
        if (token != null) {
            authService.logout(token);
        }
    }

    // getRemoteAddr() comes from X-Forwarded-For, which a visitor can fake to get around the limit.
    // With a secret set, only our website may ask for codes, and it tells us the real address.
    private String visitorAddress(HttpServletRequest request) {
        if (proxySecret.isBlank()) {
            return request.getRemoteAddr();
        }

        String secret = request.getHeader("X-Proxy-Secret");
        String address = request.getHeader("X-Visitor-IP");
        if (secret == null || address == null || !MessageDigest.isEqual(
                secret.getBytes(StandardCharsets.UTF_8), proxySecret.getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Please sign in through the Study Mate website.");
        }
        return address;
    }
}
