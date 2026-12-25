package br.com.example.api.service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

import org.springframework.stereotype.Service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTCreationException;
import com.auth0.jwt.exceptions.JWTVerificationException;

import br.com.example.api.modelo.Usuario;

@Service
public class TokenService {

    // Chave secreta usada para assinar o token (mantenha em segredo!)
    private final String secret = "minha-chave-secreta-super-segura";

    public String gerarToken(Usuario usuario) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(secret);
            return JWT.create()
                    .withIssuer("api-estoque") // Quem emitiu o token
                    .withSubject(usuario.getLogin()) // Dono do token (guardamos o login aqui)
                    .withExpiresAt(gerarDataExpiracao()) // Tempo de validade
                    .sign(algorithm);
        } catch (JWTCreationException exception) {
            throw new RuntimeException("Erro ao gerar token JWT", exception);
        }
    }

    public String validarToken(String token) {
        try {
            Algorithm algorithm = Algorithm.HMAC256(secret);
            return JWT.require(algorithm)
                    .withIssuer("api-estoque")
                    .build()
                    .verify(token)
                    .getSubject(); // Retorna o login do usuário se o token for válido
        } catch (JWTVerificationException exception) {
            return ""; // Token inválido ou expirado
        }
    }

    private Instant gerarDataExpiracao() {
        // Define que o token expira em 2 horas (fuso horário do Brasil -03:00)
        return LocalDateTime.now().plusHours(2).toInstant(ZoneOffset.of("-03:00"));
    }
}