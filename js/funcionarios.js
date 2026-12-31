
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
    serverTimestamp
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
        subtitulo: "Controle de compras e consumos dos funcionários.",
        conteudo: `
            <h2>Crediário</h2>
            <p>
                Aqui serão registrados os consumos dos funcionários.
            </p>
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


// =====================================================
// ABRIR ABA
// =====================================================

function abrirAba(nomeAba) {

    const aba = abas[nomeAba];

    if (!aba) {
        return;
    }

    tituloPrincipal.textContent =
        aba.titulo;

    subtituloPrincipal.textContent =
        aba.subtitulo;

    areaPrincipal.innerHTML =
        aba.conteudo;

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

const campoNomeFuncionario =
    document.getElementById("nomeFuncionario");

const botaoCadastrarFuncionario =
    document.getElementById("btnCadastrarFuncionario");

const listaFuncionarios =
    document.getElementById("listaFuncionarios");


// =====================================================
// CADASTRAR FUNCIONÁRIO
// =====================================================

async function cadastrarFuncionario() {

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
// EVENTO DO BOTÃO
// =====================================================

botaoCadastrarFuncionario.addEventListener(
    "click",
    cadastrarFuncionario
);


// =====================================================
// CARREGAR LISTA INICIAL
// =====================================================

listarFuncionarios();
