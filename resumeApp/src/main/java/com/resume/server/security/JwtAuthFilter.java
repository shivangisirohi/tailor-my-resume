package com.resume.server.security;

import com.resume.server.Service.JwtService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.net.http.HttpHeaders;
import java.util.List;

/** this class is responsible for handling the logic of coming token
 * with the client request in the header and check if its valid or not
 */
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
      String header= request.getHeader("authorization");
      if(header!= null && header.startsWith("Bearer ")){
          String token = header.substring(7);
          try {
              Integer userId = jwtService.validateAndGetUserId(token);
              var auth = new UsernamePasswordAuthenticationToken(userId, null, List.of());
              SecurityContextHolder.getContext().setAuthentication(auth);
          } catch (JwtException | IllegalArgumentException e) {
            // invalid or expired token: leave the request unauthenticated
        }
    }filterChain.doFilter(request, response);   // always pass the request on
}
 }
