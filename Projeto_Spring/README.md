# 📦 Sistema de Controle de Estoque - Spring Boot

> Sistema web completo para gerenciamento de estoque com autenticação JWT, desenvolvido com Spring Boot e JavaScript puro.

![Status](https://img.shields.io/badge/Status-Completo-brightgreen)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-green)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 🎯 Sobre o Projeto

Sistema de controle de estoque desenvolvido para gerenciar:
- 📦 **Produtos** - cadastro, edição, exclusão e busca
- 🏷️ **Categorias** - organização de produtos
- 📝 **Movimentações** - histórico completo de entrada/saída
- 👤 **Usuários** - autenticação e cadastro seguro

## ✨ Funcionalidades

### ✅ Autenticação e Segurança
- Login com JWT (2 horas de validade)
- Cadastro de usuários com senha criptografada (BCrypt)
- Validação de acesso em cada requisição

### ✅ Gerenciamento de Produtos
- Criar, listar, buscar, editar e deletar produtos
- Associação com categorias
- Rastreamento do usuário responsável
- Busca em tempo real

### ✅ Categorias
- Criar e gerenciar categorias
- Produtos organizados por categoria
- Exclusão segura

### ✅ Movimentações
- Registro automático de ENTRADA ao criar produto
- Registro automático de SAÍDA ao editar produto
- Registro manual de movimentações
- Histórico completo com data/hora

### ✅ Interface
- Dashboard com estatísticas
- Design responsivo (desktop/mobile)
- Menu lateral intuitivo
- Modais para operações
- Tabelas com filtros

---

## 🚀 Início Rápido

### Pré-requisitos

```bash
# Java 21
java -version

# MySQL
mysql --version

# Maven
mvn --version
```

### Instalação

#### 1. Criar banco de dados

```sql
CREATE DATABASE produto_spring;
```

#### 2. Clonar o projeto

```bash
cd AvaliacaoSpring
```

#### 3. Configurar banco (opcional)

Se sua senha MySQL for diferente, edite `src/main/resources/application.properties`:

```properties
spring.datasource.password=sua_senha
```

#### 4. Executar backend

```bash
mvn clean install
mvn spring-boot:run
```

#### 5. Acessar no navegador

```
http://localhost:8080
```

---

## 📋 Guia de Uso

### 1️⃣ Cadastro

```
1. Clique em "Cadastre-se aqui"
2. Preencha login e senha
3. Confirme a senha
4. Clique em "Cadastrar"
```

### 2️⃣ Login

```
1. Preencha login e senha
2. Clique em "Entrar"
3. Você será direcionado ao Dashboard
```

### 3️⃣ Adicionar Produto

```
1. Clique em "📦 Produtos"
2. Clique em "➕ Adicionar Produto"
3. Preencha os dados:
   - Nome
   - Categoria (selecione uma)
   - Quantidade
   - Preço
4. Clique em "Salvar"
```

### 4️⃣ Buscar Produto

```
1. Na seção Produtos, use o campo de busca
2. Digite o nome do produto
3. A tabela será filtrada em tempo real
```

---

## 📁 Estrutura do Projeto

```
AvaliacaoSpring/
├── src/
│   ├── main/
│   │   ├── java/br/com/example/api/
│   │   │   ├── ApiApplication.java          # Classe principal
│   │   │   ├── config/                      # Configurações
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   ├── SecurityFilter.java
│   │   │   │   └── GlobalExceptionHandler.java
│   │   │   ├── controller/                  # REST Controllers
│   │   │   │   ├── AutenticacaoController.java
│   │   │   │   ├── UsuarioController.java
│   │   │   │   ├── ProdutoController.java
│   │   │   │   ├── CategoriaController.java
│   │   │   │   └── MovimentacaoController.java
│   │   │   ├── modelo/                      # Entidades
│   │   │   │   ├── Usuario.java
│   │   │   │   ├── Produto.java
│   │   │   │   ├── Categoria.java
│   │   │   │   ├── Movimentacao.java
│   │   │   │   └── TipoMovimentacao.java
│   │   │   ├── repositorio/                 # Data Access
│   │   │   │   ├── UsuarioRepository.java
│   │   │   │   ├── ProdutoRepository.java
│   │   │   │   ├── CategoriaRepository.java
│   │   │   │   └── MovimentacaoRepository.java
│   │   │   └── service/
│   │   │       └── TokenService.java
│   │   └── resources/
│   │       ├── application.properties       # Configuração do banco
│   │       └── static/
│   │           ├── index.html               # Frontend
│   │           ├── css/style.css
│   │           └── js/
│   │               ├── api.js
│   │               └── app.js
│   └── test/                                # Testes
├── pom.xml                                  # Dependências Maven
├── ANALISE_PROJETO.md                       # Análise geral
├── INSTRUCOES_USO.md                        # Manual completo
├── RESUMO_MUDANCAS.md                       # O que foi feito
├── MODELO_DADOS.md                          # Banco de dados
└── README.md                                # Este arquivo
```

---

## 🔌 API Endpoints

### Autenticação

```http
POST /api/auth/login
Content-Type: application/json

{
  "login": "usuario",
  "senha": "senha"
}
```

**Response:** `{ "token": "jwt_token" }`

### Usuários

```http
POST /api/usuarios
Content-Type: application/json

{
  "login": "novo_usuario",
  "senha": "senha"
}
```

### Categorias

```http
GET    /api/categorias              # Listar todas
POST   /api/categorias              # Criar
GET    /api/categorias/{id}         # Buscar por ID
PUT    /api/categorias/{id}         # Atualizar
DELETE /api/categorias/{id}         # Deletar
```

### Produtos

```http
GET    /api/produtos                # Listar todas
GET    /api/produtos/buscar?nome=x  # Buscar por nome
POST   /api/produtos                # Criar
PUT    /api/produtos/{id}           # Atualizar
DELETE /api/produtos/{id}           # Deletar
```

### Movimentações

```http
GET    /api/movimentacoes                    # Listar todas
GET    /api/movimentacoes/produto/{id}       # Por produto
GET    /api/movimentacoes/usuario/{id}       # Por usuário
POST   /api/movimentacoes                    # Criar
```

---

## 🛠️ Tecnologias

### Backend
- **Java 21** - Linguagem principal
- **Spring Boot 4.1.0** - Framework
- **Spring Security** - Autenticação
- **Spring Data JPA** - Persistência
- **JWT (Java-JWT 4.4.0)** - Tokens
- **MySQL 8.0+** - Banco de dados
- **Maven 3.9+** - Build tool

### Frontend
- **HTML5** - Estrutura
- **CSS3** - Estilização
- **JavaScript ES6+** - Lógica
- **Fetch API** - Requisições HTTP
- **LocalStorage** - Persistência cliente

---

## 📊 Banco de Dados

### Entidades

```
USUARIOS
  ├─ id (PK)
  ├─ login (UNIQUE)
  └─ senha (BCrypt)

CATEGORIAS
  ├─ id (PK)
  └─ nome (UNIQUE)

PRODUTOS
  ├─ id (PK)
  ├─ nome
  ├─ quantidade
  ├─ preco
  ├─ usuario_responsavel_id (FK → USUARIOS)
  └─ id_categoria (FK → CATEGORIAS)

MOVIMENTACOES
  ├─ id (PK)
  ├─ tipo (ENTRADA/SAIDA)
  ├─ quantidade
  ├─ data
  ├─ id_produto (FK → PRODUTOS)
  └─ id_usuario (FK → USUARIOS)
```

---

## 🔐 Segurança

✅ **Autenticação JWT**
- Token gerado no login
- Válido por 2 horas
- Incluído em Authorization header

✅ **Criptografia de Senha**
- BCrypt para hash seguro
- Não é armazenado em texto plano

✅ **CORS Configurado**
- Permite requisições do frontend
- Restrições por origem

✅ **Validação de Dados**
- Validações no backend
- Erro global handling

---

## 🧪 Testes

### Via cURL

#### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"teste","senha":"123456"}'
```

#### Criar Produto
```bash
curl -X POST http://localhost:8080/api/produtos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{
    "nome":"Notebook",
    "categoria":{"id":1},
    "quantidade":5,
    "preco":2500.00
  }'
```

---

## ⚙️ Configuração Avançada

### Alterar porta (padrão: 8080)

Em `application.properties`:
```properties
server.port=8081
```

### Alterar JWT expiration

Em `TokenService.java`:
```java
.withExpiresAt(gerarDataExpiracao())  // Mude para .plusHours(4)
```

### Alterar conexão banco

Em `application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/produto_spring
spring.datasource.username=root
spring.datasource.password=sua_senha
```

---

## 📈 Escalabilidade

Melhorias futuras sugeridas:

- [ ] Paginação de resultados
- [ ] Filtros avançados
- [ ] Relatórios em PDF
- [ ] Gráficos e análises
- [ ] Notificações em tempo real
- [ ] Múltiplos níveis de permissão
- [ ] Mobile app nativo
- [ ] Integração ERP

---

## 🐛 Troubleshooting

### Erro: "Connection refused"
```bash
# Verifique MySQL
sudo service mysql status

# Inicie MySQL
sudo service mysql start
```

### Erro: "401 Unauthorized"
- Token expirou (2 horas)
- Token inválido ou não enviado
- **Solução:** Faça login novamente

### Erro: "404 Not Found"
- Recurso não existe
- Verifique o ID
- Verifique a rota

### CORS erro
- Verifique se SecurityConfig está carregado
- Verifique origem da requisição
- Limpe cache do navegador (Ctrl+Shift+Delete)

---

## 📚 Documentação Completa

- **ANALISE_PROJETO.md** - Análise geral do projeto
- **INSTRUCOES_USO.md** - Manual de uso completo
- **RESUMO_MUDANCAS.md** - Explicação das mudanças
- **MODELO_DADOS.md** - Banco de dados detalhado
- **CHECKLIST_PROJETO.md** - Checklist de requisitos

---

## 📄 Licença

MIT License - Sinta-se livre para usar e modificar.

---

## 👨‍💻 Autor

Desenvolvido como projeto de avaliação Spring Boot.

---

## 📞 Suporte

Dúvidas? Consulte a documentação incluída no projeto.

---

<div align="center">

**⭐ Se gostou, deixe uma estrela! ⭐**

[Voltar ao topo](#-sistema-de-controle-de-estoque---spring-boot)

</div>
