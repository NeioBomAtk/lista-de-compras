// Script da página Cotação Final
(function() {
    'use strict';

    function createCotFinalController() {
        const state = {
            pageEl: null,
            cleanupFns: [],
        };

        function cleanup() {
            while (state.cleanupFns.length) {
                const fn = state.cleanupFns.pop();
                if (typeof fn === 'function') {
                    fn();
                }
            }
            if (window.cotFinalInitialized) {
                window.cotFinalInitialized = false;
            }
        }

        function bind(element, eventName, handler) {
            if (!element || typeof handler !== 'function') return;
            element.addEventListener(eventName, handler);
            state.cleanupFns.push(function() {
                if (element.removeEventListener) {
                    element.removeEventListener(eventName, handler);
                }
            });
        }

        function query(selector) {
            return state.pageEl ? state.pageEl.querySelector(selector) : null;
        }

        function queryAll(selector) {
            return state.pageEl ? Array.from(state.pageEl.querySelectorAll(selector)) : [];
        }

        function formatarMoeda(valor) {
            if (isNaN(valor) || valor === null || valor === '') {
                return '0,00';
            }
            return parseFloat(valor).toFixed(2).replace('.', ',');
        }

        function parseValor(valor) {
            if (!valor || valor === '') return 0;
            return parseFloat(valor.toString().replace(',', '.')) || 0;
        }

        function calcularValorTotalLista(storageKey) {
            try {
                // Garantir que estamos usando a chave correta
                const dadosSalvos = localStorage.getItem(storageKey);
                if (!dadosSalvos) {
                    return { total: 0, itens: 0 };
                }

                const dados = JSON.parse(dadosSalvos);
                if (!Array.isArray(dados) || dados.length === 0) {
                    return { total: 0, itens: 0 };
                }

                let total = 0;
                let itens = 0;

                // Calcular total e contagem de itens
                dados.forEach(item => {
                    const qtd = parseFloat(item.qtd) || 0;
                    const valor = parseFloat(item.valor) || 0;
                    const nome = (item.nome || '').trim();

                    // Considerar apenas itens que têm nome E valor > 0
                    // (itens completamente preenchidos)
                    if (!nome || valor <= 0) {
                        return; // Pula itens sem nome ou sem valor
                    }

                    let valorTotalItem = 0;

                    // Regra alinhada com listcompras (calcularTotalItem):
                    // - Se a quantidade tem parte decimal (não é inteiro), 
                    //   tratamos como peso (kg) e o total do item é igual ao valor unitário.
                    //   Exemplos: 0.354, 1.75, 2.5 (pesos em kg)
                    // - Caso contrário, é quantidade em unidades e fazemos qtd * valor.
                    //   Exemplos: 2, 3, 5 (unidades inteiras)
                    const isPeso = qtd > 0 && (qtd % 1 !== 0); // Tem parte decimal
                    
                    if (isPeso) {
                        valorTotalItem = valor;
                    } else {
                        valorTotalItem = qtd * valor;
                    }

                    if (!isNaN(valorTotalItem) && valorTotalItem > 0) {
                        total += valorTotalItem;
                        itens++; // Conta apenas itens com valor > 0
                    }
                });

                return { total, itens };
            } catch (e) {
                console.error('Erro ao calcular valor total da lista [' + storageKey + ']:', e);
                return { total: 0, itens: 0 };
            }
        }

        function obterNomesMercados() {
            try {
                const mercadosSalvos = localStorage.getItem('mercadosCadastrados');
                if (!mercadosSalvos) {
                    return {
                        mercado01: 'Mercado A',
                        mercado02: 'Mercado B',
                        mercado03: 'Mercado C'
                    };
                }

                const mercados = JSON.parse(mercadosSalvos);
                return {
                    mercado01: mercados.mercado01 || 'Mercado A',
                    mercado02: mercados.mercado02 || 'Mercado B',
                    mercado03: mercados.mercado03 || 'Mercado C'
                };
            } catch (e) {
                console.error('Erro ao obter nomes dos mercados:', e);
                return {
                    mercado01: 'Mercado A',
                    mercado02: 'Mercado B',
                    mercado03: 'Mercado C'
                };
            }
        }

        function atualizarCards() {
            const cardsSection = query('.cards-section');
            if (!cardsSection) return;

            // Obter nomes dos mercados
            const nomesMercados = obterNomesMercados();

            // Calcular valores totais de cada lista
            // IMPORTANTE: Garantir que estamos lendo as chaves corretas do localStorage
            const lista1 = calcularValorTotalLista('listaCompras');
            const lista2 = calcularValorTotalLista('listaCompras2');
            const lista3 = calcularValorTotalLista('listaCompras3');

            // Criar array com dados dos mercados
            const mercados = [
                {
                    key: '01',
                    nome: nomesMercados.mercado01,
                    total: lista1.total,
                    itens: lista1.itens,
                    rota: '/listcompras/'
                },
                {
                    key: '02',
                    nome: nomesMercados.mercado02,
                    total: lista2.total,
                    itens: lista2.itens,
                    rota: '/listcompras2/'
                },
                {
                    key: '03',
                    nome: nomesMercados.mercado03,
                    total: lista3.total,
                    itens: lista3.itens,
                    rota: '/listcompras3/'
                }
            ];

            // Filtrar apenas mercados que têm itens (total > 0 ou itens > 0)
            const mercadosComItens = mercados.filter(m => m.itens > 0);

            // Se não houver mercados com itens, mostrar todos com valor zero
            const mercadosParaExibir = mercadosComItens.length > 0 ? mercadosComItens : mercados;

            // Ordenar do menor para o maior valor
            mercadosParaExibir.sort((a, b) => {
                if (a.total !== b.total) {
                    return a.total - b.total;
                }
                // Se os valores forem iguais, ordenar por nome
                return a.nome.localeCompare(b.nome);
            });

            // Limpar cards existentes
            cardsSection.innerHTML = '';

            // Criar novos cards ordenados
            mercadosParaExibir.forEach((mercado, index) => {
                const isMelhorPreco = index === 0 && mercado.total > 0;

                const card = document.createElement('div');
                card.className = 'supermarket-card' + (isMelhorPreco ? ' card-best-price' : '');
                card.setAttribute('data-mercado', mercado.key);
                card.setAttribute('data-rota', mercado.rota);

                let cardHTML = '';
                if (isMelhorPreco) {
                    cardHTML += '<div class="best-price-badge">Melhor Preço</div>';
                }
                cardHTML += `
                    <div class="card-header">
                        <h3 class="card-title">${mercado.nome}</h3>
                    </div>
                    <div class="card-content">
                        <div class="price-info">
                            <span class="price-label">Total:</span>
                            <span class="price-value">R$ ${formatarMoeda(mercado.total)}</span>
                        </div>
                        <div class="items-info">
                            <span class="items-label">Itens:</span>
                            <span class="items-value">${mercado.itens}</span>
                        </div>
                    </div>
                `;

                card.innerHTML = cardHTML;
                cardsSection.appendChild(card);

                // Adicionar event listener ao card
                bind(card, 'click', function() {
                    if (window.app && window.app.views && window.app.views.main) {
                        // Usar clearPreviousHistory para remover a página cotfinal da pilha
                        window.app.views.main.router.navigate(mercado.rota, {
                            clearPreviousHistory: true
                        });
                    } else {
                        window.location.href = mercado.rota.replace('/', '') + '.html';
                    }
                });
            });
        }

        function init(page) {
            cleanup();
            state.pageEl = page && page.el ? page.el : document.querySelector('.page[data-name="cotfinal"]');
            if (!state.pageEl) return;

            // Atualizar cards com dados dos mercados e valores
            atualizarCards();

            // Event listener para o botão "Voltar ao Início"
            const btnVoltarInicio = query('#btn-voltar-inicio');
            if (btnVoltarInicio) {
                bind(btnVoltarInicio, 'click', function() {
                    if (window.app && window.app.views && window.app.views.main) {
                        window.app.views.main.router.navigate('/index/');
                    } else {
                        window.location.href = 'index.html';
                    }
                });
            }
        }

        function destroy() {
            cleanup();
            state.pageEl = null;
        }

        return {
            init: init,
            destroy: destroy,
        };
    }

    const controller = createCotFinalController();

    window.initCotFinalPage = controller.init;
    window.destroyCotFinalPage = controller.destroy;
})();
