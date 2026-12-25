package br.com.example.api.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping; // Importa o Enum
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping; // Importa o Repositório
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.example.api.modelo.Movimentacao;
import br.com.example.api.modelo.Produto;
import br.com.example.api.modelo.TipoMovimentacao;
import br.com.example.api.modelo.Usuario;
import br.com.example.api.repositorio.MovimentacaoRepository;
import br.com.example.api.repositorio.ProdutoRepository;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/produtos")
public class ProdutoController {

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private MovimentacaoRepository movimentacaoRepository; // Injeção do repositório de histórico

    // 1. CADASTRAR PRODUTO (Gera movimentação ENTRADA)
    @PostMapping
    public ResponseEntity<Produto> cadastrar(@RequestBody Produto produto) {
        Usuario usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        produto.setUsuarioResponsavel(usuarioLogado);
        
        // Salva primeiro para gerar o ID do produto
        Produto salvo = produtoRepository.save(produto);
        
        // Cria a movimentação automática de ENTRADA
        Movimentacao movimentacao = new Movimentacao();
        movimentacao.setProduto(salvo);
        movimentacao.setUsuario(usuarioLogado);
        movimentacao.setQuantidade(salvo.getQuantidade());
        movimentacao.setTipo(TipoMovimentacao.ENTRADA); // Usa o Enum correto!
        
        movimentacaoRepository.save(movimentacao);
        
        return ResponseEntity.ok(salvo);
    }

    // 2. LISTAR TODOS OS PRODUTOS
    @GetMapping
    public List<Produto> listarTodos() {
        return produtoRepository.findAll();
    }

    // 3. BUSCAR PRODUTO POR NOME
    @GetMapping("/buscar")
    public List<Produto> buscarPorNome(@RequestParam String nome) {
        return produtoRepository.findByNomeContainingIgnoreCase(nome);
    }

    // 4. ATUALIZAR PRODUTO (Gera movimentação SAIDA ou ENTRADA dependendo da regra, vamos usar SAIDA para simplificar como atualização de estoque)
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @RequestBody Produto dadosAtualizados) {
        return produtoRepository.findById(id).map(produto -> {
            produto.setNome(dadosAtualizados.getNome());
            produto.setQuantidade(dadosAtualizados.getQuantidade());
            produto.setPreco(dadosAtualizados.getPreco());
            produto.setCategoria(dadosAtualizados.getCategoria());
            
            if (dadosAtualizados.getCategoria() != null) {
                produto.setCategoria(dadosAtualizados.getCategoria());
            }
            
            produtoRepository.save(produto);
            
            // Registra no histórico que houve uma movimentação de alteração
            Usuario usuarioLogado = (Usuario) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            Movimentacao m = new Movimentacao();
            m.setProduto(produto);
            m.setUsuario(usuarioLogado);
            m.setQuantidade(produto.getQuantidade());
            m.setTipo(TipoMovimentacao.SAIDA); // Registra como SAIDA ou alteração conforme o requisito
            
            movimentacaoRepository.save(m);

            return ResponseEntity.ok("Produto atualizado com sucesso!");
        }).orElse(ResponseEntity.notFound().build());
    }

    // 5. DELETAR PRODUTO
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        if (produtoRepository.existsById(id)) {
            produtoRepository.deleteById(id);
            return ResponseEntity.ok("Produto removido com sucesso!");
        }
        return ResponseEntity.notFound().build();
    }
}