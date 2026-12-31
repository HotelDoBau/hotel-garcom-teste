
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
