(function () {
    'use strict';

    var cleanupHandlers = [];

    function cleanupListCompras3Page() {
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

    function initListCompras3Page(page) {
        cleanupListCompras3Page();

        var pageEl = page && page.el ? page.el : document.querySelector('.page[data-name="listcompras"]');
        if (!pageEl) return;

        var tbody = pageEl.querySelector('#lista-itens-body');
        var tabelaWrapper = pageEl.querySelector('.lc-tabela-wrapper');
        var btnAdicionar = pageEl.querySelector('#btn-adicionar-item');
        var btnSalvar = pageEl.querySelector('#btn-salvar-lista');
        var btnVoltar = pageEl.querySelector('#btn-voltar-inicio');
        var inputBusca = pageEl.querySelector('#input-buscar-item');
        var btnBuscar = pageEl.querySelector('#btn-buscar-item');
        var totalGeralValorEl = pageEl.querySelector('#lc-total-valor');
        var mercadoNomeSpan = pageEl.querySelector('.lc-mercado-nome span');
        var mercadoNumeroSpan = pageEl.querySelector('.lc-mercado-numero span');

        var itemIdCounter = 0;

        // Ajustar nome e número do mercado 3 com base no cadastro
        try {
            var mercadosSalvos = localStorage.getItem('mercadosCadastrados');
            if (mercadosSalvos) {
                var mercados = JSON.parse(mercadosSalvos);
                if (mercadoNomeSpan) {
                    mercadoNomeSpan.textContent = (mercados.mercado03 && mercados.mercado03.trim()) || 'Mercado 3';
                }
            } else if (mercadoNomeSpan) {
                mercadoNomeSpan.textContent = 'Mercado 3';
            }
        } catch (e) {
            console.error('Erro ao carregar nome do mercado 3:', e);
            if (mercadoNomeSpan) {
                mercadoNomeSpan.textContent = 'Mercado 3';
            }
        }
        if (mercadoNumeroSpan) {
            mercadoNumeroSpan.textContent = '3';
        }

        function calcularTotalItem(qtdInput, valorInput) {
            if (!valorInput) return 0;

            var qtdStr = qtdInput && qtdInput.value ? qtdInput.value.trim() : '';
            var valor = parseFloat(valorInput.value.replace(',', '.')) || 0;

            // Se a quantidade tiver vírgula/ponto, consideramos como peso (ex: 1,750 kg)
            // Nesse caso, o total do item é igual ao valor informado (não multiplica pela quantidade)
            if (qtdStr && /[.,]/.test(qtdStr)) {
                return valor;
            }

            // Para quantidades em unidades inteiras, multiplicar normalmente
            var qtd = parseFloat(qtdStr.replace(',', '.')) || 0;
            return qtd * valor;
        }

        function atualizarTotalGeral() {
            if (!tbody || !totalGeralValorEl) return;

            var linhas = tbody.querySelectorAll('.linha-item');
            var totalGeral = 0;

            linhas.forEach(function (tr) {
                var qtdInput = tr.querySelector('.item-qtd');
                var valorInput = tr.querySelector('.item-valor');

                totalGeral += calcularTotalItem(qtdInput, valorInput);
            });

            totalGeralValorEl.textContent = 'R$ ' + totalGeral.toFixed(2).replace('.', ',');
        }

        function atualizarContadorItens() {
            if (!tbody || !pageEl) return;

            var linhas = tbody.querySelectorAll('.linha-item');
            var contador = 0;

            linhas.forEach(function (tr) {
                var nomeInput = tr.querySelector('.item-nome');
                var nome = nomeInput && nomeInput.value ? nomeInput.value.trim() : '';
                if (nome) {
                    contador++;
                }
            });

            var contadorEl = pageEl.querySelector('#lc-contador-itens');
            if (contadorEl) {
                contadorEl.textContent = String(contador);
            }
        }

        function atualizarTotalLinha(tr) {
            if (!tr) return;
            var qtdInput = tr.querySelector('.item-qtd');
            var valorInput = tr.querySelector('.item-valor');
            var totalInput = tr.querySelector('.item-total');

            var total = calcularTotalItem(qtdInput, valorInput);

            if (totalInput) {
                // coluna V.Total exibida apenas com o valor numérico (sem símbolo de moeda)
                totalInput.value = total > 0 ? total.toFixed(2).replace('.', ',') : '';
            }

            atualizarTotalGeral();
        }

        function verificarItemDuplicado(nome, linhaAtual) {
            if (!tbody || !nome) return null;
            
            var nomeNormalizado = nome.trim().toLowerCase();
            if (!nomeNormalizado) return null;
            
            var linhas = tbody.querySelectorAll('.linha-item');
            
            for (var i = 0; i < linhas.length; i++) {
                var linha = linhas[i];
                // Ignora a linha atual
                if (linha === linhaAtual) continue;
                
                var nomeInput = linha.querySelector('.item-nome');
                if (nomeInput) {
                    var nomeExistente = nomeInput.value.trim().toLowerCase();
                    if (nomeExistente === nomeNormalizado) {
                        return linha;
                    }
                }
            }
            
            return null;
        }

        function criarLinhaItem(dados) {
            if (!tbody) return;

            var tr = document.createElement('tr');
            tr.className = 'linha-item';
            tr.dataset.id = String(++itemIdCounter);

            tr.innerHTML = ''
                + '<td class="col-nome">'
                + '  <input type="text" class="input-celula item-nome" placeholder="Nome do item" value="' + (dados && dados.nome ? dados.nome : '') + '">'
                + '</td>'
                + '<td class="col-qtd">'
                + '  <input type="text" class="input-celula item-qtd" placeholder="Qtd" value="' + (dados && dados.qtd != null ? dados.qtd : '') + '">'
                + '</td>'
                + '<td class="col-valor">'
                + '  <input type="text" class="input-celula item-valor" placeholder="0,00" value="' + (dados && dados.valor != null ? dados.valor : '') + '">'
                + '</td>'
                + '<td class="col-total">'
                + '  <input type="text" class="input-celula item-total total-input" placeholder="0,00" readonly>'
                + '</td>'
                + '<td class="col-excluir">'
                + '  <button type="button" class="btn-excluir-item" aria-label="Excluir item">'
                + '    <i class="mdi mdi-close-circle"></i>'
                + '  </button>'
                + '</td>';

            // Inserir sempre na primeira posição para que a nova linha fique visível no topo
            if (tbody.firstChild) {
                tbody.insertBefore(tr, tbody.firstChild);
            } else {
                tbody.appendChild(tr);
            }

            // Garantir que a nova linha fique visível na parte superior da área rolável
            if (tabelaWrapper) {
                tabelaWrapper.scrollTop = 0;
            }

            var nomeInput = tr.querySelector('.item-nome');
            var qtdInput = tr.querySelector('.item-qtd');
            var valorInput = tr.querySelector('.item-valor');
            var btnExcluir = tr.querySelector('.btn-excluir-item');

            var onQtdChange = function () {
                atualizarTotalLinha(tr);
            };
            var onExcluirClick = function () {
                // Diálogo de confirmação antes de excluir
                var confirmarExclusao = function() {
                    if (tbody && tr.parentNode === tbody) {
                        tbody.removeChild(tr);
                        atualizarTotalGeral();
                        atualizarContadorItens();
                    }
                    // Foca no botão Adicionar Item após exclusão ou cancelamento
                    if (btnAdicionar && typeof btnAdicionar.focus === 'function') {
                        setTimeout(function() {
                            btnAdicionar.focus();
                        }, 100);
                    }
                };
                
                if (typeof app !== 'undefined' && app.dialog) {
                    app.dialog.confirm(
                        'Tem certeza que deseja excluir este item?',
                        'Confirmar Exclusão',
                        function() {
                            // Sim - excluir
                            confirmarExclusao();
                        },
                        function() {
                            // Não - apenas focar no botão
                            if (btnAdicionar && typeof btnAdicionar.focus === 'function') {
                                setTimeout(function() {
                                    btnAdicionar.focus();
                                }, 100);
                            }
                        }
                    );
                } else {
                    // Fallback se não tiver Framework7
                    if (confirm('Tem certeza que deseja excluir este item?')) {
                        confirmarExclusao();
                    } else {
                        if (btnAdicionar && typeof btnAdicionar.focus === 'function') {
                            setTimeout(function() {
                                btnAdicionar.focus();
                            }, 100);
                        }
                    }
                }
            };

            bindEvent(qtdInput, 'input', onQtdChange);
            // onValorInput já chama atualizarTotalLinha, então não precisa de onValorChange separado
            bindEvent(btnExcluir, 'click', onExcluirClick);

            // Sanitizar entradas para evitar emojis ou caracteres inválidos
            var onNomeInput = function (e) {
                var v = e.target.value || '';
                // Permitir letras (com acento), números, espaço e alguns sinais simples
                v = v.replace(/[^0-9a-zA-ZáàâãéèêíìîóòôõúùûçÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ\s.,-]/g, '');
                e.target.value = v;
                // Atualiza contador sempre que o nome mudar
                atualizarContadorItens();
            };

            // Verificar duplicatas quando o usuário sair do campo nome
            var onNomeBlur = function (e) {
                var nomeDigitado = (e.target.value || '').trim();
                if (!nomeDigitado) return;
                
                var linhaDuplicada = verificarItemDuplicado(nomeDigitado, tr);
                if (linhaDuplicada) {
                    // Item já existe - mostra diálogo
                    var focarNoItemExistente = function() {
                        var qtdInputExistente = linhaDuplicada.querySelector('.item-qtd');
                        if (qtdInputExistente) {
                            // Remove a linha duplicada (a que estava sendo editada)
                            if (tbody && tr.parentNode === tbody) {
                                tbody.removeChild(tr);
                                atualizarTotalGeral();
                                atualizarContadorItens();
                            }
                            // Foca no campo Qtd do item existente
                            setTimeout(function() {
                                if (qtdInputExistente && typeof qtdInputExistente.focus === 'function') {
                                    qtdInputExistente.focus();
                                    if (typeof qtdInputExistente.select === 'function') {
                                        qtdInputExistente.select();
                                    }
                                }
                                // Rola a tabela para mostrar o item existente
                                if (linhaDuplicada.scrollIntoView) {
                                    linhaDuplicada.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }
                            }, 100);
                        }
                    };
                    
                    if (typeof app !== 'undefined' && app.dialog) {
                        app.dialog.alert(
                            'Este item já existe na lista.',
                            'Item Duplicado',
                            focarNoItemExistente
                        );
                    } else {
                        alert('Este item já existe na lista.');
                        focarNoItemExistente();
                    }
                }
            };
            
            var onQtdInput = function (e) {
                var input = e.target;
                var v = input.value || '';

                // Normaliza ponto para vírgula e remove caracteres inválidos
                v = v.replace(/\./g, ',');
                v = v.replace(/[^0-9,]/g, '');

                // Se não tiver nada, limpa o campo
                if (!v) {
                    input.value = '';
                    atualizarTotalLinha(tr);
                    return;
                }

                if (v.indexOf(',') !== -1) {
                    // Usuário digitou explicitamente vírgula (ex: 1,960)
                    var parts = v.split(',');
                    var intPart = (parts[0] || '').replace(/\D/g, '');
                    var fracPart = parts.slice(1).join('').replace(/\D/g, '');
                    // Limitar a 3 casas decimais para pesos em kg
                    if (fracPart.length > 3) {
                        fracPart = fracPart.slice(0, 3);
                    }
                    input.value = intPart + ',' + fracPart;
                } else {
                    // Sem vírgula: aplicar regra automática
                    var digits = v.replace(/\D/g, '');

                    if (!digits) {
                        input.value = '';
                        atualizarTotalLinha(tr);
                        return;
                    }

                    // Se começa com 0 e tem mais de 1 dígito,
                    // interpretamos como peso em kg com 3 casas decimais (0354 -> 0,354)
                    if (digits[0] === '0' && digits.length > 1) {
                        var decimais = digits.slice(1, 4); // até 3 dígitos
                        input.value = '0,' + decimais;
                    } else {
                        // Quantidade inteira em unidades
                        input.value = digits;
                    }
                }

                atualizarTotalLinha(tr);
            };
            var onValorInput = function (e) {
                var input = e.target;
                var v = input.value || '';
                
                // Salva a posição do cursor antes da formatação
                var cursorPos = input.selectionStart || 0;
                var originalLength = v.length;
                
                // mantém apenas dígitos (remove tudo que não é número)
                var digits = v.replace(/\D/g, '');
                
                // Remove zeros à esquerda apenas se houver mais de 2 dígitos
                // Isso preserva valores como 0,05 (digits = "05") ou 0,50 (digits = "50")
                if (digits.length > 2) {
                    var originalDigits = digits;
                    digits = digits.replace(/^0+/, '');
                    // Se removeu tudo, mantém pelo menos um zero
                    if (digits === '') {
                        digits = '0';
                    }
                }

                // formata sempre como valor monetário brasileiro (centavos = 2 últimas casas)
                var formattedValue = '';
                if (digits.length === 0) {
                    formattedValue = '';
                } else if (digits.length === 1) {
                    formattedValue = '0,0' + digits;
                } else if (digits.length === 2) {
                    formattedValue = '0,' + digits;
                } else {
                    formattedValue = digits.slice(0, -2) + ',' + digits.slice(-2);
                }
                
                // Aplica a formatação
                if (input.value !== formattedValue) {
                    input.value = formattedValue;
                    
                    // Ajusta a posição do cursor após a formatação
                    var newCursorPos = formattedValue.length;
                    if (cursorPos < originalLength && cursorPos > 0) {
                        // Calcula quantos dígitos havia antes da posição do cursor
                        var digitsBeforeCursor = v.substring(0, cursorPos).replace(/\D/g, '').length;
                        // Encontra a posição correspondente no valor formatado
                        var digitCount = 0;
                        for (var i = 0; i < formattedValue.length; i++) {
                            if (/\d/.test(formattedValue[i])) {
                                digitCount++;
                                if (digitCount > digitsBeforeCursor) {
                                    newCursorPos = i;
                                    break;
                                }
                            }
                        }
                    }
                    
                    // Restaura a posição do cursor
                    if (input.setSelectionRange) {
                        setTimeout(function() {
                            input.setSelectionRange(newCursorPos, newCursorPos);
                        }, 0);
                    }
                }
                
                // Atualiza o total após a formatação
                atualizarTotalLinha(tr);
            };

            if (nomeInput) {
                bindEvent(nomeInput, 'input', onNomeInput);
                bindEvent(nomeInput, 'blur', onNomeBlur);
            }
            if (qtdInput) bindEvent(qtdInput, 'input', onQtdInput);
            if (valorInput) bindEvent(valorInput, 'input', onValorInput);

            // Posicionar cursor automaticamente na primeira coluna da nova linha
            if (nomeInput) {
                nomeInput.focus();
                if (typeof nomeInput.setSelectionRange === 'function') {
                    var len = nomeInput.value.length;
                    nomeInput.setSelectionRange(len, len);
                }
            }

            if (dados) {
                atualizarTotalLinha(tr);
            } else {
                atualizarTotalGeral();
            }
            atualizarContadorItens();
        }

        function salvarLista() {
            if (!tbody) return;

            var linhas = tbody.querySelectorAll('.linha-item');
            var itens = [];

            linhas.forEach(function (tr) {
                var nomeInput = tr.querySelector('.item-nome');
                var qtdInput = tr.querySelector('.item-qtd');
                var valorInput = tr.querySelector('.item-valor');

                var nome = (nomeInput && nomeInput.value) ? nomeInput.value.trim() : '';
                var qtdValor = (qtdInput && qtdInput.value) ? qtdInput.value.trim() : '';
                var precoValor = (valorInput && valorInput.value) ? valorInput.value.trim() : '';

                // Ignora linhas completamente vazias
                if (!nome && !qtdValor && !precoValor) {
                    return;
                }

                // Converte valores para números (tratando vírgula como separador decimal)
                var qtd = 0;
                if (qtdValor) {
                    qtd = parseFloat(qtdValor.replace(',', '.')) || 0;
                }

                var valor = 0;
                if (precoValor) {
                    valor = parseFloat(precoValor.replace(',', '.')) || 0;
                }

                itens.push({
                    nome: nome || '',
                    qtd: qtd,
                    valor: valor
                });
            });

            try {
                localStorage.setItem('listaCompras3', JSON.stringify(itens));
                if (typeof app !== 'undefined' && app.dialog) {
                    app.dialog.alert('Lista de compras salva com sucesso!', 'Sucesso');
                } else {
                    alert('Lista de compras salva com sucesso!');
                }
            } catch (e) {
                console.error('Erro ao salvar lista de compras:', e);
                if (typeof app !== 'undefined' && app.dialog) {
                    app.dialog.alert('Erro ao salvar lista de compras. Tente novamente.', 'Erro');
                } else {
                    alert('Erro ao salvar lista de compras. Tente novamente.');
                }
            }
        }

        function carregarLista() {
            if (!tbody) return;
            
            tbody.innerHTML = '';
            
            try {
                var dadosSalvos = localStorage.getItem('listaCompras3');
                var itens = null;

                if (dadosSalvos) {
                    itens = JSON.parse(dadosSalvos);
                }

                // Ler sempre a lista base (mercado 1) para garantir que novos itens
                // sejam replicados com nome e quantidade
                var dadosBase = localStorage.getItem('listaCompras');
                var itensBase = null;
                if (dadosBase) {
                    itensBase = JSON.parse(dadosBase);
                }

                // Se ainda não houver lista específica para o mercado 3,
                // usar a lista principal (listaCompras) apenas com nome e quantidade
                if (!itens || !Array.isArray(itens) || itens.length === 0) {
                    if (Array.isArray(itensBase) && itensBase.length > 0) {
                        itens = itensBase.map(function (item) {
                            return {
                                nome: item.nome || '',
                                qtd: item.qtd || 0,
                                valor: 0
                            };
                        });
                    }
                } else if (Array.isArray(itensBase) && itensBase.length > 0) {
                    // Já existe lista para o mercado 3; garantir que novos itens do mercado 1
                    // apareçam aqui também (sem sobrescrever preços existentes)
                    itensBase.forEach(function (baseItem) {
                        var baseNome = (baseItem.nome || '').trim().toLowerCase();
                        if (!baseNome) return;

                        var jaExiste = itens.some(function (it) {
                            var nomeIt = (it.nome || '').trim().toLowerCase();
                            return nomeIt === baseNome;
                        });

                        if (!jaExiste) {
                            itens.push({
                                nome: baseItem.nome || '',
                                qtd: baseItem.qtd || 0,
                                valor: 0
                            });
                        }
                    });
                }

                if (itens && Array.isArray(itens) && itens.length > 0) {
                    // Carrega os itens na ordem inversa para manter a ordem original
                    // (já que criarLinhaItem sempre insere no início)
                    for (var i = itens.length - 1; i >= 0; i--) {
                        var item = itens[i];
                        
                        // Formata o valor de volta para o formato brasileiro (com vírgula)
                        var valorFormatado = '';
                        if (item.valor != null && item.valor !== '' && item.valor !== 0) {
                            var valorNum = parseFloat(item.valor) || 0;
                            if (valorNum > 0) {
                                valorFormatado = valorNum.toFixed(2).replace('.', ',');
                            }
                        }
                        
                        // Formata a quantidade (só mostra se for maior que 0)
                        var qtdFormatada = '';
                        if (item.qtd != null && item.qtd !== '' && item.qtd !== 0) {
                            var qtdNum = parseFloat(item.qtd) || 0;
                            if (qtdNum > 0) {
                                qtdFormatada = qtdNum;
                            }
                        }
                        
                        criarLinhaItem({
                            nome: item.nome || '',
                            qtd: qtdFormatada,
                            valor: valorFormatado
                        });
                    }
                } else {
                    // Se não houver itens em nenhuma fonte, cria uma linha vazia
                    criarLinhaItem();
                }
            } catch (e) {
                console.error('Erro ao carregar lista de compras:', e);
                // Em caso de erro, cria uma linha vazia
                criarLinhaItem();
            }
            
            atualizarTotalGeral();
            atualizarContadorItens();
        }

        function buscarItem() {
            if (!tbody || !inputBusca) return;

            var termoOriginal = inputBusca.value.trim();
            var termo = termoOriginal.toLowerCase();
            var linhas = Array.prototype.slice.call(tbody.querySelectorAll('.linha-item'));

            linhas.forEach(function (tr) {
                tr.classList.remove('item-encontrado');
            });

            if (!termo) {
                return;
            }

            var encontrada = linhas.find(function (tr) {
                var nomeInput = tr.querySelector('.item-nome');
                var nome = nomeInput && nomeInput.value ? nomeInput.value.toLowerCase() : '';
                return nome.indexOf(termo) !== -1;
            });

            if (encontrada) {
                // Item encontrado - destaca e foca
                encontrada.classList.add('item-encontrado');
                var nomeInput = encontrada.querySelector('.item-nome');
                if (nomeInput && typeof nomeInput.focus === 'function') {
                    nomeInput.focus();
                }
                if (typeof encontrada.scrollIntoView === 'function') {
                    encontrada.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } else {
                // Item não encontrado - pergunta se deseja adicionar
                var adicionarItem = function() {
                    // Cria nova linha com o nome pré-preenchido
                    criarLinhaItem({ nome: termoOriginal });
                    // Limpa o input de busca
                    if (inputBusca) {
                        inputBusca.value = '';
                    }
                };
                
                var cancelarBusca = function() {
                    // Limpa o input e foca nele
                    if (inputBusca) {
                        inputBusca.value = '';
                        if (typeof inputBusca.focus === 'function') {
                            setTimeout(function() {
                                inputBusca.focus();
                            }, 100);
                        }
                    }
                };
                
                if (typeof app !== 'undefined' && app.dialog) {
                    app.dialog.confirm(
                        'Item não encontrado. Deseja adicionar à lista?',
                        'Atenção',
                        function() {
                            // Sim - adicionar
                            adicionarItem();
                        },
                        function() {
                            // Não - limpar e focar no input
                            cancelarBusca();
                        }
                    );
                } else {
                    // Fallback se não tiver Framework7
                    if (confirm('Item não encontrado. Deseja adicionar à lista?')) {
                        adicionarItem();
                    } else {
                        cancelarBusca();
                    }
                }
            }
        }

        function voltarInicio() {
            if (typeof app !== 'undefined' && app.views && app.views.main) {
                app.views.main.router.navigate('/index/');
            } else {
                window.location.href = 'index.html';
            }
        }

        if (btnAdicionar) {
            bindEvent(btnAdicionar, 'click', function () {
                criarLinhaItem();
            });
        }

        if (btnSalvar) {
            bindEvent(btnSalvar, 'click', salvarLista);
        }

        if (btnVoltar) {
            bindEvent(btnVoltar, 'click', voltarInicio);
        }

        if (btnBuscar) {
            bindEvent(btnBuscar, 'click', buscarItem);
        }

        if (inputBusca) {
            // Impedir emojis/caracteres inválidos no campo de busca
            bindEvent(inputBusca, 'input', function (e) {
                var v = e.target.value || '';
                v = v.replace(/[^0-9a-zA-ZáàâãéèêíìîóòôõúùûçÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ\s.,-]/g, '');
                e.target.value = v;
            });

            bindEvent(inputBusca, 'keydown', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    buscarItem();
                }
            });
        }

        carregarLista();
    }

    window.initListCompras3Page = initListCompras3Page;
    window.destroyListCompras3Page = cleanupListCompras3Page;
})();


