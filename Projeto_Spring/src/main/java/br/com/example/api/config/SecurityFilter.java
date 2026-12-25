package br.com.example.api.config;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import br.com.example.api.modelo.Usuario;
import br.com.example.api.repositorio.UsuarioRepository;
import br.com.example.api.service.TokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class SecurityFilter extends OncePerRequestFilter {

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        // 1. Extrai o token string do cabeçalho da requisição HTTP
        String token = recuperarToken(request);
        
        if (token != null) {
            // 2. Valida o token e decodifica o login do usuário
            String login = tokenService.validarToken(token);
            
            if (!login.isEmpty()) {
                Optional<Usuario> usuarioOpt = usuarioRepository.findByLogin(login);

                if (usuarioOpt.isPresent()) {
                    Usuario usuario = usuarioOpt.get();
                    
                    // 3. Define a autoridade/perfil do usuário autenticado no sistema (padrão ROLE_USER)
                    SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_USER");
                    
                    // 4. Cria o objeto de autenticação que o Spring Security exige
                    UsernamePasswordAuthenticationToken authentication = 
                            new UsernamePasswordAuthenticationToken(usuario, null, List.of(authority));
                    
                    // 5. Injeta a sessão stateless no Contexto de Segurança da requisição atual
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        }

        // 6. Continua o fluxo normal dos filtros do Spring (vai para o Controller)
        filterChain.doFilter(request, response);
    }

    private String recuperarToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        return authHeader.replace("Bearer ", "");
    }
}