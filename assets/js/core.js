/* Nube · utilitários, ícones, base de dados local (localStorage), dados de demonstração e gráficos */
(function(){
const N = window.NUBE;
const $ = (s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];
const brl = v => (v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:v%1?2:2});
const brl0 = v => 'R$ '+Math.round(v||0).toLocaleString('pt-BR');
const kbrl = v => v>=1000 ? 'R$ '+(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil' : brl0(v);
const pct = v => (v*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad = n => String(n).padStart(2,'0');
const iso = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today = () => { const d=new Date(); d.setHours(0,0,0,0); return d; };
const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const parse = s => { const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
const DIAS=['dom','seg','ter','qua','qui','sex','sáb'], MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MESES_L=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const fmtD = s => { const d=typeof s==='string'?parse(s):s; return pad(d.getDate())+'/'+pad(d.getMonth()+1); };
const fmtDL = s => { const d=typeof s==='string'?parse(s):s; return DIAS[d.getDay()]+', '+pad(d.getDate())+'/'+pad(d.getMonth()+1); };

/* ---------- ícones (traço fino) ---------- */
const P = {
  site:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9s-1.2 6.3-3.7 9M12 3C9.5 5.7 8.3 8.7 8.3 12s1.2 6.3 3.7 9"/>',
  encomendas:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 15h4.5"/>',
  producao:'<path d="M7 21h10M7.5 17h9v4h-9zM7.5 17v-4.6A4 4 0 0 1 6.4 4.6 5 5 0 0 1 12 3a5 5 0 0 1 5.6 1.6 4 4 0 0 1-1.1 7.8V17"/>',
  estoque:'<path d="M3.5 7.5 12 3.5l8.5 4-8.5 4z"/><path d="M3.5 7.5v9l8.5 4 8.5-4v-9M12 11.5v9"/>',
  financeiro:'<path d="M3 20.5h18M6 17v-5M10.5 17V8M15 17v-3.5M19.5 17V5"/>',
  clientes:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14a5 5 0 0 1 5 5.5"/>',
  balcao:'<path d="M4 9h13v4.5a5.5 5.5 0 0 1-5.5 5.5h-2A5.5 5.5 0 0 1 4 13.5zM17 10.5h1.2a2.6 2.6 0 0 1 0 5.2H17M8 3.5v3M12 3.5v3"/>',
  cardapio:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7.5h6M9 11h6"/>',
  inicio:'<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5"/>',
  sino:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',
  alerta:'<path d="M12 4 2.8 19.5h18.4zM12 10v4.5M12 17.2v.3"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  mais:'<path d="M12 5v14M5 12h14"/>',
  menos:'<path d="M5 12h14"/>',
  voltar:'<path d="M15 5l-7 7 7 7"/>',
  seta:'<path d="M9 5l7 7-7 7"/>',
  whats:'<path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z"/><path d="M9 9.5c.3 2.4 2.1 4.2 4.5 4.8l1.2-1.2 1.8.8-.4 1.6c-3.6.4-7-3-6.9-6.7l1.6-.3.8 1.8z"/>',
  busca:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  loja:'<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16v1a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0zM5 13v7.5h14V13M10 20.5v-4.5h4v4.5"/>',
  pix:'<path d="M12 3.5 20.5 12 12 20.5 3.5 12z"/><path d="m8.5 12 3.5-3.5 3.5 3.5-3.5 3.5z"/>',
  clip:'<path d="M20 11.5 12.3 19.2a5 5 0 0 1-7.1-7.1l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3"/>',
  sair:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  bolo:'<path d="M4 20.5h16M5 20.5v-7h14v7M5 16c2.3 1.3 4.7 1.3 7 0s4.7-1.3 7 0M12 13.5v-3M12 7.5c.8-.8.8-1.7 0-3-.8 1.3-.8 2.2 0 3z"/>',
  presente:'<rect x="4" y="9" width="16" height="11.5" rx="1"/><path d="M3 9h18v3.5H3zM12 9v11.5M12 9c-1-3.5-5.5-4.5-5.5-1.8S10 9 12 9zm0 0c1-3.5 5.5-4.5 5.5-1.8S14 9 12 9z"/>',
  olho:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  refresh:'<path d="M20 11a8 8 0 0 0-14.3-4.3L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4.3L20 15M20 20v-5h-5"/>',
  insta:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/>',
  editar:'<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>'
};
const ic = (n,cls='') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||''}</svg>`;

/* ---------- gerador pseudo-aleatório (dados de exemplo estáveis) ---------- */
function rng(seed){ let s=seed>>>0; return ()=>{ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }

/* ---------- base local ---------- */
const KEY='nube-demo-v1';
let DB=null;
const STORE = {
  get(){ if(!DB){ try{ DB=JSON.parse(localStorage.getItem(KEY)); }catch(e){} if(!DB||DB.v!==3||DB.dia!==iso(today())) DB=seed(); save(); } return DB; },
  peek(){ return DB; },
  save(){ save(); },
  reset(){ DB=seed(); save(); },
  nextNum(){ const d=STORE.get(); d.seq=(d.seq||1500)+1; save(); return d.seq; }
};
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(DB)); }catch(e){} }
window.NUBE_STORE = STORE;

/* ---------- dados de demonstração ---------- */
const NOMES=['Ana','Beatriz','Camila','Daniela','Eduarda','Fernanda','Gabriela','Helena','Isabela','Juliana','Larissa','Luiza','Mariana','Natália','Paula','Rafaela','Sofia','Tatiana','Valentina','Vitória','Bruno','Carlos','Diego','Felipe','Gustavo','Henrique','Lucas','Marcelo','Pedro','Rodrigo','Thiago','Clarice','Lívia','Renata','Patrícia','Cecília','Marina','Laura','Alice','Manuela'];
const SOBR=['Almeida','Barbosa','Cardoso','Carvalho','Castro','Costa','Dias','Ferreira','Freitas','Gomes','Lima','Machado','Martins','Medeiros','Melo','Moreira','Nogueira','Oliveira','Pereira','Pinto','Queiroz','Ramos','Ribeiro','Rocha','Santos','Silva','Souza','Teixeira','Vieira','Xavier'];
const BAIRROS=['Asa Sul','Asa Norte','Sudoeste','Lago Sul','Noroeste','Águas Claras','Guará','Park Way','Jardim Botânico','Lago Norte','Octogonal','Cruzeiro'];
const OCASIOES=['Aniversário','Natal','Casamento','Corporativo','Presente','Chá de bebê','Formatura','Dia das Mães'];
const EMPRESAS=['Escritório Moura Advogados','Clínica Sorriso Sul','Construtora Planalto','Studio Pilates 210','Imobiliária Capital','Banco Regional (agência 508)'];

function seed(){
  const R=rng(20261216), pick=a=>a[Math.floor(R()*a.length)], int=(a,b)=>a+Math.floor(R()*(b-a+1));
  const t0=today(), ano=t0.getFullYear(), mes=t0.getMonth(), diaHoje=t0.getDate();
  const isDez = mes===11;
  // clientes
  const clientes=[];
  for(let i=0;i<84;i++){
    const nome=pick(NOMES)+' '+pick(SOBR), emp = i%14===0;
    const esp = i<9 ? new Date(ano,mes,Math.min(28,diaHoje+int(-6,12))) : new Date(ano,int(0,11),int(1,28));
    clientes.push({id:'c'+i,nome:emp?EMPRESAS[(i/14)%EMPRESAS.length]:nome,contato:emp?nome:'',empresa:emp,whats:'(61) 9'+int(8100,9999)+'-'+int(1000,9999),
      bairro:pick(BAIRROS),ocasiao:emp?'Corporativo':pick(OCASIOES),dataEsp:iso(esp),tipoData:emp?'Fundação da empresa':pick(['Aniversário','Aniversário','Aniversário de casamento','Aniversário do filho']),
      pedidos:R()<.42?1:int(2,9),gasto:0,ultimo:iso(addDays(t0,-int(2,260))),desde:iso(addDays(t0,-int(60,900))),natal:R()<.38,origem:pick(['Instagram','Instagram','Indicação','Google','iFood','Loja'])});
  }
  clientes.forEach(c=>{ c.gasto=Math.round(c.pedidos*(c.empresa?int(380,1600):int(90,320))); });

  // encomendas
  const enc=[]; let num=1400;
  const modelos=[
    ()=>{const n=pick([6,6,6,10,12,18,5]);return item('caixa','Caixa presente '+n+' macarons',sab(n),n,N.precos['caixa-'+n]);},
    ()=>{const q=pick([20,30,40,50,60,100,150]);return item('macarons','Macarons tradicionais',sab(q),q,q*N.macTradUnit(q));},
    ()=>{const q=pick([12,15,20,24,30]);return item('personalizados','Macarons personalizados · escrita',sab(q),q,q*8,{escrita:pick(['Feliz Natal','Ana 30','Obrigada!','Te amo','Feliz aniversário'])});},
    ()=>{const a=pick([4,5,6,7,8]);return item('torre','Torre de macarons '+a+' andares',sab(N.torreQtd[a]),N.torreQtd[a],N.precos['torre-'+a]);},
    ()=>{const b=pick(N.bolos);return item('bolo','Bolo '+b.nome+' · '+pick(N.bolosMassas),pick(N.bolosRecheios),b.macs,N.precos['bolo-'+b.id],{bolo:b.id});},
    ()=>{const q=pick([20,30,40,60,80]);return item('lembrancinhas','Lembrancinhas 2 macarons',sab(q*2),q*2,q*N.precos['lemb-t-2'],{lemb:q});},
    ()=>item('torta','Torta Número tradicional',pick(N.tnumRecheios),4,N.precos['tnum-trad'],{tnum:'"'+int(1,9)+'"'}),
    ()=>item('torta','Torta de macarons 25',sab(25),25,N.precos['torta-mac-25']),
    ()=>item('presentes','Combo Doce',pick(N.comboMiniBolo)+' · 3 macarons · 2 trufas',3,N.precos['combo-doce'])
  ];
  function sab(n){ const k=Math.min(4,1+Math.floor(R()*4)), arr=[]; let rest=n; for(let i=0;i<k;i++){ const s=pick(N.sabores).nome, q=i===k-1?rest:Math.max(1,Math.round(n/k)); rest-=q; if(q>0)arr.push({s,c:pick(N.cores).n,q}); } return arr; }
  function item(tipo,nome,det,macs,valor,extra){ let comp=null; if(Array.isArray(det)){ comp=det; det=det.map(x=>x.q+'× '+x.s).join(', '); } return Object.assign({tipo,nome,det,comp,macs,valor:Math.round(valor*100)/100,qtd:1,preco:'fechado'},extra||{}); }
  for(let d=-18; d<=12; d++){
    const dia=addDays(t0,d); if(dia.getDay()===0) continue;
    const natal = isDez && dia.getDate()>=17 && dia.getDate()<=24;
    const n = d<0 ? int(3,6) : int(natal?8:4, natal?13:8) - (d>7?3:0);
    for(let k=0;k<n;k++){
      const c=pick(clientes), nIt=R()<.25?2:1, itens=[]; for(let j=0;j<nIt;j++) itens.push(pick(modelos)());
      if(natal && R()<.5) itens[0]=Object.assign(modelos[0](),{nome:itens[0].nome.replace('Caixa presente','Caixa de Natal')});
      const total=itens.reduce((s,i)=>s+i.valor,0);
      let st = d<0 ? 'retirado' : d===0 ? pick(['pago','producao','pronto','pronto','retirado']) : d<=2 ? pick(['pago','producao','producao','pago','pago','sinal']) : pick(['pago','pago','pago','sinal','aprovacao']);
      if(st==='aprovacao' && !itens.some(i=>i.tipo==='personalizados')) st='pago';
      const h=pick(['10:30','11:00','12:00','14:00','15:30','16:00','17:00','18:00']);
      let criado=addDays(dia,-int(2,9)); if(criado>t0) criado=new Date(t0); let pagoEm = st==='sinal'||st==='aprovacao'?null:iso(addDays(criado,R()<.7?0:1)); if(pagoEm&&pagoEm>iso(t0)) pagoEm=iso(t0);
      enc.push({id:'e'+(++num),num,criado:iso(criado),clienteId:c.id,cliente:c.nome,whats:c.whats,loja:R()<.62?'cls216':'910sul',retirada:iso(dia),hora:dia.getDay()===1&&h<'12:00'?'14:00':h,
        itens,total:Math.round(total*100)/100,status:st,canal:R()<.58?'site':'whatsapp',ocasiao:c.ocasiao,
        pagamento:pagoEm?{metodo:R()<.8?'Pix':'Link cartão',em:pagoEm,auto:R()<.6}:null,hist:[]});
    }
  }
  // orçamentos abertos
  [['Macaron Big 6,5 cm (40 un) para chá revelação','Orçamento · sob consulta'],['200 macarons com logo da empresa (impressora de alimentos)','Orçamento · corporativo'],['Torre 8 andares com entrega e montagem no Lago Sul','Orçamento · entrega e montagem'],['Kit de Natal: 15 latas com 12 macarons','Orçamento · kits de Natal']].forEach(([nome,det],i)=>{
    const c=clientes[3+i*7]; enc.push({id:'e'+(++num),num,criado:iso(addDays(t0,-i)),clienteId:c.id,cliente:c.nome,whats:c.whats,loja:'cls216',retirada:iso(addDays(t0,6+i*2)),hora:'15:00',
      itens:[{tipo:'orcamento',nome,det,macs:0,valor:0,qtd:1,preco:'orcamento'}],total:0,status:'orcamento',canal:'site',ocasiao:c.ocasiao,pagamento:null,hist:[]});
  });
  // estoque (valores de referência de mercado; quantidades de exemplo)
  const E=(id,nome,cat,un,qtd,min,custo,forn)=>({id,nome,cat,un,qtd,min,custo,forn});
  const estoque=[
    E('farinha-amendoas','Farinha de amêndoas fina','Massa','kg',6.4,12,126,'Empório Temperini'),
    E('acucar-conf','Açúcar de confeiteiro (impalpável)','Massa','kg',18,10,12.9,'Atacadão'),
    E('acucar','Açúcar refinado','Massa','kg',24,10,5.2,'Atacadão'),
    E('claras','Claras pasteurizadas','Massa','kg',7.5,6,22,'Ovos Planalto'),
    E('ovos','Ovos (bandeja 30)','Massa','bandeja',9,6,24,'Ovos Planalto'),
    E('corante','Corantes em gel e pó','Massa','un',38,15,18,'Mago / Arcolor'),
    E('recheio-base','Base de recheios (ganaches e cremes)','Recheios','kg',11,8,48,'Produção própria'),
    E('chocolate-branco','Chocolate branco nobre','Recheios','kg',9,6,72,'Callebaut / Harald'),
    E('chocolate-ao-leite','Chocolate ao leite nobre','Recheios','kg',5,5,68,'Callebaut / Harald'),
    E('chocolate-meio','Chocolate meio amargo 54%','Recheios','kg',4.2,6,69,'Callebaut / Harald'),
    E('creme-leite','Creme de leite fresco 35%','Recheios','L',14,10,29,'Laticínios Verde Campo'),
    E('manteiga','Manteiga sem sal','Recheios','kg',12,8,58,'Laticínios Verde Campo'),
    E('leite-cond','Leite condensado','Recheios','kg',10,6,16,'Atacadão'),
    E('cream-cheese','Cream cheese','Recheios','kg',6,4,52,'Laticínios Verde Campo'),
    E('pasta-pistache','Pasta de pistache 100%','Recheios','kg',1.1,2,310,'Pistache Brasil'),
    E('nutella','Nutella','Recheios','kg',4,3,74,'Atacadão'),
    E('ovomaltine','Ovomaltine','Recheios','kg',2.5,2,62,'Atacadão'),
    E('oreo','Biscoito Oreo','Recheios','kg',3,2,48,'Atacadão'),
    E('ferrero','Ferrero Rocher (caixas)','Recheios','un',14,10,32,'Atacadão'),
    E('maracuja','Polpa de maracujá','Recheios','kg',5,4,22,'CEASA'),
    E('limao','Limão-siciliano','Recheios','kg',3,2,18,'CEASA'),
    E('frutas-verm','Geleia de frutas vermelhas','Recheios','kg',4,3,46,'Produção própria'),
    E('goiabada','Goiabada cascão','Recheios','kg',3,2,24,'Atacadão'),
    E('doce-leite','Doce de leite','Recheios','kg',6,4,28,'Laticínios Verde Campo'),
    E('baunilha','Extrato e fava de baunilha','Recheios','un',6,4,65,'Empório Temperini'),
    E('farinha-trigo','Farinha de trigo especial','Bolos','kg',22,15,6.9,'Atacadão'),
    E('cacau','Cacau em pó 100%','Bolos','kg',3,2,79,'Empório Temperini'),
    E('red-velvet','Corante red velvet','Bolos','un',5,3,22,'Mago'),
    E('cafe-grao','Café especial em grão','Café','kg',6,5,118,'Torrefação local'),
    E('leite','Leite integral','Café','L',36,30,5.4,'Laticínios Verde Campo'),
    E('leite-veg','Leite vegetal (aveia)','Café','L',8,6,16,'Atacadão'),
    E('xarope','Xarope de caramelo','Café','un',3,2,39,'Monin'),
    E('copos','Copos e tampas (viagem)','Café','un',380,300,0.65,'Embalagens DF'),
    E('caixa-5','Caixa presente 5 macarons','Embalagens','un',120,80,2.9,'Embalagens DF'),
    E('caixa-6','Caixa presente 6 macarons','Embalagens','un',64,120,3.2,'Embalagens DF'),
    E('caixa-10','Caixa presente 10 macarons','Embalagens','un',90,60,4.1,'Embalagens DF'),
    E('caixa-12','Caixa presente 12 macarons','Embalagens','un',70,50,4.6,'Embalagens DF'),
    E('caixa-18','Caixa presente 18 macarons','Embalagens','un',40,30,5.9,'Embalagens DF'),
    E('acetato','Caixa de acetato (lembrancinha)','Embalagens','un',540,400,0.9,'Embalagens DF'),
    E('fita','Fita de cetim (rolo 50 m)','Embalagens','rolo',9,6,24,'Armarinho Central'),
    E('esfera','Esfera de acrílico (Natal)','Embalagens','un',46,60,6.8,'Acrílicos Brasília'),
    E('lata-natal','Lata ilustrada de Natal','Embalagens','un',85,60,14.5,'Gráfica Natal'),
    E('casinha','Caixa casinha de gengibre','Embalagens','un',52,40,7.9,'Gráfica Natal'),
    E('caixa-bolo','Caixa de bolo + cake board','Embalagens','un',34,25,6.5,'Embalagens DF'),
    E('adesivo','Adesivo com logo','Embalagens','un',1800,800,0.12,'Gráfica local'),
    E('sacola','Sacola de papel com logo','Embalagens','un',260,200,1.9,'Gráfica local')
  ];
  // estruturas de torre (retornáveis)
  const torres=[]; for(let i=1;i<=10;i++){ const emp=i<=4; const c=clientes[10+i*3]; torres.push({id:'T'+pad(i),andares:[4,5,6,6,7,8,8,10,5,6][i-1],status:emp?(i===2?'atrasada':'emprestada'):'na loja',cliente:emp?c.nome:'',devolucao:emp?iso(addDays(t0,i===2?-3:i+1)):''}); }

  // financeiro: série diária do mês corrente (até ontem) e 12 meses
  const sazon=[0.8,0.85,0.95,1.15,1.22,1.05,0.9,0.95,0.97,1.0,1.06,1.5];
  const base=98000, metaMes=Math.round(base*sazon[mes]/1000)*1000;
  const diasMes=new Date(ano,mes+1,0).getDate();
  const diario=[];
  for(let d=1; d<diaHoje; d++){
    const dt=new Date(ano,mes,d), wd=dt.getDay();
    const f = (wd===0?0.35:wd===6?1.35:wd===1?0.7:1) * (isDez&&d>=15?1.25:1) * (0.85+R()*0.3);
    const tot = metaMes/diasMes*f;
    const enc=tot*(0.42+R()*0.08), ifo=tot*(0.17+R()*0.05), bal=tot-enc-ifo;
    const cls=0.6+R()*0.06;
    diario.push({d,enc:Math.round(enc),bal:Math.round(bal),ifood:Math.round(ifo),cls:Math.round(tot*cls),s910:Math.round(tot*(1-cls))});
  }
  const meses=[]; for(let i=11;i>=0;i--){ const dt=new Date(ano,mes-i,1); const m=dt.getMonth(); meses.push({m,ano:dt.getFullYear(),v:Math.round(base*sazon[m]*(0.94+R()*0.1)), atual:i===0}); }
  // vendas de balcão de hoje (até agora)
  const balcao=[]; const hrs=['08:12','08:40','09:05','09:31','10:02','10:15','10:48','11:20','11:42','12:05','12:31','13:10','13:44','14:03'];
  hrs.forEach((h,i)=>{ const its=[pick(N.cafe.slice(0,10)),pick(N.cafe.slice(16))]; balcao.push({id:'b'+i,loja:i%3?'cls216':'910sul',hora:h,itens:its.map(x=>({id:x.id,nome:x.nome,p:x.p,q:1})),total:its.reduce((s,x)=>s+x.p,0),metodo:pick(['Pix','Cartão','Cartão','Pix','Dinheiro'])}); });

  return {v:3,dia:iso(t0),seq:num,clientes,encomendas:enc,estoque,torres,fin:{diario,meses,metaMes,diasMes},balcao,
    config:{pagamento:'auto',natal:true},overrides:{},indisp:{},site:{visitas:5180,origem:[['Instagram',2690],['Google',1240],['WhatsApp',770],['Direto',480]],vistos:[['Caixa presente 6',1320],['Torre de macarons',980],['Bolo Red Velvet',760],['Lembrancinhas personalizadas',640],['Torta Número',410]]}};
}

/* ---------- regras de negócio compartilhadas ---------- */
const ST = {
  orcamento:{n:'Orçamento',cls:'info'}, aprovacao:{n:'Aguardando aprovação',cls:'warn'}, sinal:{n:'Aguardando sinal',cls:'warn'},
  pago:{n:'Pago',cls:'ok'}, producao:{n:'Em produção',cls:'salvia'}, pronto:{n:'Pronto p/ retirar',cls:'rosa'}, retirado:{n:'Retirado',cls:''}
};
const lojaNome = id => (N.lojas.find(l=>l.id===id)||{}).curto||id;
function macsDoDia(dataIso, ignorarId){
  return STORE.get().encomendas.filter(e=>e.retirada===dataIso && e.id!==ignorarId && !['orcamento','retirado'].includes(e.status))
    .reduce((s,e)=>s+e.itens.reduce((a,i)=>a+(i.macs||0)*(i.qtd||1),0),0);
}
// baixa de estoque ao entrar em produção (ficha técnica simplificada)
function baixaEstoque(enc){
  const db=STORE.get(), est=Object.fromEntries(db.estoque.map(e=>[e.id,e]));
  const use=(id,q)=>{ if(est[id]) est[id].qtd=Math.max(0,Math.round((est[id].qtd-q)*100)/100); };
  const out=[];
  enc.itens.forEach(it=>{
    const m=(it.macs||0)*(it.qtd||1);
    if(m){ const f=N.ficha.macaron; for(const k in f){ use(k,f[k]*m/(k==='corante'?1:1000)); } out.push(m+' macarons'); }
    if(it.tipo==='caixa'){ const n=(it.nome.match(/(\d+)/)||[])[1]; if(n){use('caixa-'+n,it.qtd||1); out.push('caixa de '+n);} if(/Natal/.test(it.nome)) use('lata-natal',0); }
    if(it.tipo==='lembrancinhas'){ use('acetato',it.lemb||10); use('fita',(it.lemb||10)*0.4/50); out.push((it.lemb||10)+' acetatos'); }
    if(it.tipo==='bolo'){ const kg={bento:.4,pp:1,p:1.6,m:2.6,g:3.4}[it.bolo]||1.5; const f=N.ficha.bolo_kg; for(const k in f) use(k,f[k]*kg/(k==='ovos'?30:1000)); use('caixa-bolo',1); out.push('insumos do bolo'); }
  });
  STORE.save(); return out;
}

/* ---------- interface ---------- */
let tipEl;
function tipInit(){ if(tipEl) return; tipEl=document.createElement('div'); tipEl.className='tip'; document.body.appendChild(tipEl);
  document.addEventListener('mousemove',e=>{ const t=e.target.closest&&e.target.closest('[data-tip]'); if(!t){tipEl.style.opacity=0;return;} tipEl.innerHTML=t.getAttribute('data-tip'); tipEl.style.opacity=1;
    const w=tipEl.offsetWidth, x=Math.min(window.innerWidth-w-8,e.clientX+14), y=e.clientY+16+tipEl.offsetHeight>window.innerHeight?e.clientY-tipEl.offsetHeight-10:e.clientY+16; tipEl.style.left=x+'px'; tipEl.style.top=y+'px'; });
  document.addEventListener('touchstart',e=>{ const t=e.target.closest&&e.target.closest('[data-tip]'); if(!t){tipEl.style.opacity=0;return;} const r=t.getBoundingClientRect(); tipEl.innerHTML=t.getAttribute('data-tip'); tipEl.style.opacity=1; tipEl.style.left=Math.max(8,Math.min(window.innerWidth-tipEl.offsetWidth-8,r.left))+'px'; tipEl.style.top=(r.top-tipEl.offsetHeight-8)+'px'; },{passive:true});
}
function toast(msg){ let t=$('.toast'); if(!t){ t=document.createElement('div'); t.className='toast'; document.body.appendChild(t); } t.innerHTML=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),2600); }
function veil(on,onclick){ let v=$('.veil'); if(!v){ v=document.createElement('div'); v.className='veil'; document.body.appendChild(v); } v.classList.toggle('show',on); v.onclick=onclick||null; }
function openModal(html,{drawer=false}={}){ closeModal(); const m=document.createElement('div'); m.className=drawer?'drawer':'modal'; m.id='mdl'; m.innerHTML=`<button class="x" aria-label="Fechar">${ic('x')}</button>`+html; document.body.appendChild(m); veil(true,closeModal); requestAnimationFrame(()=>m.classList.add('show')); m.querySelector('.x').onclick=closeModal; return m; }
function closeModal(){ const m=$('#mdl'); if(m) m.remove(); veil(false); }
const wa = txt => 'https://wa.me/?text='+encodeURIComponent(txt);

/* ---------- gráficos (SVG, sem bibliotecas) ---------- */
function niceMax(v){ const p=Math.pow(10,Math.floor(Math.log10(v||1))); const n=v/p; return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p; }
function dataTable(cols,rows){ return `<details class="data"><summary>Ver dados em tabela</summary><div class="tbl-wrap"><table><thead><tr>${cols.map((c,i)=>`<th class="${i?'num':''}">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td class="${i?'num':''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`; }
// colunas (uma série) com linha de meta opcional
function colChart({labels,values,meta,fmt=brl0,color='var(--salvia-d)',h=220,hi=[],tipLabel=l=>l,muted=[],metaLabel=true}){
  const W=640,H=h,pl=44,pr=8,pt=12,pb=26, n=values.length, mx=niceMax(Math.max(...values,meta||0)*1.08), iw=W-pl-pr, ih=H-pt-pb, bw=Math.max(3,iw/n-4);
  const y=v=>pt+ih-(v/mx)*ih; let g='';
  for(let i=0;i<=4;i++){ const v=mx*i/4, yy=y(v); g+=`<line class="grid" x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}"/><text x="${pl-6}" y="${yy+4}" text-anchor="end">${v>=1000?(v/1000).toLocaleString('pt-BR')+'k':Math.round(v)}</text>`; }
  values.forEach((v,i)=>{ const x=pl+i*(iw/n)+(iw/n-bw)/2, yy=y(v), hh=Math.max(0,pt+ih-yy), r=Math.min(4,bw/2,hh);
    const c=muted.includes(i)?'#D9D2CB':(hi.includes(i)?'var(--rosa-d)':color);
    g+=`<path d="M${x},${pt+ih} v${-(hh-r)} q0,${-r} ${r},${-r} h${bw-2*r} q${r},0 ${r},${r} v${hh-r} z" fill="${c}"/>`;
    g+=`<rect x="${pl+i*(iw/n)}" y="${pt}" width="${iw/n}" height="${ih}" fill="transparent" data-tip="<b>${esc(tipLabel(labels[i]))}</b><br>${fmt(v)}"/>`;
    if(n<=14||i%Math.ceil(n/12)===0||i===n-1) g+=`<text x="${x+bw/2}" y="${H-8}" text-anchor="middle">${labels[i]}</text>`; });
  if(meta){ const yy=y(meta); g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--tinta)" stroke-width="1.2" stroke-dasharray="4 4"/>${metaLabel?`<text x="${W-pr}" y="${yy-6}" text-anchor="end" style="fill:var(--tinta);font-weight:600">meta ${fmt(meta)}</text>`:''}`; }
  g+=`<line class="axis" x1="${pl}" x2="${W-pr}" y1="${pt+ih}" y2="${pt+ih}"/>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// barras horizontais (categorias), cor por entidade
function hbars(rows,{fmt=brl0,max,colors}={}){
  const mx=max||Math.max(...rows.map(r=>r[1]))||1;
  return `<div class="hbars">${rows.map((r,i)=>`<div class="hb" data-tip="<b>${esc(r[0])}</b><br>${fmt(r[1])}${r[2]?'<br>'+r[2]:''}"><div class="hb-l"><span>${colors?`<i class="dot" style="background:${colors[i]}"></i> `:''}${esc(r[0])}</span><b>${fmt(r[1])}</b></div><div class="hb-t"><div style="width:${Math.max(2,r[1]/mx*100)}%;background:${colors?colors[i]:'var(--salvia-d)'}"></div></div></div>`).join('')}</div>`;
}
// barra empilhada 100% (com gap de 2px)
function stack(rows,colors,{fmt=brl0}={}){
  const tot=rows.reduce((s,r)=>s+r[1],0)||1;
  return `<div class="stack">${rows.map((r,i)=>`<div style="flex:${r[1]};background:${colors[i]}" data-tip="<b>${esc(r[0])}</b><br>${fmt(r[1])} · ${pct(r[1]/tot)}"></div>`).join('')}</div>
  <div class="legend">${rows.map((r,i)=>`<span><i style="background:${colors[i]}"></i>${esc(r[0])} <b>${pct(r[1]/tot)}</b></span>`).join('')}</div>`;
}
// linha (uma série) com área suave
function lineChart({labels,values,fmt=brl0,h=200,zero=true,color='var(--salvia-d)'}){
  const W=640,H=h,pl=50,pr=10,pt=14,pb=26,n=values.length,mn=zero?Math.min(0,...values):Math.min(...values),mx=niceMax(Math.max(...values)*1.1),iw=W-pl-pr,ih=H-pt-pb;
  const x=i=>pl+i*iw/(n-1), y=v=>pt+ih-((v-mn)/(mx-mn))*ih; let g='';
  for(let i=0;i<=4;i++){ const v=mn+(mx-mn)*i/4, yy=y(v); g+=`<line class="grid" x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}"/><text x="${pl-6}" y="${yy+4}" text-anchor="end">${Math.abs(v)>=1000?(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:0})+'k':Math.round(v)}</text>`; }
  const pts=values.map((v,i)=>x(i)+','+y(v)).join(' ');
  g+=`<polygon points="${x(0)},${y(Math.max(mn,0))} ${pts} ${x(n-1)},${y(Math.max(mn,0))}" fill="${color}" opacity=".08"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
  values.forEach((v,i)=>{ g+=`<rect x="${x(i)-iw/n/2}" y="${pt}" width="${iw/n}" height="${ih}" fill="transparent" data-tip="<b>${labels[i]}</b><br>${fmt(v)}"/>`; if(i%Math.ceil(n/8)===0||i===n-1) g+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle">${labels[i]}</text>`; });
  g+=`<circle cx="${x(n-1)}" cy="${y(values[n-1])}" r="4.5" fill="${color}" stroke="#fff" stroke-width="2"/>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
// QR Code ilustrativo (não é um Pix válido)
function fakeQR(seedStr,size=180){
  const R=rng([...seedStr].reduce((a,c)=>a*31+c.charCodeAt(0),7)), n=25, c=size/n; let s='';
  const finder=(x,y)=>`<rect x="${x*c}" y="${y*c}" width="${7*c}" height="${7*c}" fill="#2E3A32"/><rect x="${(x+1)*c}" y="${(y+1)*c}" width="${5*c}" height="${5*c}" fill="#fff"/><rect x="${(x+2)*c}" y="${(y+2)*c}" width="${3*c}" height="${3*c}" fill="#2E3A32"/>`;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){ const inF=(i<8&&j<8)||(i>n-9&&j<8)||(i<8&&j>n-9); if(!inF&&R()<.48) s+=`<rect x="${i*c}" y="${j*c}" width="${c}" height="${c}" fill="#2E3A32"/>`; }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="background:#fff">${s}${finder(0,0)}${finder(n-7,0)}${finder(0,n-7)}</svg>`;
}

window.U = {$, $$, brl, brl0, kbrl, pct, esc, iso, today, addDays, parse, fmtD, fmtDL, DIAS, MESES, MESES_L, pad, ic, rng, STORE, ST, lojaNome, macsDoDia, baixaEstoque,
  tipInit, toast, openModal, closeModal, veil, wa, colChart, hbars, stack, lineChart, dataTable, fakeQR, niceMax};
})();
