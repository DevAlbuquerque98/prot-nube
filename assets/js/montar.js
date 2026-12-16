/* Monte seu pedido + finalizar encomenda */
(function(){
const {$,$$,ic,brl,esc,STORE,iso,today,addDays,parse,fmtDL}=U, N=NUBE, p=N.price;
const TABS=[['caixa','Caixa presente','presente'],['macarons','Macarons','cardapio'],['personalizados','Personalizados','editar'],['lembrancinhas','Lembrancinhas','presente'],['torre','Torre','bolo'],['bolo','Bolos','bolo'],['torta','Tortas','bolo'],['presentes','Presentes e Natal','presente'],['orcamento','Pedir orçamento','encomendas']];
let tab='caixa', S={};
const cor = n => (N.cores.find(c=>c.n===n)||{}).h||'#eee';

function resetState(){ S={
  caixa:{n:6,sab:{},auto:false,cores:['Rosa','Branco','Verde pistache'],cartao:''},
  macarons:{tam:'trad',q:30,sab:[],cores:['Rosa','Branco']},
  personalizados:{tipo:'escrita',q:12,texto:'',sab:[],cores:['Branco'],ref:''},
  lembrancinhas:{tipo:'t',m:2,q:30,sab:[],laco:'Verde pistache',ref:''},
  torre:{a:6,sab:[],cores:['Rosa','Branco','Verde pistache'],montagem:false},
  bolo:{t:'p',massa:'Red Velvet',rech:N.bolosRecheios[0],ext:{},escrita:''},
  torta:{tipo:'tnum-trad',num:'',massa:'Chocolate',rech:N.tnumRecheios[0],sab:[]},
  presentes:{kit:'combo-doce',mini:N.comboMiniBolo[0],sab:[]},
  orcamento:{o:'Macaron Big 6,5 cm',desc:'',q:''}
};}
resetState();

/* ---------- pedaços de interface ---------- */
const optGrid=(name,opts,val)=>`<div class="opt-grid">${opts.map(o=>`<button type="button" class="opt ${o[0]==val?'on':''}" data-set="${name}" data-v="${esc(o[0])}"><b>${esc(o[1])}</b><span class="small muted">${o[2]||''}</span></button>`).join('')}</div>`;
const chipsSel=(name,list,sel,max)=>`<div class="chips">${list.map(x=>`<button type="button" class="chip ${sel.includes(x)?'on':''}" data-tog="${name}" data-v="${esc(x)}" data-max="${max||99}">${esc(x)}</button>`).join('')}</div>`;
const coresSel=(name,sel,max)=>`<div class="cores">${N.cores.map(c=>`<button type="button" class="cor ${sel.includes(c.n)?'on':''}" data-tog="${name}" data-v="${c.n}" data-max="${max||4}"><i style="background:${c.h}"></i>${c.n}</button>`).join('')}</div>`;
const sabDisp = () => { const ind=STORE.get().indisp; return N.sabores.filter(s=>!ind[s.id]); };
const sabChips=(name,sel,max)=>chipsSel(name,sabDisp().map(s=>s.nome),sel,max);
const step=(n,t,body)=>`<div class="step"><h3><span class="n">${n}</span>${t}</h3>${body}</div>`;
function prev(n,cs){ n=Math.min(n,60); const a=cs.length?cs:['Branco']; return `<div class="preview">${Array.from({length:n},(_,i)=>`<span class="m" style="background:${cor(a[i%a.length])}"></span>`).join('')}${n>=60?'<span class="small muted">…</span>':''}</div>`; }

/* ---------- cálculo de cada tipo ---------- */
function calc(){
  const s=S[tab]; let nome='',det='',valor=0,macs=0,preco='fechado',ok=true,msg='';
  if(tab==='caixa'){ const tot=Object.values(s.sab).reduce((a,b)=>a+b,0); macs=s.n; valor=p('caixa-'+s.n); nome='Caixa presente '+s.n+' macarons';
    det=s.auto?'Sabores escolhidos pela Nube':Object.entries(s.sab).filter(e=>e[1]).map(([k,v])=>v+'× '+k).join(', ');
    if(s.cartao) det+=' · cartão: “'+s.cartao+'”'; if(!s.auto&&tot!==s.n){ok=false;msg=`Escolha ${s.n-tot>0?'mais '+(s.n-tot):'menos '+(tot-s.n)} sabor${Math.abs(s.n-tot)>1?'es':''} (ou deixe a Nube escolher).`;} }
  if(tab==='macarons'){ const q=+s.q||0; macs=q; let un=0,min=1; if(s.tam==='trad'){un=N.macTradUnit(q);} if(s.tam==='mini'){un=N.macMiniUnit(q);min=15;} if(s.tam==='petit'){un=p('mac-petit');min=30;}
    const chok=s.sab.includes('Chokito')?Math.round(q/Math.max(1,s.sab.length)):0; valor=q*un+chok*p('mac-chokito');
    nome={trad:'Macarons tradicionais',mini:'Mini macarons',petit:'Petit four'}[s.tam]+' · '+q+' un'; det=(s.sab.join(', ')||'sabores a definir')+' · cores: '+s.cores.join(', ');
    if(q<min){ok=false;msg='Pedido mínimo de '+min+' unidades para este tamanho.';} if(!s.sab.length){ok=false;msg='Escolha pelo menos 1 sabor.';} }
  if(tab==='personalizados'){ const q=+s.q||0; macs=q; valor=q*p('pers-'+s.tipo); preco='apartir'; nome='Macarons personalizados · '+{escrita:'escrita',formato:'formato especial',desenho:'desenho'}[s.tipo]+' · '+q+' un';
    det=(s.texto?'“'+s.texto+'” · ':'')+(s.sab.join(', ')||'sabores a definir')+(s.ref?' · referência: '+s.ref:''); if(q<10){ok=false;msg='Pedido mínimo de 10 unidades.';} }
  if(tab==='lembrancinhas'){ const q=+s.q||0; macs=q*s.m; const key='lemb-'+s.tipo+'-'+s.m; valor=q*p(key); preco=s.tipo==='p'?'apartir':'fechado';
    nome=q+' lembrancinhas · '+s.m+' macaron'+(s.m>1?'s':'')+(s.tipo==='p'?' personalizados':''); det=(s.sab.join(', ')||'sabores a definir')+' · laço '+s.laco+(s.ref?' · ref.: '+s.ref:''); if(q<1){ok=false;msg='Informe a quantidade.';} }
  if(tab==='torre'){ macs=N.torreQtd[s.a]; valor=p('torre-'+s.a); nome='Torre de macarons '+s.a+' andares ('+macs+' macarons)'; det=(s.sab.join(', ')||'sabores a definir')+' · cores: '+s.cores.join(', ');
    if(s.montagem){preco='apartir';det+=' · entrega e montagem no local (sob consulta)';} if(!s.sab.length){ok=false;msg='Escolha os sabores da torre.';} }
  if(tab==='bolo'){ const b=N.bolos.find(x=>x.id===s.t); macs=b.macs; valor=p('bolo-'+s.t); nome='Bolo '+b.nome+' · '+s.massa; det=s.rech; const ex=[];
    N.bolosExtras.forEach(e=>{ const q=s.ext[e.id]||0; if(q){ valor+=p(e.id)*(e.un?q:1); ex.push((e.un?q+'× ':'')+e.nome); if(e.apartir)preco='apartir'; if(e.id.startsWith('ext-macaron'))macs+=q; } });
    if(ex.length) det+=' · extras: '+ex.join(', '); if(s.escrita) det+=' · escrita: “'+s.escrita+'”'; }
  if(tab==='torta'){ if(s.tipo.startsWith('tnum')){ valor=p(s.tipo); macs=4; nome='Torta Número '+(s.tipo==='tnum-trad'?'tradicional (25 cm)':'reduzida (20 cm)')+(s.num?' · “'+s.num+'”':''); det=s.massa+' · '+s.rech; if(!s.num){ok=false;msg='Informe o número, letra ou forma.';} }
    else { const n=s.tipo==='torta-mac-9'?9:25; valor=p(s.tipo); macs=n; nome='Torta de macarons · '+n; det=s.sab.join(', ')||'sabores a definir'; if(!s.sab.length){ok=false;msg='Escolha os sabores.';} } }
  if(tab==='presentes'){ if(s.kit==='combo-doce'){ valor=p('combo-doce'); macs=3; nome='Combo Doce'; det='Mini bolo '+s.mini+' · 3 macarons · 2 trufas'+(s.sab.length?' · '+s.sab.join(', '):''); }
    else if(s.kit==='caixa-torre-46'){ valor=p('caixa-torre-46'); macs=46; nome='Caixa torre · 46 macarons'; det=s.sab.join(', ')||'sabores a definir'; if(!s.sab.length){ok=false;msg='Escolha os sabores.';} }
    else { preco='orcamento'; valor=0; nome={'kit-lata':'Kit de Natal · lata ilustrada','kit-esfera':'Kit de Natal · esferas de acrílico','kit-casinha':'Kit de Natal · caixa casinha de gengibre'}[s.kit]; det='Valor confirmado pela equipe (cardápio de presentes)'; } }
  if(tab==='orcamento'){ preco='orcamento'; nome='Orçamento · '+s.o; det=(s.q?s.q+' · ':'')+(s.desc||''); if(!s.desc){ok=false;msg='Conte o que você precisa.';} }
  // composição sabor × cor para a produção
  let comp=null;
  if(macs){ let pares=[];
    if(tab==='caixa'&&!s.auto) pares=Object.entries(s.sab).filter(e=>e[1]).map(([k,v])=>[k,v]);
    else { const ss=(s.sab&&s.sab.length&&Array.isArray(s.sab))?s.sab:['Sortidos']; const per=Math.floor(macs/ss.length); pares=ss.map((x,i)=>[x,i===ss.length-1?macs-per*(ss.length-1):per]); }
    const cs=(s.cores&&s.cores.length)?s.cores:['Branco']; comp=pares.map(([sab,q],i)=>({s:sab,c:cs[i%cs.length],q})); }
  return {tipo:tab,nome,det,comp,valor:Math.round(valor*100)/100,macs,qtd:1,preco,ok,msg};
}

/* ---------- formulários ---------- */
function form(){
  const s=S[tab]; let h='';
  if(tab==='caixa'){ const tot=Object.values(s.sab).reduce((a,b)=>a+b,0);
    h+=step(1,'Tamanho da caixa',optGrid('n',[5,6,10,12,18].map(n=>[n,n+' macarons',brl(p('caixa-'+n))]),s.n));
    h+=step(2,`Sabores <span class="tag ${tot===s.n||s.auto?'ok':'warn'}" style="margin-left:auto">${s.auto?'a Nube escolhe':tot+' de '+s.n}</span>`,
      `<p class="small muted">Monte combinando sabores. A cor não interfere no sabor.</p><div class="sab-grid">${sabDisp().map(x=>{const q=s.sab[x.nome]||0;return `<div class="sab ${q?'on':''}"><div>${esc(x.nome)}${x.obs?`<small>${esc(x.obs)}</small>`:''}</div><div class="qty"><button type="button" data-sq="${esc(x.nome)}" data-d="-1">${ic('menos')}</button><b>${q}</b><button type="button" data-sq="${esc(x.nome)}" data-d="1">${ic('mais')}</button></div></div>`;}).join('')}</div>
      <p style="margin:12px 0 0"><button type="button" class="chip ${s.auto?'on':''}" data-flag="auto">Deixar a Nube escolher os sabores</button></p>`);
    h+=step(3,'Cores da caixa',coresSel('cores',s.cores,4)+'<div style="margin-top:12px">'+prev(s.n,s.cores)+'</div>');
    h+=step(4,'Cartão (opcional)',`<input data-in="cartao" maxlength="60" placeholder="Ex.: Feliz Natal, Ana! Com carinho, Bia" value="${esc(s.cartao)}"><p class="tiny muted" style="margin:6px 0 0">Mensagem impressa no cartão, sem custo. Para escrever no macaron, use Personalizados.</p>`); }
  if(tab==='macarons'){
    h+=step(1,'Tamanho',optGrid('tam',[['trad','Tradicional · 4,5 cm',brl(p('mac-trad-1'))+' a '+brl(p('mac-trad-500'))+' un'],['mini','Mini · 3,5 cm','mín. 15 · '+brl(p('mac-mini-15'))+' un'],['petit','Petit four · 2 cm','mín. 30 · '+brl(p('mac-petit'))+' un']],s.tam));
    h+=step(2,'Quantidade',`<input type="number" min="1" step="1" data-in="q" value="${s.q}" style="max-width:160px"> <span class="small muted">${s.tam==='trad'?'50+ = '+brl(p('mac-trad-50'))+' · 100+ = '+brl(p('mac-trad-100'))+' · 500+ = '+brl(p('mac-trad-500')):''}</span>`);
    h+=step(3,'Sabores (até 6)',sabChips('sab',s.sab,6)); h+=step(4,'Cores',coresSel('cores',s.cores,6)+'<div style="margin-top:12px">'+prev(+s.q,s.cores)+'</div>'); }
  if(tab==='personalizados'){
    h+=step(1,'Tipo de personalização',optGrid('tipo',[['escrita','Escrita à mão','a partir de '+brl(p('pers-escrita'))+' un'],['formato','Formato especial','a partir de '+brl(p('pers-formato'))+' un'],['desenho','Desenho','a partir de '+brl(p('pers-desenho'))+' un']],s.tipo));
    h+=step(2,'Quantidade e texto',`<div class="row"><label class="f"><span>Quantidade (mín. 10)</span><input type="number" min="10" data-in="q" value="${s.q}"></label><label class="f"><span>O que vai escrito / desenhado</span><input data-in="texto" placeholder="Ex.: nomes dos convidados, “Feliz 30”" value="${esc(s.texto)}"></label></div>
      <label class="f"><span>Foto de referência (opcional)</span><input type="file" accept="image/*" data-file="ref"></label>${s.ref?`<span class="tag ok">${ic('clip')} ${esc(s.ref)}</span>`:''}`);
    h+=step(3,'Sabores',sabChips('sab',s.sab,6)); h+=step(4,'Cor base',coresSel('cores',s.cores,3));
    h+=`<p class="demo-note">Personalizados têm preço “a partir de”: a equipe confere a complexidade e confirma o valor final antes do pagamento.</p>`; }
  if(tab==='lembrancinhas'){ const ms=s.tipo==='t'?[1,2,3,4]:[1,2,3,4,6,8];
    h+=step(1,'Tipo',optGrid('tipo',[['t','Tradicional','acetato + laço de fita'],['p','Personalizada','macarons escritos ou desenhados']],s.tipo));
    h+=step(2,'Macarons por lembrancinha',optGrid('m',ms.map(m=>[m,m+' macaron'+(m>1?'s':''),(s.tipo==='p'?'a partir de ':'')+brl(p('lemb-'+s.tipo+'-'+m))+' cada']),s.m));
    h+=step(3,'Quantidade de lembrancinhas',`<input type="number" min="1" data-in="q" value="${s.q}" style="max-width:160px">`);
    h+=step(4,'Sabores e laço',sabChips('sab',s.sab,4)+'<p class="small" style="margin:14px 0 6px"><b>Cor do laço</b></p>'+chipsSel('laco',['Verde pistache','Rosa','Branco','Vermelho','Dourado'],[s.laco],1)+(s.tipo==='p'?`<label class="f" style="margin-top:12px"><span>Referência (opcional)</span><input type="file" accept="image/*" data-file="ref"></label>`:'')); }
  if(tab==='torre'){
    h+=step(1,'Número de andares',optGrid('a',Object.entries(N.torreQtd).map(([a,q])=>[a,a+' andares',q+' macarons · '+brl(p('torre-'+a))]),s.a));
    h+=step(2,'Sabores (até 6)',sabChips('sab',s.sab,6)); h+=step(3,'Cores do evento',coresSel('cores',s.cores,5)+'<div style="margin-top:12px">'+prev(N.torreQtd[s.a],s.cores)+'</div>');
    h+=step(4,'Entrega',`<p class="small muted">A torre é entregue desmontada, com instruções no WhatsApp. Devolveu a estrutura limpa? Ganhe uma caixa com 6 macarons.</p><button type="button" class="chip ${s.montagem?'on':''}" data-flag="montagem">Quero entrega e montagem no local (sob consulta)</button>`); }
  if(tab==='bolo'){
    h+=step(1,'Tamanho',optGrid('t',N.bolos.map(b=>[b.id,'Bolo '+b.nome,b.diam+' · '+b.pessoas+' · '+brl(p('bolo-'+b.id))]),s.t));
    h+=step(2,'Massa',chipsSel('massa',N.bolosMassas,[s.massa],1)); h+=step(3,'Recheio',chipsSel('rech',N.bolosRecheios,[s.rech],1));
    h+=step(4,'Decoração',`<p class="small muted">Todos cobertos de buttercream. PP a G já levam até 6 macarons.</p>${N.bolosExtras.map(e=>{const q=s.ext[e.id]||0;return `<div class="sab ${q?'on':''}" style="margin-bottom:8px"><div>${e.nome}<small>${e.apartir?'a partir de ':''}${brl(p(e.id))}${e.un?' cada':''}</small></div>${e.un?`<div class="qty"><button type="button" data-ex="${e.id}" data-d="-1">${ic('menos')}</button><b>${q}</b><button type="button" data-ex="${e.id}" data-d="1">${ic('mais')}</button></div>`:`<button type="button" class="chip ${q?'on':''}" data-ex="${e.id}" data-d="t">${q?'Incluído':'Incluir'}</button>`}</div>`;}).join('')}
      <label class="f"><span>Escrita no bolo (opcional)</span><input data-in="escrita" placeholder="Ex.: Feliz dia das mães" value="${esc(s.escrita)}"></label>`); }
  if(tab==='torta'){
    h+=step(1,'Tipo',optGrid('tipo',[['tnum-trad','Torta Número tradicional','25 cm · 10 a 15 pessoas · '+brl(p('tnum-trad'))],['tnum-red','Torta Número reduzida','20 cm · 5 a 8 pessoas · '+brl(p('tnum-red'))],['torta-mac-9','Torta de macarons 9',brl(p('torta-mac-9'))],['torta-mac-25','Torta de macarons 25',brl(p('torta-mac-25'))]],s.tipo));
    if(s.tipo.startsWith('tnum')){ h+=step(2,'Número, letra ou forma',`<input data-in="num" maxlength="6" placeholder="Ex.: 30, A, ♥" value="${esc(s.num)}" style="max-width:200px">`); h+=step(3,'Massa e recheio',chipsSel('massa',N.tnumMassas,[s.massa],1)+'<div style="height:12px"></div>'+chipsSel('rech',N.tnumRecheios,[s.rech],1)); }
    else h+=step(2,'Sabores',sabChips('sab',s.sab,5)); }
  if(tab==='presentes'){
    h+=step(1,'Escolha',optGrid('kit',[['combo-doce','Combo Doce','mini bolo + 3 macarons + 2 trufas · '+brl(p('combo-doce'))],['caixa-torre-46','Caixa torre','46 macarons · '+brl(p('caixa-torre-46'))],['kit-lata','Natal · lata ilustrada','sob consulta'],['kit-esfera','Natal · esferas de acrílico','sob consulta'],['kit-casinha','Natal · caixa casinha','sob consulta']],s.kit));
    if(s.kit==='combo-doce') h+=step(2,'Mini bolo',chipsSel('mini',N.comboMiniBolo,[s.mini],1))+step(3,'Sabores dos macarons (até 3)',sabChips('sab',s.sab,3));
    else if(s.kit==='caixa-torre-46') h+=step(2,'Sabores (até 6)',sabChips('sab',s.sab,6));
    else h+=`<div class="step"><img src="assets/img/${{'kit-lata':'natal-kit.jpg','kit-esfera':'esferas-natal.jpg','kit-casinha':'casinha-gengibre.jpg'}[s.kit]}" alt="" style="border-radius:14px;max-height:300px;object-fit:cover;width:100%;margin-bottom:12px"><p class="small muted">Os kits de Natal seguem o cardápio de presentes. Adicione ao pedido e a equipe confirma valor e disponibilidade.</p></div>`; }
  if(tab==='orcamento'){
    h+=step(1,'O que você precisa?',chipsSel('o',['Macaron Big 6,5 cm','Logo da empresa (corporativo)','Tags ou luvas personalizadas','Torta com macarons personalizados','Entrega e montagem de torre','Outro'],[s.o],1));
    h+=step(2,'Detalhes',`<label class="f"><span>Quantidade aproximada</span><input data-in="q" value="${esc(s.q)}" placeholder="Ex.: 200 unidades"></label><label class="f"><span>Descreva o pedido</span><textarea data-in="desc" placeholder="Cores, tema, evento, referências…">${esc(s.desc)}</textarea></label>`); }
  const c=calc();
  const vtxt = c.preco==='orcamento'?'Sob orçamento':(c.preco==='apartir'?'a partir de ':'')+brl(c.valor);
  h+=`<div class="addbar"><div class="v"><small>${c.preco==='fechado'?'Valor':c.preco==='apartir'?'Valor estimado · confirmado pela equipe':'A equipe envia o valor'}</small>${vtxt}</div><div>${c.ok?'':`<span class="small" style="color:var(--bad);margin-right:10px">${esc(c.msg)}</span>`}<button class="btn btn-p" id="add" ${c.ok?'':'disabled'}>${ic('mais')} Adicionar ao pedido</button></div></div>`;
  $('#builder').innerHTML=h; bind();
}

function bind(){
  const s=S[tab], re=()=>form();
  $$('[data-set]').forEach(b=>b.onclick=()=>{ const k=b.dataset.set, v=b.dataset.v; s[k]=isNaN(+v)?v:+v; if(tab==='caixa'&&k==='n'){} if(tab==='lembrancinhas'&&k==='tipo'){s.m=2;} re(); });
  $$('[data-tog]').forEach(b=>b.onclick=()=>{ const k=b.dataset.tog,v=b.dataset.v,max=+b.dataset.max; if(max===1){ s[k]=Array.isArray(s[k])?[v]:v; } else { const a=s[k]; const i=a.indexOf(v); if(i>=0)a.splice(i,1); else { if(a.length>=max)a.shift(); a.push(v);} } re(); });
  $$('[data-sq]').forEach(b=>b.onclick=()=>{ const k=b.dataset.sq,d=+b.dataset.d, tot=Object.values(s.sab).reduce((a,c)=>a+c,0); if(d>0&&tot>=s.n) return U.toast('A caixa já está completa.'); s.sab[k]=Math.max(0,(s.sab[k]||0)+d); s.auto=false; re(); });
  $$('[data-flag]').forEach(b=>b.onclick=()=>{ s[b.dataset.flag]=!s[b.dataset.flag]; re(); });
  $$('[data-ex]').forEach(b=>b.onclick=()=>{ const k=b.dataset.ex; if(b.dataset.d==='t') s.ext[k]=s.ext[k]?0:1; else s.ext[k]=Math.max(0,(s.ext[k]||0)+(+b.dataset.d)); re(); });
  $$('[data-in]').forEach(i=>{ i.oninput=()=>{ s[i.dataset.in]=i.value; const c=calc(); const bar=$('.addbar'); if(bar){ const pos=i.selectionStart; re(); const ni=$(`[data-in="${i.dataset.in}"]`); if(ni){ ni.focus(); try{ni.setSelectionRange(pos,pos);}catch(e){} } } }; });
  $$('[data-file]').forEach(i=>i.onchange=()=>{ s[i.dataset.file]=i.files[0]?i.files[0].name:''; re(); });
  const add=$('#add'); if(add) add.onclick=()=>{ const c=calc(); if(!c.ok) return; delete c.ok; delete c.msg; CARRINHO.add(c); U.toast('Adicionado ao pedido: '+esc(c.nome)); resetState(); form(); resumo(); if(window.innerWidth<980) $('#resumo').scrollIntoView({behavior:'smooth'}); };
}

function tabs(){ $('#tabs').innerHTML=TABS.map(t=>`<button class="chip ${t[0]===tab?'on':''}" data-tab="${t[0]}">${ic(t[2])}${t[1]}</button>`).join(''); $$('[data-tab]').forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; history.replaceState(null,'','#'+tab); tabs(); form(); }); }

function resumo(){
  const a=CARRINHO.get(), tot=a.reduce((s,i)=>s+i.valor,0), apar=a.some(i=>i.preco!=='fechado');
  $('#resumo').innerHTML=`<div class="card"><h3>Meu pedido</h3>${a.length?a.map(i=>`<div class="it"><div>${esc(i.nome)}<small>${esc(i.det)}</small><button data-rm="${i.uid}">remover</button></div><b>${i.preco==='orcamento'?'orçamento':(i.preco==='apartir'?'a partir de ':'')+brl(i.valor)}</b></div>`).join(''):'<p class="muted small">Seu pedido está vazio. Monte um item ao lado.</p>'}
  ${a.length?`<div class="tot"><span>Total</span><span>${apar?'≈ ':''}${brl(tot)}</span></div>${apar?'<p class="tiny muted">Itens personalizados ou sob orçamento são confirmados pela equipe antes do pagamento.</p>':''}<button class="btn btn-p btn-block" id="go">Escolher data e finalizar</button>`:''}
  <p class="tiny muted" style="margin:12px 0 0">Pagamento antecipado garante a vaga na agenda · retirada na CLS 216 ou 910 Sul.</p></div>`;
  $$('[data-rm]').forEach(b=>b.onclick=()=>{ CARRINHO.remove(b.dataset.rm); resumo(); });
  const g=$('#go'); if(g) g.onclick=checkout;
}

/* ---------- finalizar ---------- */
let CO={loja:'cls216',data:'',hora:'',nome:'',whats:'',ocasiao:'',esp:'',obs:''};
function antecedencia(a){ return Math.max(...a.map(i=>N.antecedencia[i.tipo]||2)); }
function diasDisp(a){ const need=a.reduce((s,i)=>s+(i.macs||0),0), min=antecedencia(a), out=[]; let d=addDays(today(),min);
  while(out.length<8){ if(d.getDay()!==0){ const usado=U.macsDoDia(iso(d)); out.push({d:iso(d),ocup:Math.min(1,usado/N.capacidadeDia),lotado:usado+need>N.capacidadeDia}); } d=addDays(d,1); } return out; }
function horas(dIso){ const h=N.horarios[parse(dIso).getDay()]; if(!h) return []; const out=[]; let [hh,mm]=h[0].split(':').map(Number); const [eh,em]=h[1].split(':').map(Number);
  while(hh*60+mm<=eh*60+em-30){ out.push(U.pad(hh)+':'+U.pad(mm)); mm+=30; if(mm>=60){hh++;mm-=60;} } return out; }
function checkout(){
  const a=CARRINHO.get(); if(!a.length) return; const ds=diasDisp(a); if(!CO.data||!ds.find(x=>x.d===CO.data&&!x.lotado)) CO.data=(ds.find(x=>!x.lotado)||{}).d||'';
  const hs=CO.data?horas(CO.data):[]; if(!hs.includes(CO.hora)) CO.hora=hs[Math.min(4,hs.length-1)]||'';
  $('#area').innerHTML=`<p><button class="btn btn-g btn-sm" id="back">${ic('voltar')} Voltar e editar</button></p>
  ${step(1,'Loja de retirada',optGrid('loja',N.lojas.map(l=>[l.id,l.nome,l.end]),CO.loja))}
  ${step(2,'Data e horário de retirada',`<p class="small muted">Antecedência mínima para este pedido: ${antecedencia(a)} dias. A agenda mostra a ocupação de cada dia.</p>
    <div class="opt-grid">${ds.map(x=>`<button type="button" class="opt ${x.d===CO.data?'on':''}" data-dia="${x.d}" ${x.lotado?'disabled style="opacity:.5;cursor:not-allowed"':''}><b>${fmtDL(x.d)}</b><span class="small ${x.lotado?'':'muted'}" style="${x.lotado?'color:var(--bad)':''}">${x.lotado?'agenda lotada':Math.round(x.ocup*100)+'% ocupado'}</span></button>`).join('')}</div>
    <label class="f" style="margin-top:14px;max-width:220px"><span>Horário</span><select id="hora">${hs.map(h=>`<option ${h===CO.hora?'selected':''}>${h}</option>`).join('')}</select></label>`)}
  ${step(3,'Seus dados',`<div class="row"><label class="f"><span>Nome</span><input id="co-nome" value="${esc(CO.nome)}" placeholder="Seu nome"></label><label class="f"><span>WhatsApp</span><input id="co-whats" value="${esc(CO.whats)}" placeholder="(61) 9 0000-0000" inputmode="tel"></label></div>
    <div class="row"><label class="f"><span>Ocasião</span><select id="co-oc">${['','Aniversário','Natal','Casamento','Corporativo','Presente','Chá de bebê','Formatura','Outro'].map(o=>`<option ${o===CO.ocasiao?'selected':''} value="${o}">${o||'Selecione'}</option>`).join('')}</select></label>
    <label class="f"><span>Uma data especial para lembrarmos você (opcional)</span><input type="date" id="co-esp" value="${esc(CO.esp)}"></label></div>
    <label class="f"><span>Observações</span><textarea id="co-obs" placeholder="Alergias, detalhes da retirada…">${esc(CO.obs)}</textarea></label>`)}
  ${step(4,'Pagamento',pagamentoInfo(a))}
  <div class="addbar"><div class="v"><small>Total do pedido</small>${a.some(i=>i.preco!=='fechado')?'≈ ':''}${brl(a.reduce((s,i)=>s+i.valor,0))}</div><button class="btn btn-p" id="fin">${btnTxt(a)}</button></div>`;
  $('#back').onclick=()=>{ $('#area').innerHTML='<div class="mp-tabs" id="tabs"></div><div id="builder"></div>'; tabs(); form(); };
  $$('[data-set="loja"]').forEach(b=>b.onclick=()=>{ keep(); CO.loja=b.dataset.v; checkout(); });
  $$('[data-dia]').forEach(b=>b.onclick=()=>{ keep(); CO.data=b.dataset.dia; checkout(); });
  $('#fin').onclick=finalizar; window.scrollTo({top:0,behavior:'smooth'});
}
function keep(){ const v=id=>{const e=$('#'+id);return e?e.value:'';}; CO.hora=v('hora')||CO.hora; CO.nome=v('co-nome'); CO.whats=v('co-whats'); CO.ocasiao=v('co-oc'); CO.esp=v('co-esp'); CO.obs=v('co-obs'); }
function modo(){ return STORE.get().config.pagamento; }
function pagamentoInfo(a){
  if(a.some(i=>i.preco==='orcamento')) return `<p>Seu pedido tem itens <b>sob orçamento</b>. A equipe da Nube analisa, envia o valor pelo WhatsApp e, depois da sua aprovação, o Pix para garantir a data.</p>`;
  if(a.some(i=>i.preco==='apartir')) return `<p>Seu pedido tem itens <b>personalizados</b>. A equipe confere os detalhes e confirma o valor final. Em seguida você recebe o Pix para garantir a data.</p>`;
  return modo()==='auto' ? `<p>Pagamento por <b>Pix</b>. Ao continuar, geramos o QR Code com o valor exato. A confirmação é automática e o pedido entra na agenda na hora.</p>`
    : `<p>Ao finalizar, você recebe no WhatsApp a <b>chave Pix e o valor do sinal</b>. Envie o comprovante por lá: a equipe confirma e o pedido entra na agenda.</p>`;
}
function btnTxt(a){ return a.some(i=>i.preco!=='fechado')?'Enviar para aprovação':modo()==='auto'?'Gerar Pix':'Finalizar pedido'; }
function finalizar(){
  keep(); const a=CARRINHO.get();
  if(!CO.nome.trim()||CO.whats.replace(/\D/g,'').length<10) return U.toast('Preencha nome e WhatsApp com DDD.');
  if(!CO.data||!CO.hora) return U.toast('Escolha a data e o horário de retirada.');
  const db=STORE.get(); const w=CO.whats.trim();
  let cli=db.clientes.find(c=>c.whats.replace(/\D/g,'')===w.replace(/\D/g,''));
  if(!cli){ cli={id:'c'+Date.now(),nome:CO.nome.trim(),contato:'',empresa:CO.ocasiao==='Corporativo',whats:w,bairro:'',ocasiao:CO.ocasiao||'Presente',dataEsp:CO.esp||'',tipoData:CO.esp?'Data especial':'',pedidos:0,gasto:0,ultimo:iso(today()),desde:iso(today()),natal:CO.ocasiao==='Natal',origem:'Site',novo:true}; db.clientes.unshift(cli); }
  const temOrc=a.some(i=>i.preco==='orcamento'), temAp=a.some(i=>i.preco==='apartir');
  const status = temOrc?'orcamento':temAp?'aprovacao':modo()==='auto'?'sinal':'sinal';
  const num=U.STORE.nextNum();
  const enc={id:'e'+num,num,criado:iso(today()),clienteId:cli.id,cliente:cli.nome,whats:cli.whats,loja:CO.loja,retirada:CO.data,hora:CO.hora,
    itens:a.map(({uid,...r})=>r),total:Math.round(a.reduce((s,i)=>s+i.valor,0)*100)/100,status,canal:'site',ocasiao:CO.ocasiao,obs:CO.obs,pagamento:null,novo:true,
    hist:[{em:new Date().toLocaleString('pt-BR'),t:'Pedido feito pelo site'}]};
  db.encomendas.push(enc); STORE.save(); CARRINHO.clear(); resumo();
  if(status==='sinal'&&modo()==='auto') return pix(enc);
  done(enc);
}
function pix(enc){
  const code='00020126580014BR.GOV.BCB.PIX0136nube-exemplo-pix-'+enc.num+'5204000053039865406'+enc.total.toFixed(2)+'5802BR5909NUBE CAFE6008BRASILIA62070503***6304DEMO';
  $('#area').innerHTML=`<div class="step"><h3><span class="n">${ic('pix')}</span>Pague com Pix para garantir sua data</h3>
   <div class="pixbox">${U.fakeQR('nube'+enc.num)}<div><p style="margin:0">Pedido <b>#${enc.num}</b> · <b>${brl(enc.total)}</b></p><p class="small muted" style="margin:4px 0">Retirada ${fmtDL(enc.retirada)} às ${enc.hora} · ${U.lojaNome(enc.loja)}</p><code>${code}</code>
   <button class="btn btn-g btn-sm" id="copy">Copiar código Pix</button></div></div>
   <p class="demo-note" style="margin-top:14px">Demonstração: QR Code ilustrativo. No sistema real, o banco avisa o pagamento e o pedido é confirmado sozinho.</p>
   <button class="btn btn-p" id="paid">${ic('check')} Simular pagamento confirmado pelo banco</button></div>`;
  $('#copy').onclick=()=>{ navigator.clipboard&&navigator.clipboard.writeText(code); U.toast('Código copiado.'); };
  $('#paid').onclick=()=>{ $('#paid').disabled=true; $('#paid').textContent='Aguardando confirmação do banco…'; setTimeout(()=>{ const db=STORE.get(), e=db.encomendas.find(x=>x.id===enc.id); e.status='pago'; e.pagamento={metodo:'Pix',em:iso(today()),auto:true}; e.hist.push({em:new Date().toLocaleString('pt-BR'),t:'Pix confirmado automaticamente pelo banco'}); STORE.save(); done(e); },1400); };
  window.scrollTo({top:0,behavior:'smooth'});
}
function done(e){
  const msg={pago:'Pagamento confirmado! Seu pedido já está na agenda.',sinal:'Pedido recebido! Enviamos a chave Pix do sinal no seu WhatsApp. Envie o comprovante por lá para garantir a data.',aprovacao:'Pedido enviado! A equipe confere os detalhes e confirma o valor no seu WhatsApp.',orcamento:'Pedido de orçamento enviado! A equipe responde no seu WhatsApp com o valor.'}[e.status];
  const txt=`Olá, Nube! Pedido #${e.num}\n${e.itens.map(i=>'• '+i.nome+(i.det?' ('+i.det+')':'')).join('\n')}\nRetirada: ${fmtDL(e.retirada)} às ${e.hora} · ${U.lojaNome(e.loja)}\nTotal: ${brl(e.total)}\nNome: ${e.cliente}`;
  $('#area').innerHTML=`<div class="step" style="text-align:center;padding:36px 22px"><div class="ok-big">${ic('check')}</div><h2>Pedido #${e.num}</h2><p>${msg}</p>
    <p class="small muted">${e.itens.map(i=>esc(i.nome)).join(' · ')}<br>Retirada ${fmtDL(e.retirada)} às ${e.hora} · ${U.lojaNome(e.loja)}</p>
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px"><a class="btn btn-o" target="_blank" rel="noopener" href="${U.wa(txt)}">${ic('whats')} Enviar resumo no WhatsApp</a><a class="btn btn-p" href="painel/#encomendas/${e.id}">Ver este pedido no Painel Nube</a><a class="btn btn-g" href="montar.html">Fazer outro pedido</a></div></div>`;
  resumo(); window.scrollTo({top:0,behavior:'smooth'});
}

document.addEventListener('DOMContentLoaded',()=>{
  const h=location.hash.replace('#',''); if(TABS.some(t=>t[0]===h)) tab=h;
  tabs(); form(); resumo(); if(h==='resumo'&&CARRINHO.get().length) setTimeout(checkout,50);
});
})();
