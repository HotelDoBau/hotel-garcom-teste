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
// =====================================================
// BUSCAR CERTIFICADO DO QZ TRAY
// =====================================================

async function buscarCertificadoQZ() {

    const resposta = await fetch(
        "http://127.0.0.1:8183/certificate",
        {
            cache: "no-store",
            targetAddressSpace: "loopback"
        }
    );

    if (!resposta.ok) {
        throw new Error(
            "Falha ao carregar certificado do QZ Tray."
        );
    }

    return await resposta.text();

}
// =====================================================
// CONEXÃO COM QZ TRAY
// =====================================================

async function conectarQZTray() {

    // Carrega a biblioteca QZ Tray.
    if (!window.qz) {

        if (!window.__hotelBauFuncionariosQZPromise) {

            window.__hotelBauFuncionariosQZPromise =
                new Promise((resolve, reject) => {

                    const script = document.createElement("script");

                    script.src = new URL(
                        "./lib/qz-tray.js",
                        import.meta.url
                    ).href;

                    script.onload = () => {

                        if (window.qz) {
                            resolve(window.qz);
                        } else {
                            reject(
                                new Error("Biblioteca QZ Tray não carregada.")
                            );
                        }

                    };

                    script.onerror = () => {
                        reject(
                            new Error("Erro ao carregar a biblioteca QZ Tray.")
                        );
                    };

                    document.head.appendChild(script);

                }).catch(erro => {

                    window.__hotelBauFuncionariosQZPromise = null;

                    throw erro;

                });

        }

        await window.__hotelBauFuncionariosQZPromise;

    }

    const qzTray = window.qz;

    // Configura certificado e assinatura.
    if (!window.__hotelBauFuncionariosQZSecurityConfigured) {

        qzTray.security.setCertificatePromise(
            (resolve, reject) => {

                buscarCertificadoQZ()
                    .then(resolve)
                    .catch(erro => {

                        console.error(
                            "Erro ao buscar certificado:",
                            erro
                        );

                        reject(erro);

                    });

            }
        );

        qzTray.security.setSignatureAlgorithm("SHA512");

        qzTray.security.setSignaturePromise(toSign => {

            return (resolve, reject) => {

                fetch("http://127.0.0.1:8183/sign", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    cache: "no-store",
                    targetAddressSpace: "loopback",
                    body: JSON.stringify({
                        request: toSign
                    })
                })
                .then(response => {

                    if (!response.ok) {
                        throw new Error("Falha ao assinar impressão.");
                    }

                    return response.text();

                })
                .then(resolve)
                .catch(reject);

            };

        });

        window.__hotelBauFuncionariosQZSecurityConfigured = true;

    }

    // Conecta ao QZ Tray.
    if (!qzTray.websocket.isActive()) {

        await qzTray.websocket.connect();

    }

    return qzTray;

}
// =====================================================
// LOCALIZAR IMPRESSORA POS-80
// =====================================================

async function obterImpressoraFuncionarios(qzTray) {

    // Reutiliza a impressora já localizada.
    if (window.__hotelBauFuncionariosPrinter) {
        return window.__hotelBauFuncionariosPrinter;
    }

    const impressoras = await qzTray.printers.find();

    const lista = Array.isArray(impressoras)
        ? impressoras
        : [impressoras];

    const impressora = lista.find(nome =>
        String(nome).toUpperCase().includes("POS-80")
    );

    if (!impressora) {
        throw new Error("Impressora POS-80 não encontrada.");
    }

    window.__hotelBauFuncionariosPrinter = impressora;

    return impressora;
}
// =====================================================
// PREPARAR CONFIGURAÇÃO DE IMPRESSÃO
// =====================================================

async function prepararConfiguracaoQZ() {

    const qzTray = await conectarQZTray();

    const impressora =
        await obterImpressoraFuncionarios(qzTray);

    const configuracao =
        await obterConfiguracaoImpressora();

    const configuracaoQZ = qzTray.configs.create(
        impressora,
        {
            size: {
                width: 80
            },
            units: "mm",
            margins: 3,
            copies: 1
        }
    );

    return {
        qzTray,
        configuracaoQZ,
        configuracao
    };

}
// =====================================================
// FORMATAR VALOR MONETÁRIO
// =====================================================

function formatarValor(valor) {

    return Number(valor || 0)
        .toFixed(2)
        .replace(".", ",");

}


// =====================================================
// ESCAPAR TEXTO HTML
// =====================================================

function escaparHTML(texto) {

    if (texto === null || texto === undefined) {
        return "";
    }

    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


// =====================================================
// MONTAR COMPROVANTE DO CREDIÁRIO
// =====================================================


function montarComprovanteFuncionario(dados) {

    const nomeFuncionario =
        escaparHTML(dados.funcionarioNome || dados.nomeFuncionario);

    const dataHora =
        escaparHTML(dados.dataHoraLocal || dados.dataHora);

    const produtos = Array.isArray(dados.produtos)
        ? dados.produtos
        : [];

    const listaProdutos = produtos.map(produto => {

        const nome = escaparHTML(produto.nome);

        const quantidade = Number(produto.quantidade || 0);

        const precoUnitario = formatarValor(
            produto.precoUnitario
        );

        const subtotal = formatarValor(
            produto.subtotal
        );

        return `
            <div style="margin-bottom:12px;">

                <strong>${nome}</strong>

                <div style="
                    display:flex;
                    justify-content:space-between;
                    margin-top:3px;
                ">
                    <span>
                        ${quantidade} x R$ ${precoUnitario}
                    </span>

                    <strong>R$ ${subtotal}</strong>
                </div>

            </div>
        `;

    }).join("");

    const total = formatarValor(dados.total);

    return `

        <div style="
            font-family: Arial, sans-serif;
            color: #000;
            font-size: 12px;
        ">

            <div style="text-align:center;">

                <strong style="font-size:18px;">
                    HOTEL DO BAÚ
                </strong>

                <div style="
                    font-size:16px;
                    font-weight:bold;
                    margin-top:8px;
                ">
                    CREDIÁRIO FUNCIONÁRIO
                </div>

            </div>

            <div style="
                border-top:1px dashed #000;
                margin:10px 0;
            "></div>

            <div style="margin-bottom:8px;">
                <strong>FUNCIONÁRIO:</strong>
                <br>
                ${nomeFuncionario}
            </div>

            <div style="margin-bottom:8px;">
                <strong>DATA:</strong>
                <br>
                ${dataHora}
            </div>

            <div style="
                border-top:1px dashed #000;
                margin:10px 0;
            "></div>

            <strong>PRODUTOS:</strong>

            <div style="margin-top:10px;">
                ${listaProdutos}
            </div>

            <div style="
                border-top:1px dashed #000;
                margin:10px 0;
            "></div>

            <div style="
                display:flex;
                justify-content:space-between;
                font-size:17px;
                font-weight:bold;
            ">
                <span>TOTAL</span>
                <span>R$ ${total}</span>
            </div>

            <div style="
                text-align:center;
                margin-top:16px;
                font-size:11px;
            ">
                CONTROLE INTERNO
                <br>
                NÃO É DOCUMENTO FISCAL
            </div>

        </div>

    `;

}

// =====================================================
// IMPRIMIR COMPROVANTE DO FUNCIONÁRIO
// =====================================================

export async function imprimirComprovanteFuncionario(dados) {

    if (impressaoEmAndamento) {

        throw new Error(
            "Já existe uma impressão em andamento."
        );

    }

    impressaoEmAndamento = true;

    let impressaoConcluida = false;

    try {

        const {
            qzTray,
            configuracaoQZ
        } = await prepararConfiguracaoQZ();

        const comprovante =
            montarComprovanteFuncionario(dados);

        await qzTray.print(
            configuracaoQZ,
            [
                {
                    type: "html",
                    format: "plain",
                    data: comprovante
                }
            ]
        );

        impressaoConcluida = true;

        console.log(
            "Comprovante do funcionário enviado para impressão."
        );

        return true;

    } catch (erro) {

        console.error(
            "Erro ao imprimir comprovante do funcionário:",
            erro
        );

        throw erro;

    } finally {

        if (impressaoConcluida) {

            setTimeout(() => {

                impressaoEmAndamento = false;

            }, TEMPO_TRAVA_IMPRESSAO);

        } else {

            impressaoEmAndamento = false;

        }

    }

}
