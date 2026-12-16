/* Painel Nube · estrutura, tela principal, encomendas e produção */
(function(){
const {$,$$,ic,brl,brl0,kbrl,pct,esc,STORE,ST,iso,today,addDays,parse,fmtD,fmtDL,lojaNome,openModal,closeModal,toast,wa}=U, N=NUBE;
const SETORES=[
  ['site','Site e Vitrine','site'],['encomendas','Encomendas','encomendas'],['producao','Produção','producao'],['estoque','Estoque','estoque'],
  ['financeiro','Financeiro','financeiro'],['clientes','Clientes e Marketing','clientes'],['balcao','Balcão do Café','balcao'],['cardapio','Cardápio e Produtos','cardapio']
];
window.VIEWS = window.VIEWS || {};
window.P = { LF: sessionStorage.getItem('nube-loja')||'todas' };
const hoje = () => iso(today());
const db = () => STORE.get();
const byLoja = arr => P.LF==='todas'?arr:arr.filter(x=>x.loja===P.LF);
P.byLoja = byLoja; P.SETORES=SETORES;

/* ---------- casca ---------- */
function shell(){
  document.body.innerHTML=`<div class="app"><aside class="side"><div class="lg"><img src="../assets/img/logo.png" alt="Nube"><div><small>Painel</small><b style="font-family:var(--serif);font-weight:500">Gestão Nube</b></div></div>
    <a class="nv" href="#inicio" data-r="inicio">${ic('inicio')}Início</a>${SETORES.map(s=>`<a class="nv" href="#${s[0]}" data-r="${s[0]}">${ic(s[2])}${s[1]}<span class="bd" data-bd="${s[0]}" style="display:none"></span></a>`).join('')}
    <div class="foot"><a class="nv" href="../index.html" style="padding-left:4px">${ic('site')}Ver o site</a><a class="nv" href="#" id="reset" style="padding-left:4px">${ic('refresh')}Restaurar dados demo</a><a class="nv" href="#" id="sair" style="padding-left:4px">${ic('sair')}Sair</a><p style="margin:8px 4px 0">Protótipo · dados de exemplo</p></div></aside>
    <div class="main"><nav class="mnav"><a href="#inicio" data-r="inicio">${ic('inicio')}Início</a>${SETORES.map(s=>`<a href="#${s[0]}" data-r="${s[0]}">${ic(s[2])}${s[1]}</a>`).join('')}<a href="../index.html">${ic('site')}Site</a></nav>
    <div class="bar"><h1 id="ttl"></h1><div class="sp"><select id="lf" aria-label="Loja"><option value="todas">Todas as lojas</option>${N.lojas.map(l=>`<option value="${l.id}">${l.nome}</option>`).join('')}</select>
      <button class="ibtn" id="bell" aria-label="Alertas">${ic('sino')}<span class="bd" id="bellN"></span></button></div></div>
    <div id="view"></div></div></div>`;
  $('#lf').value=P.LF; $('#lf').onchange=e=>{ P.LF=e.target.value; sessionStorage.setItem('nube-loja',P.LF); route(); };
  $('#reset').onclick=e=>{ e.preventDefault(); STORE.reset(); toast('Dados de demonstração restaurados.'); route(); };
  $('#sair').onclick=e=>{ e.preventDefault(); sessionStorage.removeItem('nube-login'); location.reload(); };
  $('#bell').onclick=()=>{ location.hash='#inicio'; setTimeout(()=>{ const a=$('#atencao'); a&&a.scrollIntoView({behavior:'smooth'}); },60); };
  U.tipInit();
}
function badges(){
  const d=db(), h=hoje();
  const novas=d.encomendas.filter(e=>['orcamento','aprovacao','sinal'].includes(e.status)).length;
  const est=d.estoque.filter(e=>e.qtd<e.min).length;
  const set=(k,v)=>{ const b=$(`[data-bd="${k}"]`); if(b){ b.textContent=v; b.style.display=v?'inline':'none'; } };
  set('encomendas',novas); set('estoque',est);
  const al=novas+est+d.torres.filter(t=>t.status==='atrasada').length; $('#bellN').textContent=al; $('#bellN').style.display=al?'grid':'none';
}
function route(){
  const [r,arg]=(location.hash.replace('#','')||'inicio').split('/');
  const view=VIEWS[r]?r:'inicio';
  $$('[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===view));
  const s=SETORES.find(x=>x[0]===view); $('#ttl').textContent=s?s[1]:saud();
  closeModal(); $('#view').innerHTML=''; VIEWS[view]($('#view'),arg); badges();
  const on=$('.mnav a.on'); if(on) on.scrollIntoView({inline:'center',block:'nearest'});
}
P.route=route; P.badges=badges;
function saud(){ const h=new Date().getHours(); return (h<12?'Bom dia':h<18?'Boa tarde':'Boa noite')+', Joana'; }

/* ---------- financeiro base (compartilhado) ---------- */
P.fin=function(){
  const d=db(), t=today(), F=d.fin, dia=t.getDate(), h=hoje();
  const lojaShare = r => P.LF==='todas'?1:(P.LF==='cls216'?r.cls:r.s910)/(r.cls+r.s910);
  const dias=F.diario.map(r=>{ const f=lojaShare(r); return {d:r.d,enc:r.enc*f,bal:r.bal*f,ifood:r.ifood*f,cls:r.cls,s910:r.s910,tot:(r.enc+r.bal+r.ifood)*f}; });
  // hoje: balcão real + encomendas pagas hoje + iFood estimado
  const bal=byLoja(d.balcao).reduce((s,b)=>s+b.total,0);
  const enc=byLoja(d.encomendas).filter(e=>e.pagamento&&e.pagamento.em===h).reduce((s,e)=>s+e.total,0);
  const ifood=Math.round(F.metaMes/F.diasMes*0.12*(P.LF==='todas'?1:P.LF==='cls216'?.6:.4));
  const clsH=d.balcao.filter(b=>b.loja==='cls216').reduce((s,b)=>s+b.total,0)+d.encomendas.filter(e=>e.loja==='cls216'&&e.pagamento&&e.pagamento.em===h).reduce((s,e)=>s+e.total,0)+ifood*.6;
  const s910H=d.balcao.filter(b=>b.loja==='910sul').reduce((s,b)=>s+b.total,0)+d.encomendas.filter(e=>e.loja==='910sul'&&e.pagamento&&e.pagamento.em===h).reduce((s,e)=>s+e.total,0)+ifood*.4;
  dias.push({d:dia,enc,bal,ifood,tot:enc+bal+ifood,cls:clsH,s910:s910H,hoje:true});
  const sum=k=>dias.reduce((s,r)=>s+r[k],0);
  const tot=sum('tot'), E=sum('enc'), B=sum('bal'), I=sum('ifood');
  const fator = P.LF==='todas'?1:P.LF==='cls216'?.6:.4;
  const meta=F.metaMes*fator;
  const proj = tot/(dia-0.4)*F.diasMes;
  const fixosMes={'Folha de pagamento (com encargos)':23500,'Aluguel e condomínio':9800,'Energia, água e gás':2900,'Marketing e Instagram':1800,'Contador e sistemas':1400,'Manutenção e outros':1600};
  for(const k in fixosMes) fixosMes[k]=Math.round(fixosMes[k]*fator);
  const fixosTot=Object.values(fixosMes).reduce((a,b)=>a+b,0);
  const fixosProp=fixosTot*dia/F.diasMes;
  const simples=tot*0.065, taxasIfood=I*0.262, taxasCartao=(B*0.62+E*0.15)*0.024, cmv=tot*0.31, emb=E*0.055+B*0.02;
  const varTot=simples+taxasIfood+taxasCartao+cmv+emb, mc=1-varTot/tot;
  const lucro=tot-varTot-fixosProp;
  const pe=fixosTot/mc;
  return {dias,tot,E,B,I,meta,proj,fixosMes,fixosTot,fixosProp,simples,taxasIfood,taxasCartao,cmv,emb,mc,lucro,pe,dia,diasMes:F.diasMes,bal,enc,ifood,hojeTot:enc+bal+ifood};
};

/* ---------- INÍCIO ---------- */
VIEWS.inicio=function(el){
  const d=db(), h=hoje(), amanha=iso(addDays(today(),1)), F=P.fin();
  const ret=byLoja(d.encomendas).filter(e=>e.retirada===h&&e.status!=='orcamento').sort((a,b)=>a.hora.localeCompare(b.hora));
  const pend=ret.filter(e=>e.status!=='retirado').length;
  const macsAm=byLoja(d.encomendas).filter(e=>e.retirada===amanha&&['pago','producao','sinal'].includes(e.status)).reduce((s,e)=>s+e.itens.reduce((a,i)=>a+(i.macs||0),0),0);
  const baixo=d.estoque.filter(e=>e.qtd<e.min).sort((a,b)=>a.qtd/a.min-b.qtd/b.min);
  const orc=d.encomendas.filter(e=>e.status==='orcamento'), apr=d.encomendas.filter(e=>e.status==='aprovacao'), sin=d.encomendas.filter(e=>e.status==='sinal');
  const atr=d.torres.filter(t=>t.status==='atrasada');
  const dt=today(); const dataTxt=U.DIAS[dt.getDay()]+', '+dt.getDate()+' de '+U.MESES_L[dt.getMonth()];
  el.innerHTML=`<p class="muted" style="margin:-8px 0 18px">${dataTxt} · ${P.LF==='todas'?'todas as lojas':'loja '+lojaNome(P.LF)}</p>
  <div class="grid g4">
    <div class="card kpi"><div class="l">${ic('encomendas')}Retiradas hoje</div><div class="v">${ret.length}</div><div class="s">${pend} ainda por retirar</div></div>
    <div class="card kpi"><div class="l">${ic('producao')}Macarons a produzir</div><div class="v">${macsAm.toLocaleString('pt-BR')}</div><div class="s">para as retiradas de amanhã</div></div>
    <div class="card kpi"><div class="l">${ic('financeiro')}Recebido hoje</div><div class="v">${brl0(F.hojeTot)}</div><div class="s">encomendas ${brl0(F.enc)} · balcão ${brl0(F.bal)}</div></div>
    <div class="card kpi ${baixo.length?'alert':''}"><div class="l">${ic('estoque')}Estoque</div><div class="v">${baixo.length?ic('alerta','')+' '+esc(baixo[0].nome.split(' (')[0].toLowerCase())+' acabando':'tudo em dia'}</div><div class="s">${baixo.length} itens abaixo do mínimo</div></div>
  </div>
  <div class="grid g21" style="margin-top:16px">
    <div class="card box"><h3>Retiradas de hoje <a class="r" href="#encomendas">ver todas →</a></h3><div class="list">${ret.length?ret.map(e=>`<div class="li clk" data-enc="${e.id}"><span class="h">${e.hora}</span><div class="t">${esc(e.itens.map(i=>i.nome).join(' + '))}<small>#${e.num} · ${esc(e.cliente)} · ${lojaNome(e.loja)}</small></div><span class="tag ${ST[e.status].cls}">${ST[e.status].n}</span></div>`).join(''):'<p class="muted">Nenhuma retirada hoje.</p>'}</div></div>
    <div class="card box" id="atencao"><h3>Precisa da sua atenção</h3><div class="list">
      ${orc.length?`<a class="li" href="#encomendas" style="color:inherit;text-decoration:none"><span class="tag info">${orc.length}</span><div class="t">Orçamentos esperando valor<small>${esc(orc[0].itens[0].nome)}</small></div></a>`:''}
      ${apr.length?`<a class="li" href="#encomendas" style="color:inherit;text-decoration:none"><span class="tag warn">${apr.length}</span><div class="t">Personalizados para aprovar<small>confirme o valor final</small></div></a>`:''}
      ${sin.length?`<a class="li" href="#encomendas" style="color:inherit;text-decoration:none"><span class="tag warn">${sin.length}</span><div class="t">Aguardando Pix do sinal<small>${brl0(sin.reduce((s,e)=>s+e.total,0))} a receber</small></div></a>`:''}
      ${baixo.slice(0,3).map(b=>`<a class="li" href="#estoque" style="color:inherit;text-decoration:none"><span class="tag ${b.qtd<b.min/2?'bad':'warn'}">${ic('alerta')}</span><div class="t">${esc(b.nome)}<small>${b.qtd.toLocaleString('pt-BR')} ${b.un} · mínimo ${b.min} ${b.un}</small></div></a>`).join('')}
      ${atr.map(t=>`<a class="li" href="#estoque" style="color:inherit;text-decoration:none"><span class="tag bad">${ic('alerta')}</span><div class="t">Estrutura de torre ${t.id} atrasada<small>${esc(t.cliente)} · devolução era ${fmtD(t.devolucao)}</small></div></a>`).join('')}
    </div></div>
  </div>
  <div class="sec-title">Setores</div>
  <div class="mods">${SETORES.map(s=>`<a class="mod" href="#${s[0]}"><div class="ic-area">${ic(s[2])}${modStat(s[0],d,F)}</div><div class="nm">${s[1]}<small>${modSub(s[0],d,F)}</small></div></a>`).join('')}</div>`;
  $$('[data-enc]',el).forEach(x=>x.onclick=()=>fichaEnc(x.dataset.enc));
};
function modStat(k,d,F){
  if(k==='encomendas'){ const n=d.encomendas.filter(e=>['orcamento','aprovacao','sinal'].includes(e.status)).length; return n?`<span class="tag rosa st">${n} novas</span>`:''; }
  if(k==='estoque'){ const n=d.estoque.filter(e=>e.qtd<e.min).length; return n?`<span class="tag bad st">${n} alertas</span>`:''; }
  if(k==='site'&&d.config.natal) return `<span class="tag salvia st">Natal ativo</span>`;
  return '';
}
function modSub(k,d,F){
  const h=hoje();
  return {site:d.encomendas.filter(e=>e.canal==='site'&&e.criado>=iso(addDays(today(),-7))).length+' pedidos na semana',
    encomendas:d.encomendas.filter(e=>e.retirada>=h&&e.status!=='orcamento').length+' na agenda',
    producao:d.encomendas.filter(e=>e.status==='producao').length+' em produção',
    estoque:d.estoque.length+' itens',
    financeiro:kbrl(F.tot)+' no mês',
    clientes:d.clientes.length+' clientes',
    balcao:brl0(F.bal)+' hoje',
    cardapio:N.sabores.length+' sabores'}[k]||'';
}

/* ---------- ENCOMENDAS ---------- */
let EF={q:'',per:'todas'};
const COLS=[['orcamento','Orçamentos'],['aguardando','Aguardando'],['pago','Pago'],['producao','Em produção'],['pronto','Pronto'],['retirado','Retirado']];
VIEWS.encomendas=function(el,arg){
  const d=db(), h=hoje(), lim7=iso(addDays(today(),7)), ont=iso(addDays(today(),-2));
  let L=byLoja(d.encomendas).filter(e=>e.status!=='retirado'||e.retirada>=ont);
  if(EF.per==='hoje') L=L.filter(e=>e.retirada===h); if(EF.per==='7') L=L.filter(e=>e.retirada>=h&&e.retirada<=lim7);
  if(EF.q){ const q=EF.q.toLowerCase(); L=L.filter(e=>(e.cliente+' '+e.num+' '+e.itens.map(i=>i.nome).join(' ')).toLowerCase().includes(q)); }
  const col=e=>['aprovacao','sinal'].includes(e.status)?'aguardando':e.status;
  const pago=L.filter(e=>e.pagamento).reduce((s,e)=>s+e.total,0), areceber=L.filter(e=>['sinal','aprovacao'].includes(e.status)).reduce((s,e)=>s+e.total,0);
  el.innerHTML=`<div class="filters"><input id="eq" placeholder="Buscar cliente, nº ou produto" value="${esc(EF.q)}">
    ${[['todas','Todas'],['hoje','Retirada hoje'],['7','Próximos 7 dias']].map(p=>`<button class="chip ${EF.per===p[0]?'on':''}" data-per="${p[0]}">${p[1]}</button>`).join('')}
    <span class="sp" style="margin-left:auto;display:flex;gap:8px"><button class="btn btn-p btn-sm" id="nova">${ic('whats')} Nova encomenda do WhatsApp</button></span></div>
  <p class="small muted" style="margin:-4px 0 12px">${L.length} encomendas · pagas ${brl0(pago)} · aguardando pagamento ${brl0(areceber)} · modo de pagamento: <b>${d.config.pagamento==='auto'?'Pix automático':'comprovante no WhatsApp'}</b></p>
  <div class="kanban" style="grid-template-columns:repeat(${EF.per==='hoje'?6:5},minmax(172px,1fr))">${COLS.filter(c=>c[0]!=='retirado'||EF.per==='hoje').map(([k,n])=>{ const it=L.filter(e=>col(e)===k).sort((a,b)=>(a.retirada+a.hora).localeCompare(b.retirada+b.hora)); return `<div class="kcol"><h4>${n}<span>${it.length}</span></h4>${it.slice(0,40).map(card).join('')}${it.length>40?`<p class="tiny muted">+${it.length-40}</p>`:''}</div>`; }).join('')}</div>`;
  $('#eq').oninput=e=>{ EF.q=e.target.value; const p=e.target.selectionStart; VIEWS.encomendas(el); const i=$('#eq'); i.focus(); i.setSelectionRange(p,p); };
  $$('[data-per]',el).forEach(b=>b.onclick=()=>{ EF.per=b.dataset.per; VIEWS.encomendas(el); });
  $$('.kc',el).forEach(c=>c.onclick=()=>fichaEnc(c.dataset.id));
  $('#nova').onclick=novaWhats;
  if(arg) setTimeout(()=>fichaEnc(arg),30);
};
function card(e){
  return `<div class="kc ${e.novo?'new':''}" data-id="${e.id}"><div class="tp"><span>#${e.num} · ${esc(e.cliente.split(' ')[0])}</span><span>${e.total?brl0(e.total):'—'}</span></div>
  <div class="ds">${esc(e.itens.map(i=>i.nome).join(' + '))}</div><div class="ft"><span>${ic('cal','')} ${fmtDL(e.retirada)} ${e.hora}</span><span class="tag ${e.status==='sinal'||e.status==='aprovacao'?'warn':''}" style="font-size:11px">${e.status==='sinal'?'sinal':e.status==='aprovacao'?'aprovar':lojaNome(e.loja)}</span></div></div>`.replace(/<svg class="ic "/g,'<svg class="ic" style="width:12px;height:12px;vertical-align:-2px"');
}
function fichaEnc(id){
  const d=db(), e=d.encomendas.find(x=>x.id===id); if(!e) return;
  const c=d.clientes.find(x=>x.id===e.clienteId)||{};
  const chave='Chave Pix (CNPJ) da Nube';
  const cob=`Olá, ${e.cliente.split(' ')[0]}! Aqui é da Nube 🌸 Recebemos seu pedido #${e.num} (${e.itens.map(i=>i.nome).join(' + ')}) para ${fmtDL(e.retirada)} às ${e.hora} na loja ${lojaNome(e.loja)}.\nPara garantir sua data, faça o Pix de ${brl(e.total)} na ${chave} e nos envie o comprovante por aqui. Obrigada!`;
  const pronto=`Oi, ${e.cliente.split(' ')[0]}! Seu pedido #${e.num} da Nube está pronto para retirada na loja ${lojaNome(e.loja)} 💚`;
  let acts='';
  if(e.status==='orcamento') acts=`<label class="f"><span>Valor do orçamento</span><input id="val" type="number" step="0.01" placeholder="0,00"></label><button class="btn btn-p btn-block" id="a1">Enviar valor e pedir o sinal</button>`;
  if(e.status==='aprovacao') acts=`<label class="f"><span>Valor final (estimado ${brl(e.total)})</span><input id="val" type="number" step="0.01" value="${e.total}"></label><button class="btn btn-p btn-block" id="a1">Aprovar e pedir o sinal</button>`;
  if(e.status==='sinal') acts=`<a class="btn btn-o btn-block" target="_blank" rel="noopener" href="${wa(cob)}" style="margin-bottom:10px">${ic('whats')} Enviar cobrança do sinal no WhatsApp</a>
    <div class="card" style="padding:14px;box-shadow:none;background:var(--creme)"><b class="small">Confirmar pagamento (comprovante recebido)</b><label class="f" style="margin:8px 0"><span class="tiny muted">Anexe o comprovante</span><input type="file" id="comp" accept="image/*,application/pdf"></label><button class="btn btn-p btn-block" id="a1">${ic('check')} Confirmar pagamento</button></div>`;
  if(e.status==='pago') acts=`<button class="btn btn-p btn-block" id="a1">${ic('producao')} Iniciar produção</button><p class="tiny muted" style="margin-top:6px">Ao iniciar, o estoque dá baixa automática pela ficha técnica.</p>`;
  if(e.status==='producao') acts=`<button class="btn btn-p btn-block" id="a1">${ic('check')} Marcar como pronto</button>`;
  if(e.status==='pronto') acts=`<a class="btn btn-o btn-block" target="_blank" rel="noopener" href="${wa(pronto)}" style="margin-bottom:10px">${ic('whats')} Avisar cliente que está pronto</a><button class="btn btn-p btn-block" id="a1">Registrar retirada</button>`;
  const m=openModal(`<span class="tag ${ST[e.status].cls}">${ST[e.status].n}</span><h2 style="margin:10px 0 2px">Pedido #${e.num}</h2><p class="muted small">Feito em ${fmtD(e.criado)} pelo ${e.canal==='site'?'site':'WhatsApp'}${e.ocasiao?' · '+esc(e.ocasiao):''}</p>
    <div class="card" style="padding:14px;box-shadow:none;margin:12px 0"><b>${esc(e.cliente)}</b><div class="small muted">${esc(e.whats)}${c.pedidos?` · ${c.pedidos} pedidos · ${brl0(c.gasto)} em compras`:' · cliente novo'}</div>
    <div class="small" style="margin-top:6px">${ic('cal','')} Retirada <b>${fmtDL(e.retirada)} às ${e.hora}</b> · ${lojaNome(e.loja)}</div></div>
    <h3 style="font-size:16px">Itens</h3>${e.itens.map(i=>`<div class="li" style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--linha);font-size:14px"><div>${esc(i.nome)}<div class="small muted">${esc(i.det||'')}</div>${i.comp?`<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${i.comp.map(x=>`<span class="tag" style="font-weight:400"><i class="dot" style="background:${(N.cores.find(k=>k.n===x.c)||{}).h||'#eee'}"></i>${x.q}× ${esc(x.s)}</span>`).join('')}</div>`:''}</div><b style="white-space:nowrap">${i.preco==='orcamento'?'orçamento':(i.preco==='apartir'?'≈ ':'')+brl(i.valor)}</b></div>`).join('')}
    <div style="display:flex;justify-content:space-between;font-family:var(--serif);font-size:20px;margin:12px 0">Total<span>${e.total?brl(e.total):'a definir'}</span></div>
    ${e.pagamento?`<p class="small"><span class="tag ok">${ic('check')} ${esc(e.pagamento.metodo)} em ${fmtD(e.pagamento.em)}</span> ${e.pagamento.auto?'<span class="tag salvia">confirmado pelo banco</span>':e.pagamento.comprovante?`<span class="tag">${ic('clip')} ${esc(e.pagamento.comprovante)}</span>`:''}</p>`:''}
    ${e.obs?`<p class="small"><b>Obs.:</b> ${esc(e.obs)}</p>`:''}
    <div style="margin:16px 0">${acts}</div>
    ${e.hist&&e.hist.length?`<h3 style="font-size:15px">Histórico</h3><div class="hist">${e.hist.map(x=>`<div>${esc(x.t)}<small>${esc(x.em)}</small></div>`).join('')}</div>`:''}`,{drawer:true});
  const a1=$('#a1',m); if(!a1) return;
  a1.onclick=()=>{
    const log=t=>{ e.hist=e.hist||[]; e.hist.push({em:new Date().toLocaleString('pt-BR'),t}); };
    if(e.status==='orcamento'||e.status==='aprovacao'){ const v=+$('#val',m).value; if(!v) return toast('Informe o valor.'); e.total=v; if(e.itens.length===1) e.itens[0].valor=v; log('Valor confirmado: '+brl(v)+' · aguardando sinal'); e.status='sinal'; }
    else if(e.status==='sinal'){ const f=$('#comp',m).files[0]; if(d.config.pagamento==='manual'&&!f) return toast('Anexe o comprovante para confirmar.'); e.status='pago'; e.pagamento={metodo:'Pix',em:hoje(),auto:false,comprovante:f?f.name:'(sem anexo)'}; log('Pagamento confirmado pela equipe'+(f?' · comprovante '+f.name:'')); }
    else if(e.status==='pago'){ const out=U.baixaEstoque(e); e.status='producao'; log('Produção iniciada · baixa no estoque: '+(out.join(', ')||'—')); toast('Produção iniciada. Estoque atualizado: '+(out.join(', ')||'—')); }
    else if(e.status==='producao'){ e.status='pronto'; log('Pedido pronto para retirada'); }
    else if(e.status==='pronto'){ e.status='retirado'; log('Retirado na loja'); const cl=d.clientes.find(x=>x.id===e.clienteId); if(cl){ cl.pedidos++; cl.gasto+=e.total; cl.ultimo=hoje(); } }
    e.novo=false; STORE.save(); badges(); const v=$('#view'); const r=(location.hash.replace('#','')||'inicio').split('/')[0]; VIEWS[r]&&VIEWS[r](v); fichaEnc(e.id);
  };
}
P.fichaEnc=fichaEnc;
function novaWhats(){
  const ops=[['caixa-6','Caixa presente 6 macarons','caixa',6],['caixa-12','Caixa presente 12 macarons','caixa',12],['torre-6','Torre 6 andares (90 macarons)','torre',90],['bolo-p','Bolo P','bolo',6],['lemb-t-2','Lembrancinhas 2 macarons (x30)','lembrancinhas',60],['mac','Macarons tradicionais (x50)','macarons',50]];
  const m=openModal(`<h2>Nova encomenda do WhatsApp</h2><p class="small muted">Lance em segundos o que foi combinado na conversa.</p>
  <div class="row"><label class="f"><span>Cliente</span><input id="n-nome" placeholder="Nome"></label><label class="f"><span>WhatsApp</span><input id="n-w" placeholder="(61) 9…"></label></div>
  <label class="f"><span>Produto</span><select id="n-p">${ops.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></label>
  <label class="f"><span>Detalhes (sabores, cores, escrita)</span><input id="n-d" placeholder="Ex.: pistache e brigadeiro, cores rosa e branco"></label>
  <div class="row"><label class="f"><span>Retirada</span><input type="date" id="n-dt" value="${iso(addDays(today(),3))}"></label><label class="f"><span>Hora</span><input type="time" id="n-h" value="15:00"></label><label class="f"><span>Loja</span><select id="n-l">${N.lojas.map(l=>`<option value="${l.id}">${l.nome}</option>`).join('')}</select></label></div>
  <label class="f"><span>Pagamento</span><select id="n-s"><option value="sinal">Aguardando Pix do sinal</option><option value="pago">Já pago (Pix recebido)</option></select></label>
  <button class="btn btn-p btn-block" id="n-ok">Lançar encomenda</button>`);
  $('#n-ok',m).onclick=()=>{
    const nome=$('#n-nome',m).value.trim(); if(!nome) return toast('Informe o cliente.');
    const o=ops.find(x=>x[0]===$('#n-p',m).value); const valor=o[0]==='mac'?50*N.macTradUnit(50):o[0]==='lemb-t-2'?30*N.price('lemb-t-2'):N.price(o[0]);
    const d=db(), num=STORE.nextNum(), st=$('#n-s',m).value;
    let cli=d.clientes.find(c=>c.nome.toLowerCase()===nome.toLowerCase()); if(!cli){ cli={id:'c'+Date.now(),nome,contato:'',empresa:false,whats:$('#n-w',m).value||'(61) 9…',bairro:'',ocasiao:'Presente',dataEsp:'',tipoData:'',pedidos:0,gasto:0,ultimo:hoje(),desde:hoje(),natal:false,origem:'WhatsApp',novo:true}; d.clientes.unshift(cli); }
    const it={tipo:o[2],nome:o[1],det:$('#n-d',m).value,macs:o[3],valor,qtd:1,preco:'fechado',comp:o[3]?[{s:'Sortidos',c:'Branco',q:o[3]}]:null}; if(o[2]==='bolo') it.bolo='p'; if(o[2]==='lembrancinhas') it.lemb=30;
    d.encomendas.push({id:'e'+num,num,criado:hoje(),clienteId:cli.id,cliente:cli.nome,whats:cli.whats,loja:$('#n-l',m).value,retirada:$('#n-dt',m).value,hora:$('#n-h',m).value,itens:[it],total:valor,status:st,canal:'whatsapp',ocasiao:'',pagamento:st==='pago'?{metodo:'Pix',em:hoje(),auto:false}:null,novo:true,hist:[{em:new Date().toLocaleString('pt-BR'),t:'Lançado a partir do WhatsApp'}]});
    STORE.save(); closeModal(); toast('Encomenda #'+num+' lançada.'); route();
  };
}

/* ---------- PRODUÇÃO ---------- */
let PD=null;
VIEWS.producao=function(el){
  const d=db(); if(!PD) PD=iso(addDays(today(),1));
  const dias=[]; for(let i=0;dias.length<7;i++){ const x=addDays(today(),i); if(x.getDay()!==0) dias.push(iso(x)); }
  const L=byLoja(d.encomendas).filter(e=>e.retirada===PD&&['pago','producao','pronto','sinal'].includes(e.status));
  const conf=L.filter(e=>e.status!=='sinal');
  const its=conf.flatMap(e=>e.itens.map(i=>Object.assign({enc:e},i)));
  const macs=its.reduce((s,i)=>s+(i.macs||0),0);
  const porCor={}, porSab={}; its.forEach(i=>{ (i.comp||[]).forEach(x=>{ porCor[x.c]=(porCor[x.c]||0)+x.q; porSab[x.s]=(porSab[x.s]||0)+x.q; }); });
  const outros=its.filter(i=>['bolo','torta','presentes'].includes(i.tipo));
  const prodDia=iso(addDays(parse(PD),-1));
  el.innerHTML=`<div class="filters">${dias.map(x=>`<button class="chip ${x===PD?'on':''}" data-pd="${x}">${x===hoje()?'Hoje':fmtDL(x)}</button>`).join('')}<button class="btn btn-g btn-sm" style="margin-left:auto" onclick="window.print()">Imprimir lista da cozinha</button></div>
  <div class="grid g4">
    <div class="card kpi"><div class="l">${ic('encomendas')}Encomendas confirmadas</div><div class="v">${conf.length}</div><div class="s">${L.length-conf.length} aguardando sinal (fora da produção)</div></div>
    <div class="card kpi"><div class="l">${ic('producao')}Macarons</div><div class="v">${macs.toLocaleString('pt-BR')}</div><div class="s">${(macs*2).toLocaleString('pt-BR')} conchas</div></div>
    <div class="card kpi"><div class="l">${ic('cal')}Produzir as conchas</div><div class="v" style="font-size:22px">${fmtDL(prodDia)}</div><div class="s">recheio + maturação de 24h antes da retirada</div></div>
    <div class="card kpi"><div class="l">${ic('bolo')}Bolos e tortas</div><div class="v">${outros.length}</div><div class="s">montagem no dia da retirada</div></div>
  </div>
  <div class="card box" style="margin-top:16px"><h3>Capacidade da semana <span class="r muted">limite de exemplo: ${N.capacidadeDia.toLocaleString('pt-BR')} macarons/dia</span></h3>
    <div class="cap">${dias.map(x=>{ const u=U.macsDoDia(x), r=u/N.capacidadeDia; return `<div class="d" data-tip="<b>${fmtDL(x)}</b><br>${u} de ${N.capacidadeDia} macarons (${Math.round(r*100)}%)"><b>${x===hoje()?'Hoje':fmtDL(x)}</b><div class="meter"><div style="height:${Math.min(100,r*100)}%;background:${r>.9?'var(--bad)':r>.7?'var(--warn)':'var(--salvia-d)'}"></div></div>${u}<br><span class="tiny muted">${Math.round(r*100)}%</span></div>`; }).join('')}</div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Conchas por cor</h3><p class="sub">Para retirada em ${fmtDL(PD)} · ×2 conchas por macaron</p><div class="prod-cor">${Object.entries(porCor).sort((a,b)=>b[1]-a[1]).map(([c,q])=>`<div class="pc"><i style="background:${(N.cores.find(k=>k.n===c)||{}).h||'#eee'}"></i><div><b>${(q*2).toLocaleString('pt-BR')}</b><span class="small muted">${esc(c)}</span></div></div>`).join('')||'<p class="muted">Sem macarons para este dia.</p>'}</div></div>
    <div class="card box"><h3>Recheios por sabor</h3><p class="sub">≈ 9 g de recheio por macaron tradicional</p><div class="tbl-wrap"><table><thead><tr><th>Sabor</th><th class="num">Macarons</th><th class="num">Recheio</th></tr></thead><tbody>${Object.entries(porSab).sort((a,b)=>b[1]-a[1]).map(([s,q])=>`<tr><td>${esc(s)}</td><td class="num">${q}</td><td class="num">${(q*9/1000).toLocaleString('pt-BR',{maximumFractionDigits:2})} kg</td></tr>`).join('')||'<tr><td colspan="3" class="muted">—</td></tr>'}</tbody></table></div></div>
  </div>
  <div class="card box" style="margin-top:16px"><h3>Pedidos do dia (ordem de retirada)</h3><div class="list">${conf.sort((a,b)=>a.hora.localeCompare(b.hora)).map(e=>`<div class="li clk" data-enc="${e.id}"><span class="h">${e.hora}</span><div class="t">${esc(e.itens.map(i=>i.nome).join(' + '))}<small>#${e.num} · ${esc(e.cliente)} · ${lojaNome(e.loja)} · ${esc(e.itens.map(i=>i.det).filter(Boolean).join(' | '))}</small></div><span class="tag ${ST[e.status].cls}">${ST[e.status].n}</span></div>`).join('')||'<p class="muted">Nenhum pedido confirmado para este dia.</p>'}</div></div>`;
  $$('[data-pd]',el).forEach(b=>b.onclick=()=>{ PD=b.dataset.pd; VIEWS.producao(el); });
  $$('[data-enc]',el).forEach(x=>x.onclick=()=>fichaEnc(x.dataset.enc));
};

/* ---------- entrada ---------- */
function login(){
  document.body.innerHTML=`<div class="login"><div class="card"><img src="../assets/img/logo.png" alt="Nube"><h2>Painel Nube</h2><p class="muted small">Gestão integrada · protótipo de demonstração</p>
  <label class="f" style="text-align:left"><span>Usuário</span><input value="joana@nubecafe.com.br" readonly></label><label class="f" style="text-align:left"><span>Senha</span><input type="password" value="demonstracao" readonly></label>
  <button class="btn btn-p btn-block" id="ent">Entrar</button><p class="tiny muted" style="margin-top:12px">Dados de exemplo para apresentação. Nenhuma informação real da empresa.</p></div></div>`;
  $('#ent').onclick=()=>{ sessionStorage.setItem('nube-login','1'); start(); };
}
function start(){ shell(); window.onhashchange=route; route(); }
document.addEventListener('DOMContentLoaded',()=>{ document.body.classList.add('painel'); sessionStorage.getItem('nube-login')?start():login(); });
})();
