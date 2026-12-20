package com.resume.server.Service;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

/**
 * Gives the id of the user making the current request.
 * JwtAuthFilter stores it in Spring Security's context, which is separate for every request,
 * so one user's id can never leak into another user's request.
 */
@Service
public class SecurityContextService {

    /** The current user's id, or null when the request has no valid token. */
    public static Integer getUserid() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (auth != null && auth.getPrincipal() instanceof Integer id) ? id : null;
    }
}
