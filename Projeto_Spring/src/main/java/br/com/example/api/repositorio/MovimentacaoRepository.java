package br.com.example.api.repositorio;

import br.com.example.api.modelo.Movimentacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MovimentacaoRepository extends JpaRepository<Movimentacao, Long> {
    // Herdando o JpaRepository, o Spring gera toda a lógica de persistência automaticamente
}