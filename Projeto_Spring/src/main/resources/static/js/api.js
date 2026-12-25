// ===== CONFIGURAÇÃO BASE =====
const API_BASE_URL = 'http://localhost:8080/api';
let token = localStorage.getItem('token') || null;

// ===== FUNÇÃO DE REQUISIÇÃO NATIVA =====

async function fazer_requisicao(endpoint, metodo = 'GET', dados = null) {
    const opcoes = {
        method: metodo,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (token) {
        opcoes.headers['Authorization'] = `Bearer ${token}`;
    }

    if (dados) {
        opcoes.body = JSON.stringify(dados);
    }

    try {
        // CORREÇÃO 1: Garante que sempre haverá exatamente uma barra "/" entre a base e o endpoint
        const urlBaseLimpa = API_BASE_URL.replace(/\/$/, '');
        const endpointLimpo = endpoint.replace(/^\//, '');
        const urlFinal = `${urlBaseLimpa}/${endpointLimpo}`;

        const resposta = await fetch(urlFinal, opcoes);
        
        if (resposta.status === 401) {
            console.warn('Sessão expirada ou inválida.');
            efetuarLogout();
            return null;
        }

        const contentType = resposta.headers.get("content-type");

        // CORREÇÃO 2: Se a resposta do Java for TEXTO PURO (como o retorno do cadastro), lê como texto
        if (contentType && contentType.includes("text/plain")) {
            const texto = await resposta.text();
            if (!resposta.ok) {
                throw new Error(texto || 'Erro na requisição');
            }
            return texto; // Retorna a string pura "Usuário cadastrado com sucesso!"
        }

        // Trata respostas vazias ou sem JSON de forma genérica se deu OK
        if (resposta.ok && (!contentType || !contentType.includes("application/json"))) {
            return true; 
        }

        // Se deu erro e não for texto puro, tenta ler o corpo do erro
        if (!resposta.ok) {
            const txtErro = await resposta.text();
            throw new Error(txtErro || 'Erro na requisição');
        }

        // Se for JSON (como as tabelas e o token de login), lê como JSON
        return await resposta.json();
    } catch (erro) {
        console.error('Erro na requisição:', erro);
        
        // CORREÇÃO: Se a função mostrarMensagem existir no app.js, a API vai disparar o Toast de erro na hora!
        if (typeof mostrarMensagem === 'function') {
            mostrarMensagem(erro.message || 'Erro de conexão com o servidor.', 'error');
        }
        
        throw erro;
    }
}

// === FUNÇÕES DE AUTENTICAÇÃO ===
async function realizarLogin(login, senha) {
    try {
        const resposta = await fazer_requisicao('/auth/login', 'POST', { 
            login: login, 
            senha: senha 
        });
        
        // CORREÇÃO: Como o Java devolve o objeto direto (ex: { token: "ey..." })
        if (resposta && resposta.token) {
            guardarToken(resposta.token);
            return true;
        }
        return false;
    } catch (erro) {
        console.error("Erro no fluxo de login:", erro);
        return false;
    }
}

async function realizarCadastroUsuario(login, senha) {
    return await fazer_requisicao('/usuarios', 'POST', { login, senha });
}

// ===== PRODUTOS =====
async function obterProdutos() {
    return await fazer_requisicao('/produtos', 'GET') || [];
}

async function criarProduto(produto) {
    return await fazer_requisicao('/produtos', 'POST', produto);
}

async function atualizarProduto(id, produto) {
    return await fazer_requisicao(`/produtos/${id}`, 'PUT', produto);
}

async function deletarProduto(id) {
    return await fazer_requisicao(`/produtos/${id}`, 'DELETE');
}

// ===== CATEGORIAS =====
async function obterCategorias() {
    return await fazer_requisicao('/categorias', 'GET') || [];
}

async function criarCategoria(categoria) {
    return await fazer_requisicao('/categorias', 'POST', categoria);
}

async function atualizarCategoria(id, categoria) {
    return await fazer_requisicao(`/categorias/${id}`, 'PUT', categoria);
}

async function deletarCategoria(id) {
    return await fazer_requisicao(`/categorias/${id}`, 'DELETE');
}

// ===== MOVIMENTAÇÕES =====
async function obterMovimentacoes() {
    return await fazer_requisicao('/movimentacoes', 'GET') || [];
}

async function criarMovimentacao(movimentacao) {
    return await fazer_requisicao('/movimentacoes', 'POST', movimentacao);
}

// ===== AUXILIARES DE SESSÃO =====
function guardarToken(novoToken) {
    token = novoToken;
    localStorage.setItem('token', novoToken);
}

function efetuarLogout() {
    token = null;
    localStorage.removeItem('token');
    if (typeof mostrarPaginaLogin === 'function') {
        mostrarPaginaLogin();
    }
}

function mostrarMensagem(texto, tipo) {
    // Alerta nativo do navegador temporário para destravar seu fluxo
    alert(`[${tipo.toUpperCase()}] ${texto}`);
}