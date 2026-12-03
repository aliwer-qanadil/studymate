package com.studymate.studymate.controller;

import com.studymate.studymate.config.SendCodeRateLimiter;
import com.studymate.studymate.dto.auth.SendCodeRequest;
import com.studymate.studymate.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

// Which address counts towards the login-code limit, and who may ask for codes
class SendCodeAddressTests {

    private final AuthService authService = mock(AuthService.class);
    private final SendCodeRateLimiter limiter = mock(SendCodeRateLimiter.class);
    private final SendCodeRequest body = new SendCodeRequest("250118021");

    @Test
    void withoutASecretItUsesTheConnectionAddress() {
        new AuthController(authService, limiter, "").sendCode(body, request(null, "198.51.100.1"));
        verify(limiter).check("10.0.0.9", "250118021");
    }

    @Test
    void withTheSecretItUsesTheAddressFromTheWebsite() {
        new AuthController(authService, limiter, "s3cret").sendCode(body, request("s3cret", "198.51.100.1"));
        verify(limiter).check("198.51.100.1", "250118021");
    }

    @Test
    void refusesCallsThatSkipTheWebsite() {
        AuthController controller = new AuthController(authService, limiter, "s3cret");
        assertThrows(ResponseStatusException.class, () -> controller.sendCode(body, request(null, "198.51.100.1")));
        assertThrows(ResponseStatusException.class, () -> controller.sendCode(body, request("guess", "198.51.100.1")));
        verifyNoInteractions(authService, limiter);
    }

    private MockHttpServletRequest request(String secret, String visitor) {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("10.0.0.9");
        request.addHeader("X-Visitor-IP", visitor);
        if (secret != null) request.addHeader("X-Proxy-Secret", secret);
        return request;
    }
}
