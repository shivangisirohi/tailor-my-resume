package com.resume.server.Service;

import com.resume.server.entity.Users;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import java.util.Base64;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static String secret(char fill) {
        return Base64.getEncoder().encodeToString(String.valueOf(fill).repeat(64).getBytes());
    }

    private static Users user(int id) {
        Users user = new Users();
        user.setId(id);
        user.setEmail("user" + id + "@example.com");
        return user;
    }

    @Test
    void tokenRoundTripsUserId() {
        JwtService jwt = new JwtService(secret('a'), 15);
        String token = jwt.generateAccessToken(user(42));

        assertTrue(jwt.isValid(token));
        assertEquals(42, jwt.validateAndGetUserId(token));
    }

    @Test
    void rejectsTokenSignedWithAnotherKey() {
        String token = new JwtService(secret('a'), 15).generateAccessToken(user(1));
        JwtService other = new JwtService(secret('b'), 15);

        assertFalse(other.isValid(token));
        assertThrows(JwtException.class, () -> other.validateAndGetUserId(token));
    }

    @Test
    void rejectsExpiredToken() {
        JwtService jwt = new JwtService(secret('a'), -1);
        String token = jwt.generateAccessToken(user(1));

        assertFalse(jwt.isValid(token));
        assertThrows(ExpiredJwtException.class, () -> jwt.validateAndGetUserId(token));
    }

    @Test
    void rejectsGarbage() {
        assertFalse(new JwtService(secret('a'), 15).isValid("not-a-token"));
    }
}
