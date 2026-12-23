package com.company.bni.auth;

import com.company.bni.audit.LoginAudit;
import com.company.bni.audit.LoginAuditRepository;
import com.company.bni.auth.dto.AuthResponse;
import com.company.bni.auth.dto.LoginRequest;
import com.company.bni.auth.dto.RefreshTokenRequest;
import com.company.bni.auth.dto.UserProfileResponse;
import com.company.bni.common.exception.BusinessException;
import com.company.bni.security.JwtProperties;
import com.company.bni.security.JwtService;
import com.company.bni.user.User;
import com.company.bni.user.UserRepository;
import com.company.bni.user.UserStatus;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final LoginAuditRepository loginAuditRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JwtProperties jwtProperties;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       LoginAuditRepository loginAuditRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       JwtProperties jwtProperties) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.loginAuditRepository = loginAuditRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.jwtProperties = jwtProperties;
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress, String userAgent) {
        String identifier = request.identifier().trim();
        User user = userRepository.findByEmailOrMobile(identifier).orElse(null);

        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            loginAuditRepository.save(new LoginAudit(
                    user != null ? user.getId() : null,
                    identifier,
                    "LOGIN_FAILED",
                    ipAddress,
                    userAgent
            ));
            throw new BusinessException("Invalid credentials", HttpStatus.UNAUTHORIZED);
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            loginAuditRepository.save(new LoginAudit(
                    user.getId(),
                    identifier,
                    "LOGIN_BLOCKED_" + user.getStatus().name(),
                    ipAddress,
                    userAgent
            ));
            throw new BusinessException("Account is " + user.getStatus().name().toLowerCase(), HttpStatus.FORBIDDEN);
        }

        loginAuditRepository.save(new LoginAudit(user.getId(), identifier, "LOGIN_SUCCESS", ipAddress, userAgent));
        return issueTokens(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String tokenHash = jwtService.hashToken(request.refreshToken());
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BusinessException("Invalid refresh token", HttpStatus.UNAUTHORIZED));

        if (existing.isRevoked() || existing.isExpired()) {
            // Token reuse or expired token: revoke all active tokens for this user as a precaution
            if (existing.isRevoked()) {
                refreshTokenRepository.revokeAllActiveByUserId(existing.getUser().getId(), Instant.now());
            }
            throw new BusinessException("Refresh token expired or revoked", HttpStatus.UNAUTHORIZED);
        }

        User user = existing.getUser();
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BusinessException("Account is not active", HttpStatus.FORBIDDEN);
        }

        existing.setRevokedAt(Instant.now());
        refreshTokenRepository.save(existing);

        return issueTokens(user);
    }

    @Transactional
    public void logout(RefreshTokenRequest request) {
        String tokenHash = jwtService.hashToken(request.refreshToken());
        refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
            if (!token.isRevoked()) {
                token.setRevokedAt(Instant.now());
                refreshTokenRepository.save(token);
            }
        });
    }

    private AuthResponse issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefresh = jwtService.generateRawRefreshToken();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(jwtService.hashToken(rawRefresh));
        refreshToken.setExpiresAt(Instant.now().plusMillis(jwtProperties.getRefreshTokenExpirationMs()));
        refreshTokenRepository.save(refreshToken);

        return new AuthResponse(
                accessToken,
                rawRefresh,
                jwtProperties.getAccessTokenExpirationMs(),
                UserProfileResponse.from(user)
        );
    }
}
