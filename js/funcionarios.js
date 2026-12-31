import {
    db,
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    serverTimestamp,
    onSnapshot
} from "./firebase.js";

// =====================================================
// SISTEMA DE FUNCIONÁRIOS
// =====================================================

console.log(
    "Módulo de funcionários carregado."
);


// =====================================================
// NAVEGAÇÃO ENTRE ABAS
// =====================================================

const botoesMenu =
    document.querySelectorAll(".menu button");

const areaPrincipal =
    document.getElementById("areaPrincipal");

const tituloPrincipal =
    document.querySelector(".cabecalho h1");

const subtituloPrincipal =
    document.querySelector(".cabecalho p");


// =====================================================
// CONTEÚDO DAS ABAS
// =====================================================

const abas = {

    funcionarios: {
        titulo: "Funcionários",
        subtitulo: "Cadastro e gerenciamento de funcionários.",
        conteudo: `
            <h2>Funcionários</h2>
            <p>
                Área de cadastro e gerenciamento de funcionários.
            </p>
        `
    },

    crediario: {
    titulo: "Crediário",
    subtitulo: "Registro de compras e consumos dos funcionários.",
    conteudo: `
        <h2>Registrar consumo</h2>

        <p>
            Registre uma compra ou consumo realizado pelo funcionário.
        </p>

        <div style="
            display:flex;
            flex-direction:column;
            gap:18px;
            max-width:550px;
            margin-top:25px;
        ">

            <div>
                <label for="funcionarioConsumo">
                    Funcionário
                </label>

                <select
                    id="funcionarioConsumo"
                    style="
                        width:100%;
                        padding:13px;
                        border:1px solid #dce1e8;
                        border-radius:9px;
                        font-family:inherit;
                        font-size:14px;
                        margin-top:7px;
                    "
                >
                    <option value="">Carregando funcionários...</option>
                </select>
            </div>

            <div>
    <h3 style="margin-bottom:8px;">
        Produtos do cardápio
    </h3>

    <p style="
        color:#718096;
        font-size:13px;
        margin-bottom:15px;
    ">
        Selecione os produtos e informe as quantidades.
    </p>

    <div
        id="listaProdutosCrediario"
        style="
            display:flex;
            flex-direction:column;
            gap:10px;
        "
    >
        <p>Carregando produtos...</p>
    </div>
</div>

            <div>
                <label for="descricaoConsumo">
                    Descrição do consumo
                </label>

                <input
                    type="text"
                    id="descricaoConsumo"
                    placeholder="Ex.: Almoço, bebida, produto..."
                    style="
                        width:100%;
                        padding:13px;
                        border:1px solid #dce1e8;
                        border-radius:9px;
                        font-family:inherit;
                        font-size:14px;
                        margin-top:7px;
                    "
                >
            </div>

            <div>
                <label for="valorConsumo">
                    Valor (R$)
                </label>

                <input
                    type="number"
                    id="valorConsumo"
                    placeholder="0,00"
                    min="0.01"
                    step="0.01"
                    style="
                        width:100%;
                        padding:13px;
                        border:1px solid #dce1e8;
                        border-radius:9px;
                        font-family:inherit;
                        font-size:14px;
                        margin-top:7px;
                    "
                >
            </div>

            <button
                id="btnRegistrarConsumo"
                type="button"
                style="
                    background:#26364a;
                    color:white;
                    border:none;
                    border-radius:9px;
                    padding:14px 22px;
                    font-family:inherit;
                    font-weight:600;
                    cursor:pointer;
                "
            >
                Registrar consumo
            </button>

        </div>
    `
},

    historico: {
        titulo: "Histórico",
        subtitulo: "Consulta de movimentações dos funcionários.",
        conteudo: `
            <h2>Histórico</h2>
            <p>
                Aqui ficará o histórico mensal de movimentações.
            </p>
        `
    },

    pagamentos: {
        titulo: "Pagamentos",
        subtitulo: "Controle de pagamentos e saldos pendentes.",
        conteudo: `
            <h2>Pagamentos</h2>
            <p>
                Aqui serão registrados os pagamentos dos funcionários.
            </p>
        `
    }

};



function abrirAba(nomeAba) {

    const aba = abas[nomeAba];

    if (!aba) {
        return;
    }

    tituloPrincipal.textContent =
        aba.titulo;

    subtituloPrincipal.textContent =
        aba.subtitulo;

    if (nomeAba === "funcionarios") {

        areaPrincipal.innerHTML = `
            <h2>Cadastrar funcionário</h2>

            <p>
                Cadastre os funcionários que utilizarão o crediário interno.
            </p>

            <div style="
                display:flex;
                gap:12px;
                margin-top:25px;
                flex-wrap:wrap;
            ">

                <input
                    type="text"
                    id="nomeFuncionario"
                    placeholder="Digite o nome completo do funcionário"
                    style="
                        flex:1;
                        min-width:220px;
                        padding:13px;
                        border:1px solid #dce1e8;
                        border-radius:9px;
                        font-family:inherit;
                        font-size:14px;
                    "
                >

                <button
                    id="btnCadastrarFuncionario"
                    type="button"
                    style="
                        background:#26364a;
                        color:white;
                        border:none;
                        border-radius:9px;
                        padding:13px 22px;
                        font-family:inherit;
                        font-weight:600;
                        cursor:pointer;
                    "
                >
                    Cadastrar
                </button>

            </div>

            <div style="margin-top:35px;">

                <h2>Funcionários cadastrados</h2>

                <div id="listaFuncionarios" style="margin-top:15px;">
                    <p>Carregando funcionários...</p>
                </div>

            </div>
        `;

        conectarCadastroFuncionarios();

   } else {

    areaPrincipal.innerHTML =
        aba.conteudo;

    if (nomeAba === "crediario") {

        carregarFuncionariosCrediario();

        carregarProdutosCrediario();

    }

}

    botoesMenu.forEach(botao => {

        botao.classList.toggle(
            "ativo",
            botao.dataset.aba === nomeAba
        );

    });

}


// =====================================================
// EVENTOS DO MENU
// =====================================================

botoesMenu.forEach(botao => {

    botao.addEventListener("click", () => {

        abrirAba(botao.dataset.aba);

    });

});


// =====================================================
// ABA INICIAL
// =====================================================

abrirAba("funcionarios");



// =====================================================
// CADASTRO DE FUNCIONÁRIOS
// =====================================================

async function cadastrarFuncionario() {

    const campoNomeFuncionario =
        document.getElementById("nomeFuncionario");

    const botaoCadastrarFuncionario =
        document.getElementById("btnCadastrarFuncionario");

    const nome =
        campoNomeFuncionario.value.trim();

    if (!nome) {

        alert("Digite o nome completo do funcionário.");

        return;

    }

    try {

        botaoCadastrarFuncionario.disabled = true;

        await addDoc(
            collection(db, "funcionarios"),
            {
                nome: nome,
                criadoEm: serverTimestamp()
            }
        );

        campoNomeFuncionario.value = "";

        alert("Funcionário cadastrado com sucesso!");

        await listarFuncionarios();

    } catch (erro) {

        console.error(
            "Erro ao cadastrar funcionário:",
            erro
        );

        alert("Não foi possível cadastrar o funcionário.");

    } finally {

        botaoCadastrarFuncionario.disabled = false;

    }

}


// =====================================================
// LISTAR FUNCIONÁRIOS
// =====================================================

async function listarFuncionarios() {

    const listaFuncionarios =
        document.getElementById("listaFuncionarios");

    if (!listaFuncionarios) {
        return;
    }

    try {

        const resultado = await getDocs(
            query(
                collection(db, "funcionarios"),
                orderBy("nome")
            )
        );

        listaFuncionarios.innerHTML = "";

        if (resultado.empty) {

            listaFuncionarios.innerHTML = `
                <p>Nenhum funcionário cadastrado.</p>
            `;

            return;

        }

        resultado.forEach(documento => {

            const funcionario = documento.data();

            const item = document.createElement("div");

            item.style.cssText = `
                padding:15px;
                border:1px solid #e5e9ef;
                border-radius:9px;
                margin-bottom:10px;
                font-size:14px;
            `;

            item.textContent = funcionario.nome;

            listaFuncionarios.appendChild(item);

        });

    } catch (erro) {

        console.error(
            "Erro ao listar funcionários:",
            erro
        );

        listaFuncionarios.innerHTML = `
            <p>Erro ao carregar funcionários.</p>
        `;

    }

}


// =====================================================
// CONECTAR CADASTRO À TELA
// =====================================================

function conectarCadastroFuncionarios() {

    const botao =
        document.getElementById("btnCadastrarFuncionario");

    if (!botao) {
        return;
    }

    botao.addEventListener(
        "click",
        cadastrarFuncionario
    );

    listarFuncionarios();

}

// =====================================================
// CARREGAR FUNCIONÁRIOS NO CREDIÁRIO
// =====================================================

async function carregarFuncionariosCrediario() {

    const campoFuncionario =
        document.getElementById("funcionarioConsumo");

    if (!campoFuncionario) {
        return;
    }

    try {

        const resultado = await getDocs(
            query(
                collection(db, "funcionarios"),
                orderBy("nome")
            )
        );

        campoFuncionario.innerHTML = `
            <option value="">
                Selecione um funcionário
            </option>
        `;

        resultado.forEach(documento => {

            const funcionario = documento.data();

            const opcao = document.createElement("option");

            opcao.value = documento.id;

            opcao.textContent = funcionario.nome;

            campoFuncionario.appendChild(opcao);

        });

        if (resultado.empty) {

            campoFuncionario.innerHTML = `
                <option value="">
                    Nenhum funcionário cadastrado
                </option>
            `;

        }

    } catch (erro) {

        console.error(
            "Erro ao carregar funcionários no crediário:",
            erro
        );

        campoFuncionario.innerHTML = `
            <option value="">
                Erro ao carregar funcionários
            </option>
        `;

    }

}
// =====================================================
// CARREGAR PRODUTOS DO CARDÁPIO EM TEMPO REAL
// =====================================================

let cancelarObservacaoProdutos = null;
let produtosDisponiveisCrediario = [];

function carregarProdutosCrediario() {

    if (cancelarObservacaoProdutos) {
        cancelarObservacaoProdutos();
        cancelarObservacaoProdutos = null;
    }

    cancelarObservacaoProdutos = onSnapshot(
        collection(db, "produtos"),

        resultado => {

            const produtos = [];

            resultado.forEach(documento => {

                const dados = documento.data();

                produtos.push({
                    id: documento.id,
                    nome: dados.nome || "",
                    categoria: dados.categoria || "Outros",
                    descricao: dados.descricao || "",
                    preco: Number(dados.preco) || 0,
                    foto: dados.foto || ""
                });

            });

           produtosDisponiveisCrediario = produtos;

exibirProdutosCrediario();

console.log(
    "Produtos disponíveis no crediário:",
    produtosDisponiveisCrediario
);
        },

        erro => {

            console.error(
                "Erro ao acompanhar produtos do cardápio:",
                erro
            );

        }
    );

}

// =====================================================
// EXIBIR PRODUTOS NO CREDIÁRIO
// =====================================================

function exibirProdutosCrediario() {

    const lista =
        document.getElementById("listaProdutosCrediario");

    if (!lista) {
        return;
    }

    lista.innerHTML = "";

    if (produtosDisponiveisCrediario.length === 0) {

        lista.innerHTML = `
            <p style="color:#718096;">
                Nenhum produto cadastrado no cardápio.
            </p>
        `;

        return;
    }

    const categorias = {};

    produtosDisponiveisCrediario.forEach(produto => {

        if (!categorias[produto.categoria]) {
            categorias[produto.categoria] = [];
        }

        categorias[produto.categoria].push(produto);

    });

    Object.keys(categorias).sort().forEach(categoria => {

        const titulo = document.createElement("h4");

        titulo.textContent = categoria;

        titulo.style.cssText = `
            margin:18px 0 8px;
            color:#26364a;
            font-size:15px;
        `;

        lista.appendChild(titulo);

        categorias[categoria].forEach(produto => {

            const item = document.createElement("div");

            item.style.cssText = `
                display:flex;
                align-items:center;
                justify-content:space-between;
                gap:12px;
                padding:12px;
                border:1px solid #e5e9ef;
                border-radius:9px;
            `;

            const informacoes = document.createElement("div");

            informacoes.innerHTML = `
                <strong></strong>
                <div style="
                    color:#718096;
                    font-size:13px;
                    margin-top:4px;
                "></div>
            `;

            informacoes.querySelector("strong").textContent =
                produto.nome;

            informacoes.querySelector("div").textContent =
                `R$ ${produto.preco.toFixed(2).replace(".", ",")}`;

            const botao = document.createElement("button");

            botao.type = "button";
            botao.textContent = "Adicionar";

            botao.style.cssText = `
                background:#26364a;
                color:white;
                border:none;
                border-radius:7px;
                padding:9px 13px;
                cursor:pointer;
                font-family:inherit;
            `;

            botao.addEventListener("click", () => {

                console.log(
                    "Produto selecionado:",
                    produto
                );

            });

            item.appendChild(informacoes);
            item.appendChild(botao);

            lista.appendChild(item);

        });

    });

}
