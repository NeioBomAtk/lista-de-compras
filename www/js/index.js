// Script da página index (login)
(function() {
    'use strict';

    const STORAGE_KEYS = {
        nome: 'sessionUsuarioNome',
        data: 'sessionDataCotacao',
    };
    const DROPDOWN_DEFAULTS = ['Mercado 1', 'Mercado 2', 'Mercado 3'];

    function salvarEstadoForm(nome, data) {
        try {
            if (nome !== undefined) {
                if (nome && nome.trim() !== '') {
                    sessionStorage.setItem(STORAGE_KEYS.nome, nome);
                } else {
                    sessionStorage.removeItem(STORAGE_KEYS.nome);
                }
            }
            if (data !== undefined) {
                if (data && data.trim() !== '') {
                    sessionStorage.setItem(STORAGE_KEYS.data, data);
                } else {
                    sessionStorage.removeItem(STORAGE_KEYS.data);
                }
            }
        } catch (e) {
            console.warn('Não foi possível salvar estado da página inicial.', e);
        }
    }

    function carregarEstadoForm() {
        try {
            return {
                nome: sessionStorage.getItem(STORAGE_KEYS.nome) || '',
                data: sessionStorage.getItem(STORAGE_KEYS.data) || '',
            };
        } catch (e) {
            console.warn('Não foi possível carregar estado da página inicial.', e);
            return { nome: '', data: '' };
        }
    }

    let dropdownDocumentHandler = null;

    function detachDropdownHandler() {
        if (dropdownDocumentHandler) {
            document.removeEventListener('click', dropdownDocumentHandler);
            dropdownDocumentHandler = null;
        }
    }

    window.destroyIndexPage = function destroyIndexPage() {
        detachDropdownHandler();
    };

    window.initIndexPage = function initIndexPage(page) {
        detachDropdownHandler();

        const pageEl = page && page.el ? page.el : document;

        // Função para validar campos obrigatórios
        function validarCampos() {
            const neiInput = pageEl.querySelector('#nei-input');
            const dateInput = pageEl.querySelector('#date-input');
            
            const nome = neiInput ? neiInput.value.trim() : '';
            const data = dateInput ? dateInput.value.trim() : '';
            
            if (!nome || !data) {
                let mensagem = 'Por favor, preencha ';
                const campos = [];
                if (!nome) campos.push('o nome');
                if (!data) campos.push('a data');
                
                if (campos.length === 2) {
                    mensagem += 'o nome e a data';
                } else {
                    mensagem += campos[0];
                }
                
                if (typeof app !== 'undefined' && app.dialog) {
                    app.dialog.alert(mensagem, 'Atenção');
                } else {
                    alert(mensagem);
                }
                return false;
            }
            return true;
        }

        // Validação do input do nome - nome e sobrenome (permite artigos como "do", "da", "dos", "das")
        const neiInput = pageEl.querySelector('#nei-input');
        if (neiInput) {
            const estadoInicial = carregarEstadoForm();
            if (estadoInicial.nome) {
                neiInput.value = estadoInicial.nome;
            }
            // Lista de artigos permitidos
            const artigos = ['do', 'da', 'dos', 'das', 'de'];
            
            function processarNome(value) {
                // Remover qualquer caractere que não seja letra (incluindo acentos) ou espaço
                value = value.replace(/[^a-zA-ZáàâãéèêíìîóòôõúùûçÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ\s]/g, '');
                
                // Remover múltiplos espaços consecutivos, mantendo apenas um espaço
                value = value.replace(/\s{2,}/g, ' ');
                
                // Preservar espaço no final se existir
                const hasTrailingSpace = value.endsWith(' ');
                
                // Dividir em palavras
                let words = value.trim().split(/\s+/).filter(word => word.length > 0);
                
                // Verificar se tem artigo
                let temArtigo = false;
                if (words.length > 0) {
                    temArtigo = words.some(word => artigos.includes(word.toLowerCase()));
                }
                
                // Permitir 1 palavra (apenas primeiro nome) OU 2 palavras (nome e sobrenome) OU 3 com artigo
                const maxPalavras = temArtigo ? 3 : 2;
                
                // Limitar palavras apenas se exceder o máximo
                if (words.length > maxPalavras) {
                    words = words.slice(0, maxPalavras);
                }
                
                // Capitalizar primeira letra de cada palavra (artigos em minúsculo)
                let processedValue = '';
                if (words.length > 0) {
                    processedValue = words
                        .map((word, index) => {
                            const wordLower = word.toLowerCase();
                            // Artigos ficam em minúsculo, exceto se for a primeira palavra
                            if (artigos.includes(wordLower) && index > 0) {
                                return wordLower;
                            }
                            return wordLower.charAt(0).toUpperCase() + wordLower.slice(1);
                        })
                        .join(' ');
                    
                    // Adicionar espaço no final se estava digitando e ainda não atingiu o máximo
                    if (hasTrailingSpace && words.length < maxPalavras) {
                        processedValue += ' ';
                    }
                } else {
                    processedValue = '';
                }
                
                return processedValue;
            }
            
            let isProcessing = false;
            neiInput.addEventListener('input', function(e) {
                if (isProcessing) return;
                
                isProcessing = true;
                const cursorPos = e.target.selectionStart;
                const oldValue = e.target.value;
                const newValue = processarNome(e.target.value);
                
                // Só atualizar se o valor realmente mudou
                if (oldValue !== newValue) {
                    e.target.value = newValue;
                    
                    // Calcular nova posição do cursor
                    let newCursorPos = cursorPos;
                    const lengthDiff = newValue.length - oldValue.length;
                    
                    // Se o texto foi modificado, ajustar cursor
                    if (lengthDiff !== 0) {
                        // Se estamos no final do texto e adicionamos algo, manter no final
                        if (cursorPos === oldValue.length && lengthDiff > 0) {
                            newCursorPos = newValue.length;
                        } else {
                            // Caso contrário, ajustar proporcionalmente
                            newCursorPos = Math.max(0, Math.min(newValue.length, cursorPos + lengthDiff));
                        }
                    }
                    
                    // Usar requestAnimationFrame para garantir que o DOM foi atualizado
                    requestAnimationFrame(() => {
                        e.target.setSelectionRange(newCursorPos, newCursorPos);
                        isProcessing = false;
                        salvarEstadoForm(e.target.value, undefined);
                    });
                } else {
                    isProcessing = false;
                }
            });

            // Prevenir colar texto com caracteres inválidos
            neiInput.addEventListener('paste', function(e) {
                e.preventDefault();
                const pastedText = (e.clipboardData || window.clipboardData).getData('text');
                const cleanText = processarNome(pastedText);
                neiInput.value = cleanText;
                salvarEstadoForm(neiInput.value, undefined);
            });

            // Bloquear apenas teclas numéricas e especiais (não bloquear espaços)
            neiInput.addEventListener('keydown', function(e) {
                // Permitir teclas de controle (backspace, delete, tab, espaço, etc)
                if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab' || e.key === ' ' ||
                    e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || 
                    e.key === 'ArrowDown' || e.key === 'Home' || e.key === 'End' ||
                    (e.ctrlKey && (e.key === 'a' || e.key === 'c' || e.key === 'v' || e.key === 'x'))) {
                    return;
                }
                
                // Permitir apenas letras (espaço já foi permitido acima)
                if (!/^[a-zA-ZáàâãéèêíìîóòôõúùûçÁÀÂÃÉÈÊÍÌÎÓÒÔÕÚÙÛÇ]$/.test(e.key)) {
                    e.preventDefault();
                }
            });

            neiInput.addEventListener('blur', function() {
                salvarEstadoForm(neiInput.value, undefined);
            });
        }

        // Botão Cadastrar Mercados
        const btnCadastrar = pageEl.querySelector('#btn-cadastrar');
        if (btnCadastrar) {
            btnCadastrar.addEventListener('click', function() {
                // Validar campos antes de navegar
                if (!validarCampos()) {
                    return;
                }
                
                // Navegar para página de cadastro de mercados
                if (typeof app !== 'undefined' && app.views && app.views.main) {
                    app.views.main.router.navigate('/cadmercado/');
                }
            });
        }

        // Botão Entrar com dropdown
        const btnEntrar = pageEl.querySelector('#btn-entrar');
        const dropdown = pageEl.querySelector('#mercados-dropdown');
        const entrarArrow = pageEl.querySelector('#entrar-arrow');
        const dropdownItems = pageEl.querySelectorAll('.dropdown-item');
        
        // Carregar nomes dos mercados do localStorage
        function aplicarNomesDefault() {
            dropdownItems.forEach(function(item, index) {
                if (item) {
                    item.textContent = DROPDOWN_DEFAULTS[index] || '';
                }
            });
        }

        function carregarNomesMercados() {
            aplicarNomesDefault();

            const mercadosSalvos = localStorage.getItem('mercadosCadastrados');
            if (!mercadosSalvos) {
                return;
            }

            try {
                const mercados = JSON.parse(mercadosSalvos);
                
                if (dropdownItems[0] && mercados.mercado01) {
                    dropdownItems[0].textContent = mercados.mercado01 || DROPDOWN_DEFAULTS[0];
                }
                if (dropdownItems[1] && mercados.mercado02) {
                    dropdownItems[1].textContent = mercados.mercado02 || DROPDOWN_DEFAULTS[1];
                }
                if (dropdownItems[2] && mercados.mercado03) {
                    dropdownItems[2].textContent = mercados.mercado03 || DROPDOWN_DEFAULTS[2];
                }
            } catch (e) {
                console.error('Erro ao carregar nomes dos mercados:', e);
            }
        }
        
        // Carregar nomes ao inicializar
        carregarNomesMercados();
        
        if (btnEntrar && dropdown) {
            // Toggle dropdown ao clicar no botão
            btnEntrar.addEventListener('click', function(e) {
                e.stopPropagation();
                
                // Validar campos antes de abrir dropdown
                if (!validarCampos()) {
                    return;
                }
                
                // Toggle dropdown
                dropdown.classList.toggle('show');
                if (entrarArrow) {
                    entrarArrow.classList.toggle('rotated');
                }
            });
            
            // Fechar dropdown ao clicar fora
            dropdownDocumentHandler = function(e) {
                if (!btnEntrar.contains(e.target) && !dropdown.contains(e.target)) {
                    dropdown.classList.remove('show');
                    if (entrarArrow) {
                        entrarArrow.classList.remove('rotated');
                    }
                }
            };
            document.addEventListener('click', dropdownDocumentHandler);
            
            // Navegar ao clicar em um item do dropdown
            dropdownItems.forEach(function(item) {
                item.addEventListener('click', function() {
                    const mercado = this.getAttribute('data-mercado');
                    
                    // Fechar dropdown
                    dropdown.classList.remove('show');
                    if (entrarArrow) {
                        entrarArrow.classList.remove('rotated');
                    }
                    
                    // Navegar para a página correspondente
                    if (typeof app !== 'undefined' && app.views && app.views.main) {
                        if (mercado === '1') {
                            app.views.main.router.navigate('/listcompras/');
                        } else if (mercado === '2') {
                            app.views.main.router.navigate('/listcompras2/');
                        } else if (mercado === '3') {
                            app.views.main.router.navigate('/listcompras3/');
                        }
                    }
                });
            });
        }

        // Botão Resultado da Cotação
        const btnResultado = pageEl.querySelector('#btn-resultado');
        if (btnResultado) {
            btnResultado.addEventListener('click', function () {
                if (!validarCampos()) {
                    return;
                }
                if (typeof app !== 'undefined' && app.views && app.views.main) {
                    app.views.main.router.navigate('/cotfinal/');
                }
            });
        }

        // Gerenciar placeholder do input de data
        const dateInput = pageEl.querySelector('#date-input');
        const dateInputWrapper = dateInput ? dateInput.closest('.date-input-wrapper') : null;
        
        function updateDatePlaceholder() {
            if (dateInput && dateInputWrapper) {
                if (dateInput.value && dateInput.value.trim() !== '') {
                    dateInputWrapper.classList.add('has-value');
                } else {
                    dateInputWrapper.classList.remove('has-value');
                }
            }
        }
        
        if (dateInput) {
            const estadoInicial = carregarEstadoForm();
            if (estadoInicial.data) {
                dateInput.value = estadoInicial.data;
            }
            // Garantir que o campo comece sem a classe has-value
            if (dateInputWrapper) {
                dateInputWrapper.classList.remove('has-value');
            }
            
            // Verificar estado inicial após um pequeno delay para garantir que o DOM está pronto
            setTimeout(updateDatePlaceholder, 100);
            
            // Atualizar quando o valor mudar
            const atualizarData = function() {
                updateDatePlaceholder();
                salvarEstadoForm(undefined, dateInput.value);
            };
            dateInput.addEventListener('change', atualizarData);
            dateInput.addEventListener('input', atualizarData);
            dateInput.addEventListener('blur', atualizarData);
        }

        // Botão Limpar Dados
        const btnLimpar = pageEl.querySelector('#btn-limpar');
        if (btnLimpar) {
            btnLimpar.addEventListener('click', function() {
                const neiInputField = pageEl.querySelector('#nei-input');
                const dateInputField = pageEl.querySelector('#date-input');
                
                if (neiInputField) neiInputField.value = '';
                if (dateInputField) {
                    dateInputField.value = '';
                    updateDatePlaceholder();
                }
                salvarEstadoForm('', '');

                localStorage.removeItem('mercadosCadastrados');
                carregarNomesMercados();
            });
        }

        // Botão Sair
        const btnSair = pageEl.querySelector('#btn-sair');
        if (btnSair) {
            btnSair.addEventListener('click', function() {
                if (typeof app !== 'undefined' && app.dialog) {
                    app.dialog.confirm('Deseja realmente sair do aplicativo?', 'Sair', function() {
                        if (typeof navigator !== 'undefined' && navigator.app) {
                            navigator.app.exitApp();
                        } else {
                            // Para testes no navegador
                            window.close();
                        }
                    });
                } else {
                    if (confirm('Deseja realmente sair do aplicativo?')) {
                        if (typeof navigator !== 'undefined' && navigator.app) {
                            navigator.app.exitApp();
                        } else {
                            window.close();
                        }
                    }
                }
            });
        }
    };
})();