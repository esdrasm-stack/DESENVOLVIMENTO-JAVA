package br.com.example.api.controller;

import java.util.Optional;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.example.api.modelo.Usuario;
import br.com.example.api.repositorio.UsuarioRepository;
import br.com.example.api.service.TokenService;

@RestController
@RequestMapping("/api/auth")
public class AutenticacaoController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private TokenService tokenService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Usuario dadosLogin) {
        // 1. Busca o usuário pelo login informado no body
        Optional<Usuario> usuarioOpt = usuarioRepository.findByLogin(dadosLogin.getLogin());
        
        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.status(401).body("Usuário ou senha inválidos.");
        }

        Usuario usuario = usuarioOpt.get();

        // 2. Verifica se a senha digitada bate com o hash criptografado do banco
        if (!passwordEncoder.matches(dadosLogin.getSenha(), usuario.getSenha())) {
            return ResponseEntity.status(401).body("Usuário ou senha inválidos.");
        }

        // 3. Gera o token JWT estruturado
        String token = tokenService.gerarToken(usuario);
        
        // Padrão técnico: Retorna um mapa chave-valor para gerar o JSON estruturado sem precisar de DTO externo
        Map<String, String> resposta = new HashMap<>();
        resposta.put("token", token);
        
        return ResponseEntity.ok(resposta);
    }
}