package com.resume.server.Service;

import com.resume.server.entity.Users;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

/**
 * Creates and validates the short-lived JWT access token.
 * The refresh token is not a JWT: it is a random value kept in the database.
 */
@Service
@Getter
public class JwtService {

    private final SecretKey key;
    private final Duration accessTokenTtl;

    public JwtService(@Value("${jwt.secret}") String base64Secret,
                      @Value("${jwt.access-token-minutes:43200}") long accessTokenMinutes) {
        // Fails at startup if the secret is shorter than 32 bytes.
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));
        this.accessTokenTtl = Duration.ofMinutes(accessTokenMinutes);
    }

    /** Builds a signed access token whose subject is the user's id. */
    public String generateAccessToken(Users user) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim("email", user.getEmail())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(accessTokenTtl)))
                .signWith(key)
                .compact();
    }

    /**
     * Returns the user id inside the token.
     *
     * @throws JwtException if the token is malformed, expired, or signed with another key
     */
    public Integer validateAndGetUserId(String token) {

        return Integer.valueOf(parse(token).getSubject());
    }

    /** True when the token is well formed, correctly signed and not expired. */
    public boolean isValid(String token) {
        try {
            parse(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    private Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
