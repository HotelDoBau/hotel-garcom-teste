import {
    db,
    doc,
    getDoc
} from "./firebase.js";


// =====================================================
// IMPRESSÃO DO CREDIÁRIO DE FUNCIONÁRIOS
// =====================================================

const TEMPO_TRAVA_IMPRESSAO = 30000;

let impressaoEmAndamento = false;


// =====================================================
// CONFIGURAÇÃO DA IMPRESSORA
// =====================================================

const CONFIGURACAO_IMPRESSORA = {
    larguraPapel: 80,
    numeroVias: 1
};


// =====================================================
// CARREGAR CONFIGURAÇÕES
// =====================================================

async function obterConfiguracaoImpressora() {

    try {

        const referencia = doc(
            db,
            "configuracoes",
            "impressora"
        );

        const resultado = await getDoc(
            referencia
        );

        if (resultado.exists()) {

            return {
                ...CONFIGURACAO_IMPRESSORA,
                ...resultado.data()
            };

        }

    } catch (erro) {

        console.warn(
            "Usando configuração padrão da impressora:",
            erro
        );

    }

    return {
        ...CONFIGURACAO_IMPRESSORA
    };

}
