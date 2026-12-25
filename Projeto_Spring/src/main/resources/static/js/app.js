// ===== VARIÁVEIS GLOBAIS =====
let usuarioAtual = null;
let produtoEmEdicao = null;
let categoriaEmEdicao = null;
let dadosProdutosOriginais = [];
let dadosCategoriasOriginais = [];

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function () {
    console.log('Aplicação carregada!');

    if (token) {
        mostrarDashboard();
        carregarDados();
    } else {
        mostrarPaginaLogin();
    }
});

// ===== NAVEGAÇÃO ENTRE PÁGINAS =====
function mostrarPaginaLogin(e) {
    if (e) e.preventDefault();
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('cadastroPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.remove('active');
}

function mostrarPaginaCadastro(e) {
    if (e) e.preventDefault();
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('cadastroPage').classList.add('active');
    document.getElementById('dashboardPage').classList.remove('active');
}

function mostrarDashboard() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('cadastroPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.add('active');
    mostrarSecao('dashboard');
}

function mostrarSecao(secaoId) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    const linkAtivo = Array.from(document.querySelectorAll('.nav-link')).find(link => 
        link.getAttribute('onclick') && link.getAttribute('onclick').includes(`'${secaoId}'`)
    );
    if (linkAtivo) linkAtivo.classList.add('active');

    document.querySelectorAll('.secao-conteudo').forEach(secao => {
        secao.classList.remove('active');
    });
    
    const secaoDestino = document.getElementById(`secao-${secaoId}`);
    if (secaoDestino) secaoDestino.classList.add('active');
}

// ===== CARREGAMENTO DE DADOS PRINCIPAL =====
async function carregarDados() {
    await Promise.all([
        carregarProdutos(),
        carregarCategorias(),
        carregarMovimentacoes(),
        atualizarDashboard()
    ]);
}

async function carregarProdutos() {
    try {
        const produtos = await obterProdutos();
        dadosProdutosOriginais = produtos; // Guarda para a busca
        renderizarTabelaProdutos(produtos);
        
        const selectMov = document.getElementById('movimentacaoProduto');
        if (selectMov) {
            selectMov.innerHTML = '<option value="">Selecione um produto...</option>';
            produtos.forEach(p => {
                selectMov.innerHTML += `<option value="${p.id}">${p.nome} (Qtd: ${p.quantidade})</option>`;
            });
        }
    } catch (erro) {
        mostrarMensagem('Erro ao carregar produtos', 'error');
    }
}

async function carregarCategorias() {
    try {
        const categorias = await obterCategorias();
        dadosCategoriasOriginais = categorias; // Guarda para a busca
        renderizarTabelaCategorias(categorias);
        
        const selectCat = document.getElementById('produtoCategoria');
        if (selectCat) {
            selectCat.innerHTML = '<option value="">Selecione uma categoria...</option>';
            categorias.forEach(c => {
                selectCat.innerHTML += `<option value="${c.id}">${c.nome}</option>`;
            });
        }
    } catch (erro) {
        mostrarMensagem('Erro ao carregar categorias', 'error');
    }
}

async function carregarMovimentacoes() {
    try {
        const movimentacoes = await obterMovimentacoes();
        renderizarTabelaMovimentacoes(movimentacoes);
    } catch (erro) {
        mostrarMensagem('Erro ao carregar histórico', 'error');
    }
}

function filtrarProdutos() {
    const termo = document.getElementById('buscaProduto').value.toLowerCase();
    const filtrados = dadosProdutosOriginais.filter(p => p.nome.toLowerCase().includes(termo));
    renderizarTabelaProdutos(filtrados);
}

function filtrarCategorias() {
    const termo = document.getElementById('buscaCategoria').value.toLowerCase();
    const filtrados = dadosCategoriasOriginais.filter(c => c.nome.toLowerCase().includes(termo));
    renderizarTabelaCategorias(filtrados);
}

async function atualizarDashboard() {
    try {
        const produtos = await obterProdutos();
        const categorias = await obterCategorias();
        
        let totalItensEstoque = 0;
        produtos.forEach(p => totalItensEstoque += p.quantidade);

        document.getElementById('dashTotalProdutos').textContent = produtos.length;
        document.getElementById('dashTotalItens').textContent = totalItensEstoque;
        document.getElementById('dashTotalCategorias').textContent = categorias.length;
    } catch (erro) {
        console.error('Erro ao atualizar dashboard:', erro);
    }
}

// ===== SUBMIT DE LOGIN E CADASTRO =====
async function efetuarLoginSubmit(e) {
    if (e) e.preventDefault(); 
    
    const loginInput = document.getElementById('loginInput').value;
    const senhaInput = document.getElementById('senhaInput').value;
    const errorMsgDiv = document.getElementById('loginErrorMsg');
    
    if (errorMsgDiv) {
        errorMsgDiv.style.display = 'none';
        errorMsgDiv.textContent = '';
    }

    try {
        const sucesso = await realizarLogin(loginInput, senhaInput);
        
        if (sucesso) {
            mostrarMensagem('Login efetuado com sucesso!', 'success');
            mostrarDashboard();
            await carregarDados();
        } else {
            throw new Error('Usuário ou senha incorretos.');
        }
    } catch (erro) {
        console.error('Erro no fluxo de login:', erro);
        if (errorMsgDiv) {
            errorMsgDiv.style.display = 'block';
            errorMsgDiv.textContent = erro.message || 'Erro ao efetuar login.';
        } else {
            mostrarMensagem(erro.message || 'Erro ao efetuar login', 'error');
        }
    }
}

async function efetuarCadastroSubmit(e) {
    if (e) e.preventDefault();
    
    const login = document.getElementById('cadastroLoginInput').value;
    const senha = document.getElementById('cadastroSenhaInput').value;
    
    try {
        await realizarCadastroUsuario(login, senha);
        mostrarMensagem('Conta criada com sucesso! Faça login.', 'success');
        mostrarPaginaLogin();
        document.getElementById('cadastroForm').reset();
    } catch (erro) {
        mostrarMensagem(erro.message || 'Erro ao cadastrar usuário', 'error');
    }
}

// ===== CONTROLE DOS MODAIS =====
function abrirModalProdutoNovo() {
    produtoEmEdicao = null;
    document.getElementById('modalProdutoTitulo').textContent = 'Novo Produto';
    document.getElementById('formProduto').reset();
    
    const campoQtd = document.getElementById('produtoQuantidade');
    if (campoQtd) {
        campoQtd.disabled = false;
        campoQtd.readOnly = false;
    }
    abrirModal('modalProduto');
}

async function abrirModalProdutoEditar(id) {
    try {
        const produtos = await obterProdutos();
        const encontrado = produtos.find(p => p.id === parseInt(id));
        
        if (encontrado) {
            produtoEmEdicao = encontrado.id; // Guarda apenas o número inteiro do ID
            
            document.getElementById('modalProdutoTitulo').textContent = 'Editar Produto';
            document.getElementById('produtoNome').value = encontrado.nome;
            document.getElementById('produtoCategoria').value = encontrado.categoria ? encontrado.categoria.id : '';
            document.getElementById('produtoPreco').value = encontrado.preco;
            
            const campoQtd = document.getElementById('produtoQuantidade');
            if (campoQtd) {
                campoQtd.value = encontrado.quantidade;
                campoQtd.disabled = false; 
                campoQtd.readOnly = false;
            }
            abrirModal('modalProduto');
        } else {
            mostrarMensagem('Produto não encontrado.', 'error');
        }
    } catch (erro) {
        mostrarMensagem('Erro ao carregar dados do produto', 'error');
    }
}

function abrirModalCategoriaNovo() {
    categoriaEmEdicao = null;
    document.getElementById('modalCategoriaTitulo').textContent = 'Nova Categoria';
    document.getElementById('formCategoria').reset();
    abrirModal('modalCategoria');
}

function abrirModalMovimentacaoNovo() {
    document.getElementById('formMovimentacao').reset();
    abrirModal('modalMovimentacao');
}

function abrirModal(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'block';
}

function fecharModal(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
}

// ===== SALVAR ENTIDADES =====
async function salvarProduto(e) {
    e.preventDefault();
    
    const nome = document.getElementById('produtoNome').value;
    const quantidade = parseInt(document.getElementById('produtoQuantidade').value);
    const preco = parseFloat(document.getElementById('produtoPreco').value);
    const categoriaId = document.getElementById('produtoCategoria').value;

    const produtoDados = {
        nome: nome,
        quantidade: quantidade,
        preco: preco,
        categoria: { id: parseInt(categoriaId) }
    };

    try {
        if (produtoEmEdicao) {
            await atualizarProduto(produtoEmEdicao, produtoDados);
            mostrarMensagem('Produto atualizado com sucesso!', 'success');
        } else {
            await criarProduto(produtoDados);
            mostrarMensagem('Produto cadastrado com sucesso!', 'success');
        }
        fecharModal('modalProduto');
        await carregarDados();
    } catch (erro) {
        mostrarMensagem(erro.message || 'Erro ao salvar produto', 'error');
    }
}

async function salvarCategoria(e) {
    e.preventDefault();
    const nome = document.getElementById('categoriaNome').value;

    try {
        await criarCategoria({ nome: nome });
        mostrarMensagem('Categoria guardada com sucesso!', 'success');
        fecharModal('modalCategoria');
        await carregarDados();
    } catch (erro) {
        mostrarMensagem(erro.message || 'Erro ao salvar categoria', 'error');
    }
}

async function salvarMovimentacao(e) {
    e.preventDefault();
    
    const produtoId = document.getElementById('movimentacaoProduto').value;
    const tipo = document.getElementById('movimentacaoTipo').value;
    const quantidade = parseInt(document.getElementById('movimentacaoQuantidade').value);

    const dadosMov = {
        tipo: tipo,
        quantidade: quantidade,
        produto: { id: parseInt(produtoId) }
    };

    try {
        await criarMovimentacao(dadosMov);
        mostrarMensagem('Movimentação registrada com sucesso!', 'success');
        fecharModal('modalMovimentacao');
        await carregarDados();
    } catch (erro) {
        mostrarMensagem(erro.message || 'Erro ao registrar movimentação', 'error');
    }
}

// ===== RENDERIZADORES DE TABELAS =====
function renderizarTabelaProdutos(lista) {
    const tbody = document.getElementById('produtosTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    lista.forEach(prod => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${prod.id}</td>
            <td>${prod.nome}</td>
            <td>${prod.categoria ? prod.categoria.nome : 'Sem categoria'}</td>
            <td>${prod.quantidade}</td>
            <td>R$ ${prod.preco.toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="abrirModalProdutoEditar(${prod.id})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="deletarProdutoConfirm(${prod.id})">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderizarTabelaCategorias(lista) {
    const tbody = document.getElementById('categoriasTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    // Organiza a lista pelo ID em ordem crescente (1, 2, 3...)
    lista.sort((a, b) => a.id - b.id);

    lista.forEach(cat => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${cat.id}</td>
            <td>${cat.nome}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deletarCategoriaConfirm(${cat.id})">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ===== HISTÓRICO DE MOVIMENTAÇÕES =====
function renderizarTabelaMovimentacoes(lista) {
    const tbody = document.getElementById('movimentacoesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    lista.forEach(mov => {
        const dataFormatada = mov.data ? new Date(mov.data).toLocaleString('pt-BR') : '---';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${mov.id}</td>
            <td>${mov.produto ? mov.produto.nome : 'Produto Removido'}</td>
            <td><span class="badge badge-${mov.tipo.toLowerCase()}">${mov.tipo}</span></td>
            <td>${mov.quantidade}</td>
            <td>${dataFormatada}</td>
            <td>${mov.usuario ? mov.usuario.login : 'Sistema'}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ===== EXCLUSÕES =====
function deletarProdutoConfirm(id) {
    if (confirm('Tem certeza que deseja deletar este produto?')) {
        deletarProdutoRealizar(id);
    }
}

async function deletarProdutoRealizar(id) {
    try {
        await deletarProduto(id);
        mostrarMensagem('Produto eliminado!', 'success');
        await carregarDados();
    } catch (erro) {
        mostrarMensagem('Erro ao deletar produto', 'error');
    }
}

function deletarCategoriaConfirm(id) {
    if (confirm('Tem certeza que deseja deletar esta categoria?')) {
        deletarCategoriaRealizar(id);
    }
}

async function deletarCategoriaRealizar(id) {
    try {
        await deletarCategoria(id);
        mostrarMensagem('Categoria eliminada!', 'success');
        await carregarDados();
    } catch (erro) {
        mostrarMensagem('Erro ao deletar categoria', 'error');
    }
}

// ===== FUNÇÃO DE NOTIFICAÇÃO PREMIUM (TOAST) =====
function mostrarMensagem(texto, tipo = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.textContent = texto;
    toast.style.padding = '12px 20px';
    toast.style.marginBottom = '10px';
    toast.style.borderRadius = '6px';
    toast.style.color = '#fff';
    toast.style.fontWeight = '500';
    toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    toast.style.fontFamily = 'sans-serif';
    toast.style.fontSize = '14px';
    toast.style.minWidth = '250px';
    toast.style.transition = 'all 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';

    if (tipo === 'error') {
        toast.style.backgroundColor = '#dc3545';
        toast.style.borderLeft = '5px solid #bd2130';
    } else {
        toast.style.backgroundColor = '#28a745';
        toast.style.borderLeft = '5px solid #1e7e34';
    }

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }, 10);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        setTimeout(() => { toast.remove(); }, 300);
    }, 4000);
}