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

        qzTray.security.setCertificatePromise(resolve => {

            fetch("http://127.0.0.1:8183/certificate", {
                cache: "no-store",
                targetAddressSpace: "loopback"
            })
            .then(response => {

                if (!response.ok) {
                    throw new Error("Falha ao carregar certificado.");
                }

                return response.text();

            })
            .then(resolve);

        });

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
