//INICIALIZAÇÃO DO F7 QUANDO DISPOSITIVO ESTÁ PRONTO
document.addEventListener('deviceready', onDeviceReady, false);
var app = new Framework7({
  // App root element
  el: '#app',
  // App Name
  name: 'Atenção',
  // App id
  id: 'com.myapp.test',
  // Enable swipe panel
  panel: {
    swipe: true,
  },
  dialog: {
    buttonOk: 'Sim',
    buttonCancel: 'Não',
    title: '',
  },
  // Add default routes
  routes: [
    {
      path: '/index/',
      url: 'index.html',
      animate: false,
      on: {
		pageBeforeIn: function (event, page) {
		},
		pageAfterIn: function (event, page) {
		},
		pageInit: function (event, page) {
			function startIndexPage() {
				if (typeof initIndexPage === 'function') {
					initIndexPage(page);
				}
			}

			if (!window.indexScriptLoaded) {
				var script = document.createElement('script');
				script.type = 'text/javascript';
				script.src = 'js/index.js';
				script.onload = function() {
					window.indexScriptLoaded = true;
					startIndexPage();
				};
				document.body.appendChild(script);
			} else {
				startIndexPage();
			}
		},
		pageBeforeRemove: function (event, page) {
			if (typeof destroyIndexPage === 'function') {
				destroyIndexPage(page);
			}
		},
	  }
    },
    {
      path: '/link2/',
      url: 'link2.html',
      animate: false,
	  on: {
		pageBeforeIn: function (event, page) {
		// fazer algo antes da página ser exibida
		},
		pageAfterIn: function (event, page) {
		// fazer algo depois da página ser exibida
		},
		pageInit: function (event, page) {
		// fazer algo quando a página for inicializada
		},
		pageBeforeRemove: function (event, page) {
		// fazer algo antes da página ser removida do DOM
		},
	  }
    },
    {
      path: '/link3/',
      url: 'link3.html',
      animate: false,
	  on: {
		pageBeforeIn: function (event, page) {
		// fazer algo antes da página ser exibida
		},
		pageAfterIn: function (event, page) {
		// fazer algo depois da página ser exibida
		},
		pageInit: function (event, page) {
		// fazer algo quando a página for inicializada
		},
		pageBeforeRemove: function (event, page) {
		// fazer algo antes da página ser removida do DOM
		},
	  }
    },
    {
      path: '/cadmercado/',
      url: 'cadmercado.html',
      animate: false,
	  on: {
		pageBeforeIn: function (event, page) {
		// fazer algo antes da página ser exibida
		},
		pageAfterIn: function (event, page) {
		// fazer algo depois da página ser exibida
		},
		pageInit: function (event, page) {
		// fazer algo quando a página for inicializada
		// Carregar script da página dinamicamente se ainda não foi carregado
		function initCadMercado() {
			if (typeof initCadMercadoPage === 'function') {
				try {
					initCadMercadoPage(page);
				} catch (e) {
					console.error('Erro ao inicializar cadmercado:', e);
				}
			}
		}
		
		if (!window.cadmercadoScriptLoaded) {
			var script = document.createElement('script');
			script.type = 'text/javascript';
			script.src = 'js/cadmercado.js';
			script.onerror = function() {
				console.error('Erro ao carregar script cadmercado.js');
				window.cadmercadoScriptLoaded = false;
			};
			script.onload = function() {
				window.cadmercadoScriptLoaded = true;
				setTimeout(function() {
					initCadMercado();
				}, 50);
			};
			document.body.appendChild(script);
		} else {
			initCadMercado();
		}
		},
		pageBeforeRemove: function (event, page) {
		if (typeof destroyCadMercadoPage === 'function') {
			destroyCadMercadoPage(page);
		}
		},
	  }
    },
    {
      path: '/listcompras/',
      url: 'listcompras.html',
      animate: false,
	  on: {
		pageBeforeIn: function (event, page) {
		// fazer algo antes da página ser exibida
		},
		pageAfterIn: function (event, page) {
		// fazer algo depois da página ser exibida
		},
		pageInit: function (event, page) {
		// fazer algo quando a página for inicializada
		// Carregar script da página dinamicamente se ainda não foi carregado
		function initListCompras() {
			if (typeof initListComprasPage === 'function') {
				try {
					initListComprasPage(page);
				} catch (e) {
					console.error('Erro ao inicializar listcompras:', e);
				}
			}
		}
		
		if (!window.listcomprasScriptLoaded) {
			var script = document.createElement('script');
			script.type = 'text/javascript';
			script.src = 'js/listcompras.js';
			script.onerror = function() {
				console.error('Erro ao carregar script listcompras.js');
				window.listcomprasScriptLoaded = false;
			};
			script.onload = function() {
				window.listcomprasScriptLoaded = true;
				// Aguardar um pouco para garantir que o script foi totalmente carregado
				setTimeout(function() {
					initListCompras();
				}, 50);
			};
			document.body.appendChild(script);
		} else {
			// Script já foi carregado, apenas inicializar
			initListCompras();
		}
		},
		pageBeforeRemove: function (event, page) {
		if (typeof destroyListComprasPage === 'function') {
			destroyListComprasPage(page);
		}
		},
	  }
    },
    {
      path: '/listcompras2/',
      url: 'listcompras2.html',
      animate: false,
	  on: {
		pageBeforeIn: function (event, page) {
		},
		pageAfterIn: function (event, page) {
		},
		pageInit: function (event, page) {
		function initListCompras2() {
			if (typeof initListCompras2Page === 'function') {
				try {
					initListCompras2Page(page);
				} catch (e) {
					console.error('Erro ao inicializar listcompras2:', e);
				}
			}
		}
		
		if (!window.listcompras2ScriptLoaded) {
			var script = document.createElement('script');
			script.type = 'text/javascript';
			script.src = 'js/listcompras2.js';
			script.onerror = function() {
				console.error('Erro ao carregar script listcompras2.js');
				window.listcompras2ScriptLoaded = false;
			};
			script.onload = function() {
				window.listcompras2ScriptLoaded = true;
				setTimeout(function() {
					initListCompras2();
				}, 50);
			};
			document.body.appendChild(script);
		} else {
			initListCompras2();
		}
		},
		pageBeforeRemove: function (event, page) {
		if (typeof destroyListCompras2Page === 'function') {
			destroyListCompras2Page(page);
		}
		},
	  }
    },
    {
      path: '/listcompras3/',
      url: 'listcompras3.html',
      animate: false,
	  on: {
		pageBeforeIn: function (event, page) {
		},
		pageAfterIn: function (event, page) {
		},
		pageInit: function (event, page) {
		function initListCompras3() {
			if (typeof initListCompras3Page === 'function') {
				try {
					initListCompras3Page(page);
				} catch (e) {
					console.error('Erro ao inicializar listcompras3:', e);
				}
			}
		}
		
		if (!window.listcompras3ScriptLoaded) {
			var script = document.createElement('script');
			script.type = 'text/javascript';
			script.src = 'js/listcompras3.js';
			script.onerror = function() {
				console.error('Erro ao carregar script listcompras3.js');
				window.listcompras3ScriptLoaded = false;
			};
			script.onload = function() {
				window.listcompras3ScriptLoaded = true;
				setTimeout(function() {
					initListCompras3();
				}, 50);
			};
			document.body.appendChild(script);
		} else {
			initListCompras3();
		}
		},
		pageBeforeRemove: function (event, page) {
		if (typeof destroyListCompras3Page === 'function') {
			destroyListCompras3Page(page);
		}
		},
	  }
    },
    {
      path: '/cotfinal/',
      url: 'cotfinal.html',
      animate: false,
	  on: {
		pageBeforeIn: function (event, page) {
		},
		pageAfterIn: function (event, page) {
		// Atualizar cards quando a página for exibida para garantir dados atualizados
		if (typeof initCotFinalPage === 'function') {
			try {
				initCotFinalPage(page);
			} catch (e) {
				console.error('Erro ao atualizar cotfinal:', e);
			}
		}
		},
		pageInit: function (event, page) {
		function initCotFinal() {
			if (typeof initCotFinalPage === 'function') {
				try {
					initCotFinalPage(page);
				} catch (e) {
					console.error('Erro ao inicializar cotfinal:', e);
				}
			}
		}
		
		if (!window.cotfinalScriptLoaded) {
			var script = document.createElement('script');
			script.type = 'text/javascript';
			script.src = 'js/cotfinal.js';
			script.onerror = function() {
				console.error('Erro ao carregar script cotfinal.js');
				window.cotfinalScriptLoaded = false;
			};
			script.onload = function() {
				window.cotfinalScriptLoaded = true;
				setTimeout(function() {
					initCotFinal();
				}, 50);
			};
			document.body.appendChild(script);
		} else {
			initCotFinal();
		}
		},
		pageBeforeRemove: function (event, page) {
			if (typeof destroyCotFinalPage === 'function') {
				destroyCotFinalPage(page);
			}
		},
	  }
    },
  ],
  // ... other parameters
});

//Para testes direto no navegador
var mainView = app.views.create('.view-main', { url: '/index/' });

//EVENTO PARA SABER O ITEM DO MENU ATUAL
app.on('routeChange', function (route) {
  var currentRoute = route.url;
  console.log(currentRoute);
  document.querySelectorAll('.tab-link').forEach(function (el) {
    el.classList.remove('active');
  });
  var targetEl = document.querySelector('.tab-link[href="' + currentRoute + '"]');
  if (targetEl) {
    targetEl.classList.add('active');
  }
});


function onDeviceReady() {
  //Quando estiver rodando no celular
  var mainView = app.views.create('.view-main', { url: '/index/' });

  //COMANDO PARA "OUVIR" O BOTAO VOLTAR NATIVO DO ANDROID 	
  document.addEventListener("backbutton", function (e) {

    if (mainView.router.currentRoute.path === '/index/') {
      e.preventDefault();
      app.dialog.confirm('Deseja sair do aplicativo?', function () {
        navigator.app.exitApp();
      });
    } else {
      e.preventDefault();
      mainView.router.back({ force: true });
    }
  }, false);

}
