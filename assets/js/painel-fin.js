/* Painel Nube · Financeiro (vendas, lucro por produto, preço certo, caixa, DRE e integração com o sistema financeiro atual) */
(function(){
const {$,$$,ic,brl,brl0,kbrl,pct,esc,STORE,iso,today,addDays,parse,fmtD,fmtDL,lojaNome,toast,colChart,hbars,stack,lineChart,dataTable,MESES,MESES_L}=U, N=NUBE;
const db=()=>STORE.get(), hoje=()=>iso(today());
const IMP=.065;
const CANAIS=[{id:'site',n:'Site (Pix automático)',t:.0099,cmv:.31},{id:'whats',n:'WhatsApp (Pix direto)',t:0,cmv:.31},{id:'balcao',n:'Balcão (Pix e cartão)',t:.018,cmv:.28},{id:'ifood',n:'iFood (comissão + pagamento)',t:.262,cmv:.34}];
const Q=t=>`<span class="qi" data-tip="${esc(t)}" tabindex="0" aria-label="${esc(t)}">${ic('info')}</span>`;
const nota='<p class="demo-note" style="margin:0 0 16px">Exemplo ilustrativo: números simulados com base em referências do setor, para demonstrar como o painel funciona.</p>';
let FT='geral', CALC={prod:'cx6',canal:'site',marg:20};

/* ---------- custos de produção (ficha técnica + preços do estoque) ---------- */
function custos(){
  const est=Object.fromEntries(db().estoque.map(e=>[e.id,e]));
  let m=0; for(const [k,g] of Object.entries(N.ficha.macaron)) m+= k==='corante'?0.02:g/1000*est[k].custo;
  let kg=0; for(const [k,g] of Object.entries(N.ficha.bolo_kg)) kg+= k==='ovos'?g/30*est[k].custo:g/1000*est[k].custo;
  return {m,kg};
}
function cafeP(id){ const x=N.cafe.find(c=>c.id===id); const o=(db().overrides||{})['cafe-'+id]; return o!=null?o:x.p; }
function PRODS(){
  const {m,kg}=custos(), p=N.price, MO=.44;
  return [
    {id:'mac',n:'Macaron tradicional (unidade)',p:p('mac-trad-1'),ins:m,emb:.15,mo:MO},
    {id:'cx6',n:'Caixa presente 6 macarons',p:p('caixa-6'),ins:6*m,emb:3.7,mo:6*MO+.5},
    {id:'cx12',n:'Caixa presente 12 macarons',p:p('caixa-12'),ins:12*m,emb:5.1,mo:12*MO+.5},
    {id:'lemb2',n:'Lembrancinha com 2 macarons',p:p('lemb-t-2'),ins:2*m,emb:1.27,mo:2*MO+.6},
    {id:'pers',n:'Macaron personalizado escrito',p:p('pers-escrita'),ins:m+.25,emb:.15,mo:MO+1.2},
    {id:'torre6',n:'Torre 6 andares (90 macarons)',p:p('torre-6'),ins:90*m,emb:21,mo:90*MO+15},
    {id:'torta25',n:'Torta de macarons 25',p:p('torta-mac-25'),ins:25*m+8,emb:6.5,mo:25*MO+8},
    {id:'bolop',n:'Bolo P (1,6 kg)',p:p('bolo-p'),ins:1.6*kg,emb:6.5,mo:38},
    {id:'bento',n:'Bentô cake',p:p('bolo-bento'),ins:.4*kg,emb:4,mo:12},
    {id:'tnum',n:'Torta Número tradicional',p:p('tnum-trad'),ins:1.1*kg+4*m,emb:6.5,mo:30},
    {id:'combo',n:'Combo Doce',p:p('combo-doce'),ins:.35*kg+3*m+2.8,emb:7.9,mo:8},
    {id:'capp',n:'Cappuccino italiano',p:cafeP('capp'),ins:1.87,emb:.3,mo:1.2},
    {id:'esp',n:'Espresso',p:cafeP('esp'),ins:1.06,emb:.05,mo:.8},
    {id:'fatia',n:'Fatia Red Velvet (preço de exemplo)',p:cafeP('fatia'),ins:.15*kg,emb:.5,mo:1.5}
  ].map(x=>Object.assign(x,{custo:x.ins+x.emb+x.mo}));
}
const contrib=(x,t)=>x.p*(1-IMP-t)-x.custo;
const status=r=>r>=.55?['ok','Ótima']:r>=.40?['salvia','Boa']:['warn','Atenção'];

/* ---------- números do mês ---------- */
function M(){
  const d=db(), F=P.fin(), t=today(), fator=P.LF==='todas'?1:P.LF==='cls216'?.6:.4;
  const ini=iso(new Date(t.getFullYear(),t.getMonth(),1));
  const encMes=P.byLoja(d.encomendas).filter(e=>e.pagamento&&e.pagamento.em>=ini&&e.total>0);
  const vSite=encMes.filter(e=>e.canal==='site').reduce((s,e)=>s+e.total,0), vWa=encMes.filter(e=>e.canal==='whatsapp').reduce((s,e)=>s+e.total,0);
  const shSite=vSite/((vSite+vWa)||1);
  const canal={site:F.E*shSite,whats:F.E*(1-shSite),balcao:F.B,ifood:F.I};
  const meses=d.fin.meses.map(m=>({m:m.m,ano:m.ano,atual:m.atual,v:m.atual?Math.round(F.proj):Math.round(m.v*fator)}));
  const ant=meses[10].v, diasAnt=new Date(t.getFullYear(),t.getMonth(),0).getDate(), antP=ant*F.dia/diasAnt;
  const media=meses.slice(0,11).reduce((s,m)=>s+m.v,0)/11;
  const folhaProd=9000*fator, rateio=(F.fixosTot-folhaProd)/media;
  const fut=P.byLoja(d.encomendas).filter(e=>e.retirada>hoje()&&e.retirada<=iso(addDays(t,14))&&e.status!=='orcamento');
  const garantido=fut.filter(e=>['pago','producao','pronto'].includes(e.status)).reduce((s,e)=>s+e.total,0);
  const aconf=fut.filter(e=>['sinal','aprovacao'].includes(e.status)).reduce((s,e)=>s+e.total,0);
  const tk=a=>a.length?a.reduce((s,e)=>s+e.total,0)/a.length:0;
  return {d,F,t,fator,encMes,canal,meses,ant,antP,media,rateio,fut,garantido,aconf,tkEnc:tk(encMes),
    tkSite:tk(encMes.filter(e=>e.canal==='site')),tkWa:tk(encMes.filter(e=>e.canal==='whatsapp')),mesN:MESES_L[t.getMonth()]};
}

/* ---------- casca do financeiro ---------- */
const TABS=[['geral','Visão geral'],['produtos','Lucro por produto'],['preco','Calculadora de preço'],['caixa','Caixa e recebimentos'],['dre','DRE'],['integra','Seu sistema financeiro']];
VIEWS.financeiro=function(el,arg){
  if(arg&&TABS.some(t=>t[0]===arg)) FT=arg;
  const X=M();
  el.innerHTML=nota+`<div class="ftabs" role="tablist">${TABS.map(t=>`<button class="chip ${FT===t[0]?'on':''}" role="tab" aria-selected="${FT===t[0]}" data-ft="${t[0]}">${t[1]}</button>`).join('')}</div><div id="fbody"></div>`;
  $$('[data-ft]',el).forEach(b=>b.onclick=()=>{ FT=b.dataset.ft; VIEWS.financeiro(el); });
  ({geral,produtos,preco,caixa,dre,integra})[FT]($('#fbody',el),X,el);
};

/* ---------- VISÃO GERAL ---------- */
function geral(el,X){
  const {F,mesN}=X, delta=F.tot/X.antP-1, marg=F.lucro/F.tot;
  let acc=0, diaPE=null; F.dias.forEach(r=>{ acc+=r.tot; if(diaPE===null&&acc>=F.pe) diaPE=r.d; });
  const taxas=(F.simples+F.taxasIfood+F.taxasCartao)/F.tot, fixP=F.fixosProp/F.tot, cmvP=F.cmv/F.tot;
  const sau=[
    ['Custo dos ingredientes (CMV)',cmvP,cmvP<=.35?['ok','Saudável']:cmvP<=.40?['warn','No limite']:['bad','Alto'],`De cada R$ 100 vendidos, ${brl0(cmvP*100)} vão para ingredientes. Referência para doceria: até R$ 40.`,'CMV = custo da mercadoria vendida: ingredientes usados no que foi vendido. Embalagem fica numa linha separada.'],
    ['Impostos e taxas de venda',taxas,taxas<=.15?['ok','Saudável']:taxas<=.20?['warn','Atenção']:['bad','Alto'],`${brl0(taxas*100)} de cada R$ 100. O iFood sozinho responde por ${pct(F.taxasIfood/(F.simples+F.taxasIfood+F.taxasCartao))} disso.`,'Simples Nacional, comissão do iFood e taxas de cartão e Pix.'],
    ['Peso dos custos fixos',fixP,fixP<=.35?['ok','Saudável']:fixP<=.45?['warn','Atenção']:['bad','Alto'],`Aluguel, equipe, energia e contador consomem ${pct(fixP)} do faturamento. Em meses fracos esse peso sobe.`,'Custos que existem mesmo sem vender nada. Entram proporcionais aos dias corridos do mês.'],
    ['Margem de lucro líquido',marg,marg>=.20?['ok','Acima do setor']:marg>=.15?['ok','Dentro do setor']:marg>=.08?['warn','Abaixo do setor']:['bad','Baixa'],`Sobram ${brl0(marg*100)} de cada R$ 100 depois de pagar tudo. Referência do setor: R$ 15 a R$ 20.`,'Lucro líquido ÷ faturamento.']
  ];
  const sobra=CANAIS.map(c=>{ const v=100*(1-IMP-c.t)-c.cmv*100; return [c.n,v,`${pct(X.canal[c.id]/F.tot)} do faturamento · taxa ${pct(c.t)}`]; });
  el.innerHTML=`<div class="card box intro"><div><b>O financeiro aqui nasce das vendas.</b> Cada encomenda, venda do balcão e pedido do iFood entra sozinho, com o custo de produção calculado pela ficha técnica. O sistema financeiro que vocês já usam continua com as contas e o contador, e recebe estes números prontos.</div><button class="btn btn-o btn-sm" data-go="integra">Como conversa com o seu sistema</button></div>
  <div class="grid g4" style="margin-top:16px">
    <div class="card kpi"><div class="l">${ic('financeiro')}Faturamento de ${mesN} ${Q('Tudo que foi vendido no mês: encomendas, balcão e iFood. A comparação usa os mesmos dias do mês passado.')}</div><div class="v">${kbrl(F.tot)}</div><div class="s"><span class="${delta>=0?'up':'down'}">${delta>=0?'▲':'▼'} ${pct(Math.abs(delta))}</span> contra o mesmo período de ${MESES_L[(X.t.getMonth()+11)%12]}</div></div>
    <div class="card kpi"><div class="l">${ic('check')}Lucro até hoje ${Q('Faturamento menos ingredientes, embalagens, impostos, taxas e a parte dos custos fixos correspondente aos dias já passados do mês.')}</div><div class="v">${kbrl(F.lucro)}</div><div class="s">margem de ${pct(marg)} · fechando o mês: <b>${kbrl(F.mc*F.proj-F.fixosTot)}</b></div></div>
    <div class="card kpi"><div class="l">${ic('olho')}Margem de contribuição ${Q('O que sobra de cada venda depois dos custos que só existem porque vendeu (ingredientes, embalagem, impostos e taxas). É o dinheiro que paga os custos fixos e vira lucro.')}</div><div class="v">${pct(F.mc)}</div><div class="s">de cada R$ 100 sobram <b>${brl0(F.mc*100)}</b> para pagar os fixos</div></div>
    <div class="card kpi"><div class="l">${ic('cal')}Já vendido · próximos 14 dias ${Q('Encomendas com retirada nos próximos 14 dias. Pago = sinal ou total recebido. A confirmar = aguardando Pix ou aprovação.')}</div><div class="v">${kbrl(X.garantido)}</div><div class="s">pago · mais ${kbrl(X.aconf)} a confirmar</div></div>
  </div>
  <div class="sec-title">Saúde financeira do mês</div>
  <div class="grid g4">${sau.map(s=>`<div class="card box sau"><div class="l">${esc(s[0])} ${Q(s[4])}</div><div class="v">${pct(s[1])}</div><span class="tag ${s[2][0]}">${s[2][0]==='ok'?ic('check'):ic('alerta')} ${s[2][1]}</span><p class="small muted" style="margin:10px 0 0">${s[3]}</p></div>`).join('')}</div>
  <div class="card box" style="margin-top:16px"><h3>Ponto de equilíbrio ${Q('Quanto a Nube precisa vender no mês para pagar todos os custos fixos. Conta: custos fixos ÷ margem de contribuição.')}<span class="r muted small">${brl0(F.fixosTot)} de custos fixos ÷ ${pct(F.mc)} de margem</span></h3>
    ${(()=>{ const mx=Math.max(F.proj,F.pe)*1.08; return `<div class="pe"><div class="f" style="width:${Math.min(100,F.tot/mx*100)}%" data-tip="<b>Vendido até hoje</b><br>${brl0(F.tot)}"></div><div class="mk" style="left:${F.pe/mx*100}%" data-tip="<b>Ponto de equilíbrio</b><br>${brl0(F.pe)}"></div><div class="mk" style="left:${F.proj/mx*100}%;background:var(--muted);opacity:.6" data-tip="<b>Projeção do mês</b><br>${brl0(F.proj)}"></div></div>
    <div class="pe-leg small"><span><i style="background:var(--salvia-d)"></i>Vendido até hoje <b>${brl0(F.tot)}</b></span><span><i style="background:var(--tinta);width:2px"></i>Equilíbrio <b>${brl0(F.pe)}</b></span><span><i style="background:var(--muted);width:2px"></i>Projeção <b>${brl0(F.proj)}</b></span></div>
    <p class="small" style="margin:10px 0 0">${diaPE?`${ic('check')} No dia <b>${diaPE}</b> as vendas pagaram todos os custos do mês. Daí em diante, o que entra é lucro.`:`Para pagar os ${brl0(F.fixosTot)} de custos fixos do mês inteiro, a Nube precisa vender <b>${brl0(F.pe)}</b>. Já vendeu ${brl0(F.tot)}: faltam <b>${brl0(F.pe-F.tot)}</b>, o que deve acontecer por volta do dia <b>${Math.min(F.diasMes,Math.ceil(F.pe/(F.tot/F.dia)))}</b>. Tudo o que entrar depois disso é lucro.`} Em um mês comum (média de ${kbrl(X.media)}), a folga é de ${kbrl(X.media-F.pe)}.</p>`; })()}
  </div>
  <div class="grid g21" style="margin-top:16px">
    <div class="card box"><h3>Faturamento por dia <span class="r muted small">tracejado = meta diária de ${brl0(F.meta/F.diasMes)}</span></h3>
      ${colChart({labels:F.dias.map(r=>r.d),values:F.dias.map(r=>Math.round(r.tot)),meta:Math.round(F.meta/F.diasMes),metaLabel:false,hi:[F.dias.length-1],tipLabel:l=>l+' de '+mesN})}
      ${dataTable(['Dia','Encomendas','Balcão','iFood','Total'],F.dias.map(r=>[r.d+(r.hoje?' (hoje)':''),brl0(r.enc),brl0(r.bal),brl0(r.ifood),brl0(r.tot)]))}</div>
    <div class="card box"><h3>Quanto sobra de cada R$ 100 ${Q('Depois de ingredientes, embalagem, Simples Nacional e taxa do canal. Os custos fixos ainda saem daqui.')}</h3><p class="sub">Por canal de venda</p>
      ${hbars(sobra,{fmt:v=>'R$ '+v.toLocaleString('pt-BR',{maximumFractionDigits:0}),max:100})}
      <p class="tiny muted">Vender pelo site deixa quase o dobro do iFood no caixa.</p></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Últimos 12 meses <span class="r muted small">${mesN}: projeção</span></h3>
      ${colChart({labels:X.meses.map(m=>MESES[m.m]),values:X.meses.map(m=>m.v),meta:Math.round(F.pe),metaLabel:false,hi:[11],tipLabel:l=>l,h:200})}
      <p class="tiny muted">Tracejado = ponto de equilíbrio (${brl0(F.pe)}). Meses abaixo da linha fecham no prejuízo; os picos são Natal, Páscoa e Dia das Mães.</p>
      ${dataTable(['Mês','Faturamento'],X.meses.map(m=>[MESES_L[m.m]+'/'+m.ano+(m.atual?' (projeção)':''),brl0(m.v)]))}</div>
    <div class="card box" style="background:var(--salvia-bg);border-color:transparent"><h3>${ic('olho')} O que os números dizem</h3>
      <ul class="ins">${insights(X).map(i=>`<li>${i}</li>`).join('')}</ul></div>
  </div>`;
  $$('[data-go]',el).forEach(b=>b.onclick=()=>{ FT=b.dataset.go; VIEWS.financeiro($('#view')); });
}
function insights(X){
  const {F}=X, pr=PRODS(), best=[...pr].filter(x=>!['capp','esp','fatia'].includes(x.id)).sort((a,b)=>contrib(b,0)/b.p-contrib(a,0)/a.p)[0];
  const macIf=pr[0], ifPreco=(contrib(macIf,.0099)+macIf.custo)/(1-IMP-.262);
  const fracos=X.meses.filter(m=>!m.atual&&m.v<F.pe).map(m=>MESES_L[m.m]);
  const out=[];
  out.push(`A projeção de ${X.mesN} é <b>${kbrl(F.proj)}</b>, ${F.proj>=X.ant?'<b>'+pct(F.proj/X.ant-1)+' acima</b>':'<b>'+pct(1-F.proj/X.ant)+' abaixo</b>'} de ${MESES_L[(X.t.getMonth()+11)%12]}. ${X.t.getMonth()===11?'O caixa de dezembro precisa segurar janeiro e fevereiro, que costumam ser fracos.':''}`);
  if(fracos.length) out.push(`Em <b>${fracos.slice(0,3).join(', ')}</b> o faturamento ficou abaixo do ponto de equilíbrio. Vale planejar campanhas (volta às aulas, Páscoa antecipada) para esses meses.`);
  out.push(`O iFood traz <b>${pct(F.I/F.tot)}</b> das vendas, mas deixa só <b>R$ ${Math.round(100*(1-IMP-.262)-34)}</b> de cada R$ 100. Um macaron no iFood precisaria custar <b>${brl(ifPreco)}</b> para dar o mesmo lucro do site.`);
  out.push(`Pedidos pelo site têm ticket médio de <b>${brl0(X.tkSite)}</b>, contra ${brl0(X.tkWa)} no WhatsApp, e já chegam pagos.`);
  out.push(`O produto com a melhor margem é <b>${esc(best.n.toLowerCase())}</b>: ${pct(contrib(best,.0099)/best.p)} de cada venda fica para a Nube.`);
  return out;
}

/* ---------- LUCRO POR PRODUTO ---------- */
let PC='site';
function produtos(el,X){
  const c=CANAIS.find(x=>x.id===PC), pr=PRODS().map(x=>Object.assign(x,{lc:contrib(x,c.t)})).sort((a,b)=>b.lc/b.p-a.lc/a.p);
  // por categoria (receita do mês)
  const porTipo={}; X.encMes.forEach(e=>e.itens.forEach(i=>{ porTipo[i.tipo]=(porTipo[i.tipo]||0)+i.valor; }));
  const soma=Object.values(porTipo).reduce((a,b)=>a+b,0)||1, k=X.F.E/soma;
  const mt={caixa:'cx6',macarons:'mac',personalizados:'pers',lembrancinhas:'lemb2',torre:'torre6',bolo:'bolop',torta:'tnum',presentes:'combo',orcamento:'cx12'};
  const nomes={caixa:'Caixas presente',macarons:'Macarons a granel',personalizados:'Personalizados',lembrancinhas:'Lembrancinhas',torre:'Torres',bolo:'Bolos',torta:'Tortas',presentes:'Para presentear',orcamento:'Sob orçamento'};
  const all=PRODS(); const mg=id=>{ const x=all.find(p=>p.id===id); return contrib(x,.005)/x.p; };
  const cats=Object.entries(porTipo).map(([t,v])=>[nomes[t]||t,v*k,mg(mt[t]||'cx6')]);
  const cafe=all.find(p=>p.id==='capp'); cats.push(['Café e vitrine (balcão)',X.F.B,contrib(cafe,.018)/cafe.p]);
  const fat=[...cats].sort((a,b)=>b[1]-a[1]), luc=[...cats].map(r=>[r[0],r[1]*r[2],r[2]]).sort((a,b)=>b[1]-a[1]);
  el.innerHTML=`<div class="card box"><h3>Quanto cada produto deixa no caixa ${Q('Custo de produção = ingredientes (pela ficha técnica e pelo preço pago no estoque) + embalagem + mão de obra e gás/energia por unidade. Depois saem o Simples Nacional (6,5%) e a taxa do canal.')}</h3>
    <div class="filters" style="margin-top:6px"><span class="small muted">Vendido pelo:</span>${CANAIS.map(x=>`<button class="chip ${PC===x.id?'on':''}" data-pc="${x.id}">${x.n.split(' (')[0]}</button>`).join('')}</div>
    <div class="tbl-wrap"><table class="pt"><thead><tr><th>Produto</th><th class="num">Preço</th><th class="num">Custo de produção</th><th class="num">Imposto e taxa</th><th class="num">Sobra por unidade</th><th>Margem</th></tr></thead><tbody>
    ${pr.map(x=>{ const r=x.lc/x.p, s=status(r); return `<tr><td><b style="font-weight:600">${esc(x.n)}</b></td><td class="num" data-l="Preço">${brl(x.p)}</td><td class="num" data-l="Custo de produção" data-tip="Ingredientes ${brl(x.ins)}<br>Embalagem ${brl(x.emb)}<br>Mão de obra e gás ${brl(x.mo)}" style="cursor:help">${brl(x.custo)}<div class="tiny muted">ingr. ${brl(x.ins)} · emb. ${brl(x.emb)} · m.o. ${brl(x.mo)}</div></td><td class="num" data-l="Imposto e taxa">${brl(x.p*(IMP+c.t))}</td><td class="num" data-l="Sobra por unidade"><b>${brl(x.lc)}</b></td><td style="white-space:nowrap"><div class="mbar"><div style="width:${Math.max(0,r)*100}%"></div></div><span class="tag ${s[0]}" style="margin-top:4px">${s[0]==='warn'?ic('alerta'):ic('check')} ${pct(r)} · ${s[1]}</span></td></tr>`; }).join('')}
    </tbody></table></div>
    <p class="tiny muted">Ótima: 55% ou mais · Boa: 40% a 55% · Atenção: abaixo de 40%. Os custos fixos (aluguel, equipe do balcão, contador) saem dessa sobra. Mude o preço de um insumo no Estoque e esta tabela se recalcula.</p></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>O que mais vende</h3><p class="sub">Faturamento de ${X.mesN} por tipo de produto</p>${hbars(fat.slice(0,7).map(r=>[r[0],r[1],'margem '+pct(r[2])]))}</div>
    <div class="card box"><h3>O que mais deixa dinheiro</h3><p class="sub">Faturamento × margem de cada tipo</p>${hbars(luc.slice(0,7).map(r=>[r[0],r[1],'margem '+pct(r[2])]))}</div>
  </div>`;
  $$('[data-pc]',el).forEach(b=>b.onclick=()=>{ PC=b.dataset.pc; produtos(el,X); });
}

/* ---------- CALCULADORA DE PREÇO ---------- */
function preco(el,X){
  const all=PRODS(), x=all.find(p=>p.id===CALC.prod)||all[0];
  const v=k=>CALC[k]!=null&&CALC.p===x.id?CALC[k]:x[k];
  if(CALC.p!==x.id){ Object.assign(CALC,{p:x.id,ins:+x.ins.toFixed(2),emb:+x.emb.toFixed(2),mo:+x.mo.toFixed(2),pa:x.p}); }
  const rat=X.rateio;
  const res=()=>{
    const c=CANAIS.find(k=>k.id===CALC.canal), custo=(+CALC.ins)+(+CALC.emb)+(+CALC.mo), div=1-IMP-c.t-rat-CALC.marg/100;
    const sug=div>0?custo/div:null, pa=+CALC.pa, luc=pa*(1-IMP-c.t-rat)-custo;
    const porCanal=CANAIS.map(k=>{ const d2=1-IMP-k.t-rat-CALC.marg/100; return [k.n,d2>0?custo/d2:0]; });
    return `<div class="calc-res"><div><span class="small muted">Preço sugerido para ${CALC.marg}% de lucro</span><div class="big">${sug?brl(sug):'inviável'}</div><span class="small">${sug?(pa>=sug?`${ic('check')} O preço atual (${brl(pa)}) está <b>acima</b> do sugerido.`:`${ic('alerta')} O preço atual (${brl(pa)}) está <b>abaixo</b>: faltam ${brl(sug-pa)} por unidade.`):'Com essas taxas não há preço que dê essa margem.'}</span></div>
      <div><span class="small muted">Com o preço atual, cada unidade deixa</span><div class="big" style="color:${luc>=0?'var(--ok)':'var(--bad)'}">${brl(luc)}</div><span class="small">${pct(luc/pa)} de lucro líquido, já pagando a parte dos custos fixos</span></div></div>
      <h4 class="small" style="margin:18px 0 8px">Preço sugerido em cada canal</h4>${hbars(porCanal,{fmt:brl})}
      <details class="data" style="margin-top:10px"><summary>Como a conta é feita</summary><p class="small" style="margin:8px 0">Preço = custo de produção ÷ (1 − imposto − taxa do canal − custos fixos − lucro desejado).<br>Custo de produção ${brl(custo)} ÷ (1 − 6,5% − ${pct(CANAIS.find(k=>k.id===CALC.canal).t)} − ${pct(rat)} − ${CALC.marg}%) = <b>${sug?brl(sug):'—'}</b>.<br>Custos fixos: ${pct(rat)} do faturamento médio (aluguel, equipe do balcão, energia, contador e marketing; a equipe da cozinha já está na mão de obra).</p></details>`;
  };
  el.innerHTML=`<div class="grid g12">
    <div class="card box"><h3>Calculadora de preço ${Q('A mesma conta de markup das planilhas de precificação de confeitaria, mas com os custos reais da Nube: ingredientes do estoque, taxas de cada canal e custos fixos do mês.')}</h3><p class="sub">Escolha um produto e ajuste os valores</p>
      <label class="f"><span>Produto</span><select id="cp">${all.map(p=>`<option value="${p.id}" ${p.id===x.id?'selected':''}>${esc(p.n)}</option>`).join('')}</select></label>
      <div class="row"><label class="f"><span>Ingredientes (R$)</span><input type="number" step="0.01" data-c="ins" value="${CALC.ins}"></label><label class="f"><span>Embalagem (R$)</span><input type="number" step="0.01" data-c="emb" value="${CALC.emb}"></label></div>
      <div class="row"><label class="f"><span>Mão de obra e gás (R$)</span><input type="number" step="0.01" data-c="mo" value="${CALC.mo}"></label><label class="f"><span>Preço atual (R$)</span><input type="number" step="0.5" data-c="pa" value="${CALC.pa}"></label></div>
      <label class="f"><span>Onde vai vender</span><select id="cc">${CANAIS.map(k=>`<option value="${k.id}" ${CALC.canal===k.id?'selected':''}>${k.n} · taxa ${pct(k.t)}</option>`).join('')}</select></label>
      <label class="f"><span>Lucro desejado: <b id="mv">${CALC.marg}%</b></span><input type="range" min="5" max="40" step="1" data-c="marg" value="${CALC.marg}"></label>
      <p class="tiny muted">Ingredientes vêm da ficha técnica com os preços do estoque de hoje.</p></div>
    <div class="card box" id="cres">${res()}</div></div>`;
  $('#cp',el).onchange=e=>{ CALC.prod=e.target.value; CALC.p=null; preco(el,X); };
  $('#cc',el).onchange=e=>{ CALC.canal=e.target.value; $('#cres',el).innerHTML=res(); };
  $$('[data-c]',el).forEach(i=>i.oninput=()=>{ CALC[i.dataset.c]=+i.value; if(i.dataset.c==='marg') $('#mv',el).textContent=i.value+'%'; $('#cres',el).innerHTML=res(); });
}

/* ---------- CAIXA E RECEBIMENTOS ---------- */
function fluxo(F,fator){
  const t=today(), out=[]; let saldo=18400*fator; const diaMed=F.proj/F.diasMes;
  const fm=F.fixosMes, fixos=[[5,'Folha de pagamento (1ª parcela)',fm['Folha de pagamento (com encargos)']*.4],[20,'Folha de pagamento (2ª parcela)',fm['Folha de pagamento (com encargos)']*.6],
    [10,'Aluguel e condomínio',fm['Aluguel e condomínio']],[15,'Energia, água e gás',fm['Energia, água e gás']],[10,'Contador e sistemas',fm['Contador e sistemas']],
    [1,'Marketing e Instagram',fm['Marketing e Instagram']],[25,'Manutenção e outros',fm['Manutenção e outros']],[20,'Simples Nacional (DAS)',F.proj*.065*.9]];
  for(let i=0;i<=30;i++){
    const dt=addDays(t,i), wd=dt.getDay(), mesmo=dt.getMonth()===t.getMonth();
    const sz=mesmo?1:.55, f=(wd===0?.35:wd===6?1.35:wd===1?.7:1);
    const inn=i===0?0:diaMed*sz*f*(1-.09);
    const contas=fixos.filter(x=>x[0]===dt.getDate()).map(x=>({n:x[1],v:x[2]}));
    if(wd===5) contas.push({n:'Fornecedores de insumos e embalagens',v:diaMed*sz*7*(.31+.04)});
    const o=contas.reduce((s,c)=>s+c.v,0); saldo+=inn-o; out.push({d:iso(dt),in:inn,out:o,saldo,contas});
  }
  return out;
}
function caixa(el,X){
  const {F,d,t}=X, fx=fluxo(F,X.fator), min=fx.reduce((a,b)=>b.saldo<a.saldo?b:a);
  const ent=fx.reduce((s,r)=>s+r.in,0), sai=fx.reduce((s,r)=>s+r.out,0);
  const dias=[]; for(let i=1;i<=14;i++){ const x=iso(addDays(t,i)); const L=X.fut.filter(e=>e.retirada===x); dias.push({x,p:L.filter(e=>['pago','producao','pronto'].includes(e.status)).reduce((s,e)=>s+e.total,0),a:L.filter(e=>['sinal','aprovacao'].includes(e.status)).reduce((s,e)=>s+e.total,0)}); }
  const rec=P.byLoja(d.encomendas).filter(e=>e.pagamento&&e.pagamento.em<=hoje()).sort((a,b)=>(b.pagamento.em+b.num).localeCompare(a.pagamento.em+a.num)).slice(0,10);
  const bal=P.byLoja(d.balcao), porM={}; bal.forEach(b=>porM[b.metodo]=(porM[b.metodo]||0)+b.total);
  const sinais=P.byLoja(d.encomendas).filter(e=>e.status==='sinal');
  el.innerHTML=`<div class="grid g4">
    <div class="card kpi"><div class="l">${ic('financeiro')}Saldo hoje ${Q('Saldo em conta informado no sistema financeiro (exemplo). Na versão real vem da integração.')}</div><div class="v">${brl0(fx[0].saldo)}</div><div class="s">contas da empresa</div></div>
    <div class="card kpi"><div class="l">${ic('mais')}Entradas previstas · 30 dias</div><div class="v">${kbrl(ent)}</div><div class="s">vendas no ritmo atual, já sem taxas</div></div>
    <div class="card kpi"><div class="l">${ic('menos')}Saídas previstas · 30 dias</div><div class="v">${kbrl(sai)}</div><div class="s">folha, aluguel, fornecedores e impostos</div></div>
    <div class="card kpi ${min.saldo<5000*X.fator?'alert':''}"><div class="l">${ic('alerta')}Menor saldo previsto</div><div class="v" style="${min.saldo<5000*X.fator?'font-size:26px':''}">${brl0(min.saldo)}</div><div class="s">em ${fmtDL(min.d)} · depois de ${esc(min.contas.map(c=>c.n.split(' (')[0].toLowerCase()).join(' e ')||'pagamentos')}</div></div>
  </div>
  <div class="grid g21" style="margin-top:16px">
    <div class="card box"><h3>Fluxo de caixa · próximos 30 dias ${Q('Saldo de hoje + vendas previstas − contas a pagar, dia a dia. Mostra com antecedência os dias de aperto.')}</h3>
      ${lineChart({labels:fx.map(r=>fmtD(r.d).slice(0,5)),values:fx.map(r=>Math.round(r.saldo))})}
      ${dataTable(['Dia','Entradas','Saídas','Saldo'],fx.map(r=>[fmtDL(r.d),brl0(r.in),brl0(r.out),brl0(r.saldo)]))}</div>
    <div class="card box"><h3>Contas a pagar</h3><p class="sub">Próximos 15 dias</p><div class="list">${fx.flatMap(r=>r.contas.map(c=>Object.assign({d:r.d},c))).filter(c=>c.d<=iso(addDays(t,15))).slice(0,8).map(c=>`<div class="li"><span class="h small">${fmtD(c.d).slice(0,5)}</span><div class="t small">${esc(c.n)}</div><b class="small">${brl0(c.v)}</b></div>`).join('')}</div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Receita já garantida na agenda ${Q('Só a Nube tem esse dado: encomendas com data marcada. É dinheiro que já entrou (sinal) ou vai entrar na retirada.')}</h3><p class="sub">Encomendas pagas por dia de retirada · próximos 14 dias</p>
      ${colChart({labels:dias.map(r=>fmtD(r.x).slice(0,5)),values:dias.map(r=>Math.round(r.p)),h:190,tipLabel:l=>'Retirada em '+l})}
      <p class="small">Pago: <b>${brl0(X.garantido)}</b> · aguardando Pix ou aprovação: <b>${brl0(X.aconf)}</b></p>
      ${dataTable(['Retirada','Pago','A confirmar'],dias.map(r=>[fmtDL(r.x),brl0(r.p),brl0(r.a)]))}</div>
    <div class="card box"><h3>A receber</h3><div class="list">
      <div class="li"><span class="tag warn">Pix</span><div class="t small">Sinais de encomendas pendentes<small>${sinais.length} pedidos · cobrança pelo WhatsApp em um clique</small></div><b class="small">${brl0(sinais.reduce((s,e)=>s+e.total,0))}</b></div>
      <div class="li"><span class="tag">iFood</span><div class="t small">Repasse semanal<small>quarta-feira · já sem comissão</small></div><b class="small">${brl0(F.I/F.dia*7*(1-.262))}</b></div>
      <div class="li"><span class="tag">Cartão</span><div class="t small">Vendas no cartão do balcão<small>débito D+1 · crédito D+30</small></div><b class="small">${brl0((porM['Cartão']||0)*(1-.024))}</b></div></div></div>
  </div>
  <div class="card box" style="margin-top:16px"><h3>Recebimentos e conferência ${Q('Cada Pix recebido é ligado ao seu pedido. O que o banco confirmou sozinho já vem conferido; o que veio por comprovante mostra quem conferiu e o arquivo.')}</h3><p class="sub">Últimos pagamentos de encomendas · balcão de hoje: Pix ${brl0(porM['Pix']||0)}, cartão ${brl0(porM['Cartão']||0)}, dinheiro ${brl0(porM['Dinheiro']||0)}</p>
    <div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Pedido</th><th>Cliente</th><th>Forma</th><th class="num">Valor</th><th>Conferência</th></tr></thead><tbody>
    ${rec.map(e=>{ const p=e.pagamento; const st=p.metodo!=='Pix'?['info','Cartão · cai em D+30']:p.auto?['ok','Conferido pelo banco']:['salvia','Conferido com comprovante']; return `<tr><td class="small">${fmtD(p.em).slice(0,5)}</td><td>#${e.num}</td><td class="small">${esc(e.cliente)}</td><td class="small">${esc(p.metodo)}</td><td class="num">${brl(e.total)}</td><td><span class="tag ${st[0]}">${st[0]==='info'?'':ic('check')+' '}${st[1]}</span></td></tr>`; }).join('')}
    </tbody></table></div></div>`;
}

/* ---------- DRE ---------- */
function dre(el,X){
  const F=X.F, k=F.proj/F.tot, A=X.ant, ra=v=>A*v/F.tot;
  const row=(n,a,b,c,cl='',tip='')=>`<tr class="${cl}"><td>${n}${tip?' '+Q(tip):''}</td><td class="num">${brl0(a)}</td><td class="num">${pct(a/F.tot)}</td><td class="num">${brl0(b)}</td><td class="num">${brl0(c)}</td></tr>`;
  const rl=F.tot-F.simples-F.taxasIfood-F.taxasCartao, mc=rl-F.cmv-F.emb;
  let h=`<div class="tbl-wrap"><table class="dre"><thead><tr><th></th><th class="num">${X.mesN} até hoje</th><th class="num">%</th><th class="num">Projeção do mês</th><th class="num">${MESES_L[(X.t.getMonth()+11)%12]} (fechado)</th></tr></thead><tbody>`;
  h+=row('Receita bruta',F.tot,F.proj,A,'tt','Tudo que foi vendido.')+row('· Encomendas (site e WhatsApp)',F.E,F.E*k,ra(F.E),'sub')+row('· Balcão do café',F.B,F.B*k,ra(F.B),'sub')+row('· iFood',F.I,F.I*k,ra(F.I),'sub');
  h+=row('(−) Simples Nacional',-F.simples,-F.simples*k,-ra(F.simples),'','Alíquota média de 6,5% sobre o faturamento (exemplo; o contador confirma a faixa).')+row('(−) Comissão do iFood',-F.taxasIfood,-F.taxasIfood*k,-ra(F.taxasIfood))+row('(−) Taxas de cartão e Pix',-F.taxasCartao,-F.taxasCartao*k,-ra(F.taxasCartao));
  h+=row('= Receita líquida',rl,rl*k,ra(rl),'tt','O que realmente fica depois de impostos e taxas.')+row('(−) Ingredientes (CMV)',-F.cmv,-F.cmv*k,-ra(F.cmv),'','Calculado pela ficha técnica de cada produto vendido.')+row('(−) Embalagens',-F.emb,-F.emb*k,-ra(F.emb));
  h+=row('= Margem de contribuição',mc,mc*k,ra(mc),'tt','O que sobra para pagar os custos fixos e gerar lucro.');
  for(const n in F.fixosMes) h+=row('(−) '+n,-F.fixosMes[n]*F.dia/F.diasMes,-F.fixosMes[n],-F.fixosMes[n],'sub');
  h+=row('= Lucro líquido',F.lucro,mc*k-F.fixosTot,ra(mc)-F.fixosTot,'res','Antes de retiradas dos sócios e parcelas de empréstimos.');
  el.innerHTML=`<div class="card box"><h3>DRE gerencial <span class="r muted small">Demonstrativo de resultado</span></h3><p class="sub">Monta sozinho a partir das vendas e da ficha técnica. Serve para decidir; a DRE oficial continua com o contador.</p>${h}</tbody></table></div>
    <p class="tiny muted">No mês corrente, os custos fixos entram proporcionais aos dias corridos. Percentuais sobre a receita bruta.</p></div>
  <div class="grid g4" style="margin-top:16px">
    ${[['Receita líquida','Faturamento menos impostos e taxas de venda. É o dinheiro que de fato é da Nube.'],['CMV','Custo dos ingredientes do que foi vendido. Na Nube vem da ficha técnica × preço pago no estoque.'],['Margem de contribuição','O que cada venda deixa para pagar aluguel, equipe e o resto. Quanto maior, mais rápido se chega ao lucro.'],['Lucro líquido','O resultado do mês. Referência do setor: 15% a 20% do faturamento.']].map(x=>`<div class="card box" style="padding:16px"><b class="small">${x[0]}</b><p class="small muted" style="margin:6px 0 0">${x[1]}</p></div>`).join('')}
  </div>`;
}

/* ---------- INTEGRAÇÃO ---------- */
function integra(el,X){
  const {F,d}=X;
  el.innerHTML=`<div class="card box"><h3>Conversa com o sistema financeiro que vocês já usam</h3><p class="sub">O painel não substitui o financeiro atual: ele alimenta o financeiro com as vendas, já separadas e com custo.</p>
    <div class="passos3">
      <div><span class="n">1</span><b>As vendas entram sozinhas</b><p class="small muted">Encomendas do site e do WhatsApp, balcão e iFood, cada uma com data, canal, forma de pagamento e loja.</p></div>
      <div><span class="n">2</span><b>O painel calcula custo e lucro</b><p class="small muted">Ficha técnica, estoque, taxas de cada canal e imposto. É o que um sistema financeiro comum não sabe sobre a confeitaria.</p></div>
      <div><span class="n">3</span><b>O financeiro recebe pronto</b><p class="small muted">Lançamento diário consolidado no sistema atual (por integração ou planilha) e relatório mensal para o contador.</p></div>
    </div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Exportar agora</h3><p class="sub">Arquivos em planilha (CSV), que abrem no Excel e importam na maioria dos sistemas financeiros</p>
      <div style="display:flex;flex-direction:column;gap:10px">
        <button class="btn btn-o" id="x1">${ic('financeiro')} Vendas do mês por dia e canal</button>
        <button class="btn btn-o" id="x2">${ic('encomendas')} Encomendas pagas no mês (com forma de pagamento)</button>
        <button class="btn btn-o" id="x3">${ic('cardapio')} DRE gerencial do mês</button>
      </div></div>
    <div class="card box"><h3>Na versão em produção</h3><ul class="ins">
      <li>Envio automático do fechamento do dia para o sistema financeiro, sem digitação dupla.</li>
      <li>Integração por API com os sistemas mais usados (Conta Azul, Omie, Bling, Nibo, Granatum), conforme o que a Nube usa.</li>
      <li>Conciliação do Pix: cada pagamento recebido é ligado ao pedido certo.</li>
      <li>Fechamento mensal para o contador com vendas por canal e por loja.</li>
    </ul></div>
  </div>`;
  const dl=(nome,rows)=>{ const csv='﻿'+rows.map(r=>r.map(c=>{ const s=String(c); return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }).join(';')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download=nome; document.body.appendChild(a); a.click(); a.remove(); toast('Arquivo '+nome+' baixado.'); };
  const n2=v=>v.toFixed(2).replace('.',',');
  const mes=X.t.getMonth()+1, ano=X.t.getFullYear();
  $('#x1',el).onclick=()=>{ const r=[['Data','Canal','Valor bruto','Taxa do canal','Imposto estimado','Valor líquido']]; F.dias.forEach(x=>{ const dt=`${String(x.d).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${ano}`;
      [['Encomendas',x.enc,.006],['Balcão',x.bal,.018],['iFood',x.ifood,.262]].forEach(([c,v,t])=>r.push([dt,c,n2(v),n2(v*t),n2(v*IMP),n2(v*(1-t-IMP))])); }); dl(`nube-vendas-${ano}-${String(mes).padStart(2,'0')}.csv`,r); };
  $('#x2',el).onclick=()=>{ const r=[['Data do pagamento','Pedido','Cliente','Canal','Loja','Forma','Valor','Conferência']]; X.encMes.forEach(e=>r.push([fmtD(e.pagamento.em),e.num,e.cliente,e.canal,lojaNome(e.loja),e.pagamento.metodo,n2(e.total),e.pagamento.auto?'banco':'comprovante'])); dl(`nube-encomendas-${ano}-${String(mes).padStart(2,'0')}.csv`,r); };
  $('#x3',el).onclick=()=>{ const rl=F.tot-F.simples-F.taxasIfood-F.taxasCartao, mc=rl-F.cmv-F.emb; const r=[['Linha','Valor até hoje']];
    [['Receita bruta',F.tot],['Simples Nacional',-F.simples],['Comissão iFood',-F.taxasIfood],['Taxas cartão e Pix',-F.taxasCartao],['Receita líquida',rl],['Ingredientes (CMV)',-F.cmv],['Embalagens',-F.emb],['Margem de contribuição',mc]].forEach(x=>r.push([x[0],n2(x[1])]));
    for(const n in F.fixosMes) r.push([n,n2(-F.fixosMes[n]*F.dia/F.diasMes)]); r.push(['Lucro líquido',n2(F.lucro)]); dl(`nube-dre-${ano}-${String(mes).padStart(2,'0')}.csv`,r); };
}
})();
