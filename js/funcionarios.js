import {
    db,
    auth,
    onAuthStateChanged,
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
    onSnapshot,
    runTransaction
} from "./firebase.js";

import {
    imprimirComprovanteFuncionario
} from "./impressao-funcionarios.js";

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
  <!-- PESQUISA DE PRODUTOS -->

<div>

    <h3 style="margin-bottom:10px;">
        Adicionar produtos
    </h3>

    <input
        type="text"
        id="pesquisaProdutoCrediario"
        placeholder="Digite o nome do produto..."
        autocomplete="off"
        style="
            width:100%;
            padding:13px;
            border:1px solid #dce1e8;
            border-radius:9px;
            font-family:inherit;
            font-size:14px;
            box-sizing:border-box;
        "
    >

    <div
        id="resultadosPesquisaProdutos"
        style="
            display:none;
            border:1px solid #e5e9ef;
            border-radius:9px;
            margin-top:5px;
            overflow:hidden;
        "
    ></div>

</div>


<!-- PRODUTO SELECIONADO -->

<div
    id="produtoSelecionadoCrediario"
    style="
        display:none;
        padding:15px;
        background:#f5f7fa;
        border-radius:9px;
        margin-top:5px;
    "
>

    <div
        style="
            display:flex;
            align-items:center;
            gap:10px;
        "
    >

        <div style="flex:1;">

            <strong id="nomeProdutoSelecionado"></strong>

            <p
                id="precoProdutoSelecionado"
                style="
                    color:#4778bb;
                    font-weight:600;
                    margin:5px 0 0;
                "
            ></p>

        </div>

        <div style="width:85px;">

            <label for="quantidadeProdutoCrediario">
                Quantidade
            </label>

            <input
                type="number"
                id="quantidadeProdutoCrediario"
                value="1"
                min="1"
                step="1"
                style="
                    width:100%;
                    padding:10px;
                    border:1px solid #dce1e8;
                    border-radius:8px;
                    box-sizing:border-box;
                    margin-top:5px;
                "
            >

        </div>

    </div>

    <button
        type="button"
        id="btnAdicionarProdutoCrediario"
        style="
            width:100%;
            padding:12px;
            margin-top:15px;
            background:#26364a;
            color:white;
            border:none;
            border-radius:8px;
            font-family:inherit;
            font-weight:600;
            cursor:pointer;
        "
    >
        Adicionar ao consumo
    </button>

</div>


<!-- CARRINHO -->

<div style="margin-top:15px;">

    <h3>Produtos adicionados</h3>

    <div
        id="carrinhoCrediario"
        style="
            display:flex;
            flex-direction:column;
            gap:10px;
            margin-top:12px;
        "
    >
        <p style="color:#718096;">
            Nenhum produto adicionado.
        </p>
    </div>

</div>


<!-- TOTAL -->

<div
    style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        padding:18px;
        margin-top:15px;
        background:#f5f7fa;
        border-radius:9px;
    "
>

    <strong>Total do consumo</strong>

    <strong
        id="totalConsumoCrediario"
        style="
            font-size:22px;
            color:#4778bb;
        "
    >
        R$ 0,00
    </strong>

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

    tituloPrincipal.textContent = aba.titulo;
    subtituloPrincipal.textContent = aba.subtitulo;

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

        areaPrincipal.innerHTML = aba.conteudo;

     
if (nomeAba === "crediario") {

    carregarFuncionariosCrediario();
    carregarProdutosCrediario();

    const campoPesquisa = document.getElementById(
        "pesquisaProdutoCrediario"
    );

    if (campoPesquisa) {

        campoPesquisa.addEventListener("input", () => {
            exibirProdutosCrediario(campoPesquisa.value);
        });

    }

    const botaoAdicionarProduto = document.getElementById(
        "btnAdicionarProdutoCrediario"
    );

    if (botaoAdicionarProduto) {

        botaoAdicionarProduto.addEventListener(
            "click",
            adicionarProdutoCarrinhoCrediario
        );

    }

    // CONECTAR BOTÃO DE REGISTRAR CONSUMO

    const botaoRegistrarConsumo = document.getElementById(
        "btnRegistrarConsumo"
    );

    if (botaoRegistrarConsumo) {

        botaoRegistrarConsumo.addEventListener(
            "click",
            registrarConsumoCrediario
        );

    }

}


    // ATUALIZAR BOTÕES LATERAIS
    botoesMenu.forEach(botao => {

        botao.classList.toggle(
            "ativo",
            botao.dataset.aba === nomeAba
        );

    });

}

}


 // =====================================================
 // VERIFICAR ACESSO DO ADMINISTRADOR
 // =====================================================

botoesMenu.forEach(botao => {
    botao.disabled = true;
});

areaPrincipal.innerHTML = `
    <p>Verificando acesso do administrador...</p>
`;

onAuthStateChanged(auth, async usuarioFirebase => {

    if (!usuarioFirebase) {

        window.location.replace("./login.html");
        return;

    }

    try {

        const adminRef = doc(
            db,
            "administradores",
            usuarioFirebase.uid
        );

        const adminSnap = await getDoc(adminRef);

        const sessao = JSON.parse(
            localStorage.getItem("usuarioLogado") || "null"
        );

        if (
            !adminSnap.exists() ||
            adminSnap.data().ativo !== true ||
            !sessao ||
            sessao.tipo !== "administrador" ||
            sessao.uid !== usuarioFirebase.uid
        ) {

            localStorage.removeItem("usuarioLogado");

            window.location.replace("./login.html");
            return;

        }

        console.log(
            "Acesso autorizado:",
            adminSnap.data().nome
        );

        botoesMenu.forEach(botao => {

            botao.disabled = false;

            botao.addEventListener("click", () => {
                abrirAba(botao.dataset.aba);
            });

        });

        abrirAba("funcionarios");

    } catch (erro) {

        console.error(
            "Erro ao verificar administrador:",
            erro
        );

        areaPrincipal.innerHTML = `
            <p>Não foi possível verificar o acesso.</p>
        `;

    }

});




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

// =====================================================
// CARRINHO DO CREDIÁRIO
// =====================================================

let carrinhoCrediario = [];

let registroConsumoEmAndamento = false;

// Identificador do lançamento pendente
let consumoPendenteId = null;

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

            const campoPesquisa = document.getElementById(
                "pesquisaProdutoCrediario"
            );

            if (campoPesquisa) {
                exibirProdutosCrediario(campoPesquisa.value);
            }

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
// PESQUISAR E SELECIONAR PRODUTOS
// =====================================================

function exibirProdutosCrediario(termo = "") {

    const resultados = document.getElementById(
        "resultadosPesquisaProdutos"
    );

    if (!resultados) return;

    const pesquisa = termo.trim().toLowerCase();

    resultados.innerHTML = "";

    if (!pesquisa) {
        resultados.style.display = "none";
        return;
    }

    const encontrados = produtosDisponiveisCrediario
        .filter(produto =>
            produto.nome.toLowerCase().includes(pesquisa)
        )
        .slice(0, 10);

    resultados.style.display = "block";

    if (encontrados.length === 0) {

        resultados.innerHTML = `
            <p style="padding:12px;color:#718096;margin:0;">
                Nenhum produto encontrado.
            </p>
        `;

        return;
    }

    encontrados.forEach(produto => {

        const item = document.createElement("button");

        item.type = "button";

        item.style.cssText = `
            display:flex;
            justify-content:space-between;
            align-items:center;
            width:100%;
            padding:12px;
            border:none;
            border-bottom:1px solid #e5e9ef;
            background:white;
            cursor:pointer;
            text-align:left;
            font-family:inherit;
        `;

        const nome = document.createElement("strong");
        nome.textContent = produto.nome;

        const preco = document.createElement("span");

        preco.textContent = produto.preco.toLocaleString(
            "pt-BR",
            {
                style: "currency",
                currency: "BRL"
            }
        );

        preco.style.color = "#4778bb";

        item.appendChild(nome);
        item.appendChild(preco);

        item.addEventListener("click", () => {

            const campoPesquisa = document.getElementById(
                "pesquisaProdutoCrediario"
            );

            const areaSelecionado = document.getElementById(
                "produtoSelecionadoCrediario"
            );

            document.getElementById(
                "nomeProdutoSelecionado"
            ).textContent = produto.nome;

            document.getElementById(
                "precoProdutoSelecionado"
            ).textContent = preco.textContent;

            document.getElementById(
                "quantidadeProdutoCrediario"
            ).value = 1;

            areaSelecionado.style.display = "block";

            resultados.style.display = "none";

            campoPesquisa.value = produto.nome;

            window.produtoSelecionadoCrediario = produto;

        });

        resultados.appendChild(item);

    });

}


// =====================================================
// ADICIONAR PRODUTO AO CARRINHO
// =====================================================

function adicionarProdutoCarrinhoCrediario() {

        if (
        localStorage.getItem("consumoFuncionarioPendente")
    ) {
        alert(
            "Existe um consumo pendente de confirmação. Registre novamente esse consumo antes de iniciar outro."
        );
        return;
    }

    const produto = window.produtoSelecionadoCrediario;

    const campoQuantidade = document.getElementById(
        "quantidadeProdutoCrediario"
    );

    const quantidade = Number(campoQuantidade.value);

    if (!produto) {
        alert("Selecione um produto primeiro.");
        return;
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        alert("Informe uma quantidade válida.");
        return;
    }

    const produtoExistente = carrinhoCrediario.find(
        item => item.id === produto.id
    );

    if (produtoExistente) {

        produtoExistente.quantidade += quantidade;

        produtoExistente.subtotal =
            produtoExistente.quantidade * produtoExistente.preco;

    } else {

        carrinhoCrediario.push({

            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: quantidade,
            subtotal: produto.preco * quantidade

        });

    }

    atualizarCarrinhoCrediario();

    campoQuantidade.value = 1;

    document.getElementById(
        "produtoSelecionadoCrediario"
    ).style.display = "none";

    document.getElementById(
        "pesquisaProdutoCrediario"
    ).value = "";

    window.produtoSelecionadoCrediario = null;

}


// =====================================================
// ATUALIZAR VISUAL DO CARRINHO
// =====================================================

function atualizarCarrinhoCrediario() {

    const carrinho = document.getElementById(
        "carrinhoCrediario"
    );

    const campoTotal = document.getElementById(
        "totalConsumoCrediario"
    );

    if (!carrinho || !campoTotal) return;

    carrinho.innerHTML = "";

    if (carrinhoCrediario.length === 0) {

        carrinho.innerHTML = `
            <p style="color:#718096;">
                Nenhum produto adicionado.
            </p>
        `;

        campoTotal.textContent = "R$ 0,00";

        return;
    }

    let total = 0;

    carrinhoCrediario.forEach(produto => {

        total += produto.subtotal;

        const item = document.createElement("div");

        item.style.cssText = `
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:12px;
            padding:13px;
            border:1px solid #e5e9ef;
            border-radius:9px;
        `;

        const informacoes = document.createElement("div");

        const nome = document.createElement("strong");
        nome.textContent = produto.nome;

        const detalhes = document.createElement("p");

        detalhes.style.cssText = `
            margin:5px 0 0;
            color:#718096;
            font-size:13px;
        `;

        detalhes.textContent =
            `${produto.quantidade} x ${produto.preco.toLocaleString(
                "pt-BR",
                {
                    style: "currency",
                    currency: "BRL"
                }
            )}`;

        const subtotal = document.createElement("strong");

        subtotal.style.color = "#4778bb";

        subtotal.textContent =
            produto.subtotal.toLocaleString(
                "pt-BR",
                {
                    style: "currency",
                    currency: "BRL"
                }
            );

        informacoes.appendChild(nome);
        informacoes.appendChild(detalhes);

        item.appendChild(informacoes);
        item.appendChild(subtotal);

        carrinho.appendChild(item);

    });

    campoTotal.textContent = total.toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );

}


async function registrarConsumoCrediario() {

    const botao = document.getElementById(
        "btnRegistrarConsumo"
    );

    const campoFuncionario = document.getElementById(
        "funcionarioConsumo"
    );

    if (registroConsumoEmAndamento) return;

    const usuarioFirebase = auth.currentUser;

    const sessao = JSON.parse(
        localStorage.getItem("usuarioLogado") || "null"
    );

    if (
        !usuarioFirebase ||
        !sessao ||
        sessao.tipo !== "administrador" ||
        sessao.uid !== usuarioFirebase.uid
    ) {
        alert("Sessão de administrador inválida.");
        return;
    }

    registroConsumoEmAndamento = true;
    botao.disabled = true;
    botao.textContent = "Registrando...";

    try {

        // Conferir administrador

        const adminSnap = await getDoc(
            doc(db, "administradores", usuarioFirebase.uid)
        );

        if (
            !adminSnap.exists() ||
            adminSnap.data().ativo !== true
        ) {
            throw new Error("Administrador não autorizado.");
        }

        let pendente = null;

        const salvo = localStorage.getItem(
            "consumoFuncionarioPendente"
        );

        // RECUPERAR LANÇAMENTO ANTERIOR

        if (salvo) {

            pendente = JSON.parse(salvo);

            if (!pendente.id || !pendente.dados) {
                throw new Error(
                    "Dados do lançamento pendente inválidos."
                );
            }

            consumoPendenteId = pendente.id;

        } else {

            // VALIDAR NOVO CONSUMO

            const funcionarioId = campoFuncionario.value;

            if (!funcionarioId) {
                throw new Error("Selecione um funcionário.");
            }

            if (carrinhoCrediario.length === 0) {
                throw new Error(
                    "Adicione pelo menos um produto ao consumo."
                );
            }

            const funcionarioSnap = await getDoc(
                doc(db, "funcionarios", funcionarioId)
            );

            if (!funcionarioSnap.exists()) {
                throw new Error("Funcionário não encontrado.");
            }

            const funcionario = funcionarioSnap.data();

            const produtos = carrinhoCrediario.map(item => {

                const preco = Number(item.preco);
                const quantidade = Number(item.quantidade);

                if (
                    !Number.isFinite(preco) ||
                    preco < 0 ||
                    !Number.isInteger(quantidade) ||
                    quantidade <= 0
                ) {
                    throw new Error(
                        "Existe um produto com valor ou quantidade inválida."
                    );
                }

                const precoCentavos = Math.round(preco * 100);

                return {
                    produtoId: item.id,
                    nome: item.nome,
                    precoUnitario: precoCentavos / 100,
                    quantidade,
                    subtotal:
                        (precoCentavos * quantidade) / 100
                };

            });

            const totalCentavos = produtos.reduce(
                (soma, item) =>
                    soma + Math.round(item.subtotal * 100),
                0
            );

            const consumoRef = doc(
                collection(db, "consumos_funcionarios")
            );

            consumoPendenteId = consumoRef.id;

            pendente = {
                id: consumoPendenteId,

                dados: {
                    funcionarioId,
                    funcionarioNome: funcionario.nome,
                    produtos,
                    total: totalCentavos / 100,
                    dataHoraLocal: new Date().toLocaleString("pt-BR"),
                    administradorUid: usuarioFirebase.uid,
                    administradorNome:
                        adminSnap.data().nome ||
                        sessao.nome ||
                        "Administrador"
                }
            };

            // SALVAR ANTES DE ENVIAR AO FIRESTORE

            localStorage.setItem(
                "consumoFuncionarioPendente",
                JSON.stringify(pendente)
            );

        }

        // REGISTRO COM PROTEÇÃO CONTRA DUPLICIDADE

        const consumoRef = doc(
            db,
            "consumos_funcionarios",
            pendente.id
        );

        const registradoAgora = await runTransaction(
            db,
            async transaction => {

                const consumoSnap = await transaction.get(
                    consumoRef
                );

                if (consumoSnap.exists()) {
                    return false;
                }

                transaction.set(consumoRef, {
                    ...pendente.dados,
                    criadoEm: serverTimestamp()
                });

                return true;

            }
        );

       

// CONFIRMAÇÃO

if (registradoAgora) {

    // Guardar comprovante para permitir nova tentativa
    // sem registrar o consumo novamente.

    localStorage.setItem(
        "comprovanteFuncionarioPendente",
        JSON.stringify({
            id: pendente.id,
            dados: pendente.dados
        })
    );

}

localStorage.removeItem(
    "consumoFuncionarioPendente"
);

consumoPendenteId = null;

// IMPRIMIR COMPROVANTE

if (registradoAgora) {

    try {

        await imprimirComprovanteFuncionario(
            pendente.dados
        );

        localStorage.removeItem(
            "comprovanteFuncionarioPendente"
        );

        alert(
            "Consumo registrado e comprovante enviado para impressão!"
        );

    } catch (erroImpressao) {

        console.error(
            "Consumo registrado, mas houve erro na impressão:",
            erroImpressao
        );

        alert(
            "Consumo registrado, mas não foi possível imprimir. O comprovante ficou guardado para uma nova tentativa."
        );

    }

} else {

    alert(
        "Este consumo já estava registrado. Nenhum lançamento duplicado foi criado."
    );

}



// Limpar carrinho somente se era o lançamento atual


        if (pendente.dados.funcionarioId === campoFuncionario.value) {

            carrinhoCrediario = [];

            atualizarCarrinhoCrediario();

            campoFuncionario.value = "";

            window.produtoSelecionadoCrediario = null;

        }

       

    } catch (erro) {

        console.error(
            "Erro ao registrar consumo:",
            erro
        );

        alert(
            "Não foi possível confirmar o lançamento. Os dados pendentes foram preservados para uma nova tentativa."
        );

    } finally {

        registroConsumoEmAndamento = false;

        botao.disabled = false;
        botao.textContent = "Registrar consumo";

    }

}
