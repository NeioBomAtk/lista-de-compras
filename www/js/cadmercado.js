// Script da página cadmercado
(function () {
    'use strict';

    var cleanupHandlers = [];

    function cleanupCadMercadoPage() {
        while (cleanupHandlers.length) {
            var handler = cleanupHandlers.pop();
            if (typeof handler === 'function') {
                handler();
            }
        }
    }

    function bindEvent(element, eventName, handler) {
        if (!element || !handler) return;
        element.addEventListener(eventName, handler);
        cleanupHandlers.push(function () {
            element.removeEventListener(eventName, handler);
        });
    }

    function initCadMercadoPage(page) {
        cleanupCadMercadoPage();

        var pageEl = page && page.el ? page.el : document.querySelector('.page[data-name="cadmercado"]');
        if (!pageEl) {
            return;
        }

        // Elementos da página
        var btnSalvar = pageEl.querySelector('#btn-salvar');
        var btnLista = pageEl.querySelector('#btn-lista');
        var inputMercado01 = pageEl.querySelector('#mercado-01');
        var inputMercado02 = pageEl.querySelector('#mercado-02');
        var inputMercado03 = pageEl.querySelector('#mercado-03');

        // Função para validar e processar input de mercado
        function processarInputMercado(value, maxLength) {
            // Remover números, emojis e caracteres especiais
            // Permitir apenas letras (incluindo acentos), espaços e alguns caracteres especiais comuns em nomes
            value = value.replace(/[^a-zA-ZáàâãéèêíìîóòôõúùûçÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ\s]/g, '');
            
            // Remover múltiplos espaços consecutivos
            value = value.replace(/\s{2,}/g, ' ');
            
            // Limitar a 25 caracteres
            if (value.length > maxLength) {
                value = value.substring(0, maxLength);
            }
            
            return value;
        }

        // Função para configurar validação em um input
        function configurarValidacaoInput(input, maxLength) {
            if (!input) return;

            // Event listener para input
            var onInput = function(e) {
                var oldValue = e.target.value;
                var newValue = processarInputMercado(oldValue, maxLength);
                
                if (oldValue !== newValue) {
                    var cursorPos = e.target.selectionStart;
                    e.target.value = newValue;
                    
                    // Ajustar posição do cursor
                    var lengthDiff = newValue.length - oldValue.length;
                    var newCursorPos = Math.max(0, Math.min(newValue.length, cursorPos + lengthDiff));
                    if (typeof e.target.setSelectionRange === 'function') {
                        e.target.setSelectionRange(newCursorPos, newCursorPos);
                    }
                }
            };
            bindEvent(input, 'input', onInput);

            // Prevenir colar texto com caracteres inválidos
            var onPaste = function(e) {
                e.preventDefault();
                var pastedText = (e.clipboardData || window.clipboardData).getData('text');
                var cleanText = processarInputMercado(pastedText, maxLength);
                input.value = cleanText;
            };
            bindEvent(input, 'paste', onPaste);

            // Bloquear teclas numéricas e especiais
            var onKeyDown = function(e) {
                // Permitir teclas de controle
                if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' || e.key === ' ' ||
                    e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || 
                    e.key === 'ArrowDown' || e.key === 'Home' || e.key === 'End' ||
                    (e.ctrlKey && (e.key === 'a' || e.key === 'c' || e.key === 'v' || e.key === 'x'))) {
                    return;
                }
                
                // Bloquear números e caracteres especiais
                if (/[0-9]/.test(e.key) || (!/^[a-zA-ZáàâãéèêíìîóòôõúùûçÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ\s]$/.test(e.key))) {
                    e.preventDefault();
                }
            };
            bindEvent(input, 'keydown', onKeyDown);
        }

        // Configurar validação para todos os inputs de mercado (máximo 25 caracteres)
        configurarValidacaoInput(inputMercado01, 25);
        configurarValidacaoInput(inputMercado02, 25);
        configurarValidacaoInput(inputMercado03, 25);

        // Função para salvar cadastro
        function salvarCadastro() {
            var mercado01 = inputMercado01.value.trim();
            var mercado02 = inputMercado02.value.trim();
            var mercado03 = inputMercado03.value.trim();

            // Validar se pelo menos um mercado foi preenchido
            if (!mercado01 && !mercado02 && !mercado03) {
                if (typeof app !== 'undefined' && app.dialog) {
                    app.dialog.alert('Por favor, preencha pelo menos um mercado.', 'Atenção');
                } else {
                    alert('Por favor, preencha pelo menos um mercado.');
                }
                return;
            }

            // Salvar no localStorage
            var mercados = {
                mercado01: mercado01,
                mercado02: mercado02,
                mercado03: mercado03,
                dataCadastro: new Date().toISOString()
            };

            localStorage.setItem('mercadosCadastrados', JSON.stringify(mercados));

            // Limpar todas as listas de compras ao cadastrar novos mercados
            // Isso permite que o usuário inicie uma nova lista de compras com os novos mercados
            try {
                localStorage.removeItem('listaCompras');
                localStorage.removeItem('listaCompras2');
                localStorage.removeItem('listaCompras3');
            } catch (e) {
                console.error('Erro ao limpar listas de compras:', e);
            }

            // Mensagem de sucesso
            if (typeof app !== 'undefined' && app.dialog) {
                app.dialog.alert('Mercados cadastrados com sucesso! A lista de compras foi limpa para iniciar uma nova lista.', 'Sucesso');
            } else {
                alert('Mercados cadastrados com sucesso! A lista de compras foi limpa para iniciar uma nova lista.');
            }

            // Limpar campos
            inputMercado01.value = '';
            inputMercado02.value = '';
            inputMercado03.value = '';
        }

        // Função para ir para lista de compras
        function irParaListaCompras() {
            // Verificar se existe uma rota para lista de compras
            if (typeof app !== 'undefined' && app.views && app.views.main) {
                // Navegar para a primeira lista de compras
                app.views.main.router.navigate('/listcompras/');
            } else {
                // Fallback caso o Framework7 não esteja disponível
                window.location.href = 'listcompras.html';
            }
        }

        // Carregar dados salvos se existirem
        function carregarDados() {
            var mercadosSalvos = localStorage.getItem('mercadosCadastrados');
            if (mercadosSalvos) {
                try {
                    var mercados = JSON.parse(mercadosSalvos);
                    if (mercados.mercado01) inputMercado01.value = mercados.mercado01;
                    if (mercados.mercado02) inputMercado02.value = mercados.mercado02;
                    if (mercados.mercado03) inputMercado03.value = mercados.mercado03;
                } catch (e) {
                    console.error('Erro ao carregar dados salvos:', e);
                }
            }
        }

        // Adicionar event listeners
        if (btnSalvar) {
            bindEvent(btnSalvar, 'click', salvarCadastro);
        }

        if (btnLista) {
            bindEvent(btnLista, 'click', irParaListaCompras);
        }

        // Carregar dados ao inicializar
        carregarDados();
    }

    // Expor funções globalmente para serem chamadas pelo routes.js
    window.initCadMercadoPage = initCadMercadoPage;
    window.destroyCadMercadoPage = cleanupCadMercadoPage;
})();
