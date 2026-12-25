package br.com.example.api.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.example.api.modelo.Movimentacao;
import br.com.example.api.modelo.Usuario;
import br.com.example.api.repositorio.MovimentacaoRepository;

@RestController
@RequestMapping("/api/movimentacoes")
public class MovimentacaoController {

    @Autowired
    private MovimentacaoRepository movimentacaoRepository;

    @GetMapping
    public List<Movimentacao> listarTodas() {
        return movimentacaoRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Movimentacao> criarMovimentacao(@RequestBody Movimentacao movimentacao) {
        // Pega o usuário do Contexto injetado pelo nosso filtro
        Usuario usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        movimentacao.setUsuario(usuarioLogado);
        
        Movimentacao salva = movimentacaoRepository.save(movimentacao);
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }
}