/* Nube · catálogo real (cardápios 2026) + regras de preço.
   Preços marcados com ex:true são valores de exemplo (não constam nos cardápios recebidos). */
window.NUBE = (function(){
  const lojas = [
    {id:'cls216', nome:'CLS 216', end:'CLS 216, bloco A, loja 12 · Asa Sul', curto:'CLS 216'},
    {id:'910sul', nome:'910 Sul', end:'910 Sul · Asa Sul', curto:'910 Sul'}
  ];
  // 0=dom ... 6=sáb
  const horarios = {0:null,1:['12:00','17:00'],2:['10:00','18:30'],3:['10:00','18:30'],4:['10:00','18:30'],5:['10:00','18:30'],6:['10:00','18:30']};

  const sabores = [
    ['Baunilha'],['Crème Brûlée'],['Nozes'],['Tiramisu'],['Cheesecake'],['Frutas Vermelhas','sem lactose'],
    ['Pistache com Frutas Vermelhas'],['Romeu e Julieta'],['Beijinho'],['Pistache'],['Limão Siciliano'],['Maracujá'],
    ['Caramelo Flor de Sal'],['Churros'],['Choco Caramel'],['Brigadeiro'],['Chocolate & Laranja'],['Goiabada','sem lactose'],
    ['Cappuccino'],['Ovomaltine','contém glúten'],['Floresta Negra'],['Ferrero Rocher'],['Morango'],['Nutella'],
    ['Chocoberry'],['Oreo','contém glúten'],['Maracujá & Chocolate'],['Chokito','+R$ 2']
  ].map(([n,obs],i)=>({id:'s'+i,nome:n,obs:obs||''}));

  const cores = [
    {n:'Rosa',h:'#F2B6C1'},{n:'Branco',h:'#F7F1E8'},{n:'Verde pistache',h:'#A9C98E'},{n:'Lilás',h:'#C9B3E0'},
    {n:'Amarelo',h:'#F4DB8A'},{n:'Laranja',h:'#F3B07A'},{n:'Vermelho',h:'#C8323F'},{n:'Marrom',h:'#8A5A3C'},
    {n:'Azul',h:'#9DB9D8'},{n:'Verde Natal',h:'#3E7A4E'}
  ];

  // preços base (editáveis no painel > Cardápio e Produtos)
  const precos = {
    'mac-trad-1':7,'mac-trad-50':6,'mac-trad-100':5.5,'mac-trad-500':5,
    'mac-mini-15':5.8,'mac-mini-100':4.8,'mac-petit':2.5,'mac-cor-extra':0.5,'mac-chokito':2,
    'pers-escrita':8,'pers-formato':9,'pers-desenho':10,
    'lemb-t-1':10,'lemb-t-2':17,'lemb-t-3':24,'lemb-t-4':31,
    'lemb-p-1':11,'lemb-p-2':19,'lemb-p-3':29,'lemb-p-4':35,'lemb-p-6':53,'lemb-p-8':67,
    'torre-4':387,'torre-5':467,'torre-6':605,'torre-7':725,'torre-8':922,'torre-9':1115,'torre-10':1398,
    'torta-mac-9':105,'torta-mac-25':295,
    'bolo-bento':75,'bolo-pp':215,'bolo-p':330,'bolo-m':515,'bolo-g':610,
    'ext-macaron':7,'ext-macaron-pers':8,'ext-lasca':15,'ext-vintage':20,'ext-drip':18,'ext-flores':50,'ext-listras':15,
    'tnum-trad':198,'tnum-red':157,
    'caixa-5':40,'caixa-6':49,'caixa-10':75,'caixa-12':91,'caixa-18':133,'caixa-torre-46':405,'combo-doce':76
  };
  const torreQtd = {4:46,5:67,6:90,7:120,8:154,9:187,10:235};
  const bolos = [
    {id:'bento',nome:'Bentô',diam:'10 cm',pessoas:'2 a 4 pessoas',camadas:1,macs:0},
    {id:'pp',nome:'PP',diam:'15 cm',pessoas:'5 a 8 pessoas',camadas:1,macs:6},
    {id:'p',nome:'P',diam:'15 cm',pessoas:'10 a 15 pessoas',camadas:2,macs:6},
    {id:'m',nome:'M',diam:'21 cm',pessoas:'20 a 25 pessoas',camadas:2,macs:6},
    {id:'g',nome:'G',diam:'21 cm',pessoas:'30 a 35 pessoas',camadas:3,macs:6}
  ];
  const bolosMassas = ['Chocolate','Baunilha','Limão','Red Velvet'];
  const bolosRecheios = ['Creme de cream cheese com chocolate branco','Pistache com frutas vermelhas','Doce de leite','Brigadeiro','Chocolate com laranja','Limão Siciliano','Choco Caramel','Ganache de chocolate','Oreo','Nozes'];
  const bolosExtras = [
    {id:'ext-macaron',nome:'Macaron extra',un:true},{id:'ext-macaron-pers',nome:'Macaron personalizado',un:true,apartir:true},
    {id:'ext-lasca',nome:'Lasca de chocolate',un:true},{id:'ext-vintage',nome:'Vintage Cake',apartir:true},
    {id:'ext-drip',nome:'Drip de chocolate',apartir:true},{id:'ext-flores',nome:'Flores',apartir:true},{id:'ext-listras',nome:'Listras'}
  ];
  const tnumMassas = ['Chocolate','Baunilha'];
  const tnumRecheios = ['Cream cheese com chocolate branco e geleia de frutas vermelhas','Ganache de chocolate meio amargo','Doce de leite','Maracujá com chocolate'];
  const comboMiniBolo = ['Red Velvet','Chocolate com brigadeiro','Pistache com frutas vermelhas'];

  // cardápio do café (balcão) — bebidas: cardápio real; vitrine: valores de exemplo
  const cafe = [
    {id:'esp',nome:'Espresso',p:8,g:'Cafés'},{id:'espd',nome:'Espresso duplo',p:16,g:'Cafés'},{id:'coado',nome:'Café coado',p:13,g:'Cafés'},
    {id:'capp',nome:'Cappuccino italiano',p:15,g:'Cafés'},{id:'latte',nome:'Latte',p:15,g:'Cafés'},{id:'macch',nome:'Macchiato',p:12,g:'Cafés'},
    {id:'carlat',nome:'Caramel Latte',p:18,g:'Cafés'},{id:'choc',nome:'Chococcino',p:17,g:'Cafés'},{id:'v60',nome:'V60',p:15,g:'Cafés'},
    {id:'prensa',nome:'Prensa Francesa',p:14,g:'Cafés'},{id:'choq',nome:'Chocolate quente',p:20,g:'Bebidas'},{id:'cha',nome:'Chá',p:12,g:'Bebidas'},
    {id:'refri',nome:'Refrigerante',p:9,g:'Bebidas'},{id:'komb',nome:'Jeyy Kombucha',p:18,g:'Bebidas'},{id:'agua',nome:'Água',p:7,g:'Bebidas'},
    {id:'suco',nome:'Suco Natural One',p:12,g:'Bebidas'},
    {id:'mac-av',nome:'Macaron avulso',p:7,g:'Vitrine'},{id:'cx6',nome:'Caixa 6 macarons',p:49,g:'Vitrine'},
    {id:'cookie',nome:'Cookie',p:14,g:'Vitrine',ex:true},{id:'pote',nome:'Bolo no pote pistache',p:24,g:'Vitrine',ex:true},
    {id:'tira',nome:'Tiramisu',p:28,g:'Vitrine',ex:true},{id:'fatia',nome:'Fatia Red Velvet',p:26,g:'Vitrine',ex:true},
    {id:'trufa',nome:'Trufa',p:8,g:'Vitrine',ex:true}
  ];

  // categorias do site
  const categorias = [
    {id:'caixa',nome:'Caixas presente',img:'natal-kit.jpg',desc:'5 a 18 macarons, sabores à sua escolha',de:'caixa-5'},
    {id:'macarons',nome:'Macarons',img:'torre-colorida.jpg',desc:'Tradicional, mini e petit four · 28 sabores',de:'mac-trad-500'},
    {id:'personalizados',nome:'Personalizados',img:'macarons-escritos.jpg',desc:'Escritos, desenhados e em formatos, feitos à mão',de:'pers-escrita',apartir:true},
    {id:'lembrancinhas',nome:'Lembrancinhas',img:'esferas-natal.jpg',desc:'Acetato com laço · tradicionais e personalizadas',de:'lemb-t-1'},
    {id:'torre',nome:'Torres',img:'torre-branca-loja.jpg',desc:'4 a 10 andares · de 46 a 235 macarons',de:'torre-4'},
    {id:'bolo',nome:'Bolos',img:'bolo-escrito.jpg',desc:'Buttercream · do Bentô ao G · o melhor Red Velvet',de:'bolo-bento'},
    {id:'torta',nome:'Tortas',img:'torta-casinha.jpg',desc:'Torta Número e torta de macarons',de:'torta-mac-9'},
    {id:'presentes',nome:'Para presentear',img:'casinha-gengibre.jpg',desc:'Combo Doce, caixa torre e kits de Natal',de:'combo-doce'}
  ];

  // ficha técnica (por unidade) usada na baixa automática e no custo
  const ficha = {
    macaron:{'farinha-amendoas':4,'acucar-conf':4,'acucar':4,'claras':3,'recheio-base':9,'corante':0.05},
    'mac-mini':{'farinha-amendoas':2.4,'acucar-conf':2.4,'acucar':2.4,'claras':1.8,'recheio-base':5,'corante':0.03},
    'mac-petit':{'farinha-amendoas':1,'acucar-conf':1,'acucar':1,'claras':0.8,'recheio-base':2,'corante':0.01},
    bolo_kg:{'farinha-trigo':180,'acucar':200,'ovos':4,'manteiga':260,'acucar-conf':220,'creme-leite':150,'chocolate-branco':120}
  };

  function price(key){ const db=window.NUBE_STORE&&NUBE_STORE.peek(); const o=(db&&db.overrides)||{}; return (key in o)?o[key]:precos[key]; }
  function macTradUnit(q){ return q>=500?price('mac-trad-500'):q>=100?price('mac-trad-100'):q>=50?price('mac-trad-50'):price('mac-trad-1'); }
  function macMiniUnit(q){ return q>=100?price('mac-mini-100'):price('mac-mini-15'); }
  const antecedencia = {macarons:2,caixa:2,personalizados:5,lembrancinhas:4,torre:5,bolo:3,torta:3,presentes:2,orcamento:5};
  const capacidadeDia = 1200; // macarons/dia (exemplo)

  return {lojas,horarios,sabores,cores,precos,torreQtd,bolos,bolosMassas,bolosRecheios,bolosExtras,tnumMassas,tnumRecheios,comboMiniBolo,cafe,categorias,ficha,price,macTradUnit,macMiniUnit,antecedencia,capacidadeDia,
    whats:'(61) 99885-8481', insta:'@nubecafe'};
})();
