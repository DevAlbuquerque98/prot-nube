/* Painel Nube · financeiro, estoque, clientes, balcão, cardápio e site */
(function(){
const {$,$$,ic,brl,brl0,kbrl,pct,esc,STORE,ST,iso,today,addDays,parse,fmtD,fmtDL,lojaNome,openModal,closeModal,toast,wa,colChart,hbars,stack,lineChart,dataTable,MESES,MESES_L,DIAS,pad}=U, N=NUBE;
const db=()=>STORE.get(), hoje=()=>iso(today());
const CH=['var(--s1)','var(--s2)','var(--s3)'];
const MARG={caixa:.66,macarons:.70,personalizados:.74,lembrancinhas:.68,torre:.71,bolo:.57,torta:.60,presentes:.58,orcamento:.65};
const TIPO_N={caixa:'Caixas presente',macarons:'Macarons (a granel)',personalizados:'Personalizados',lembrancinhas:'Lembrancinhas',torre:'Torres',bolo:'Bolos',torta:'Tortas',presentes:'Para presentear',orcamento:'Sob orçamento'};
const nota='<p class="demo-note" style="margin:-6px 0 16px">Exemplo ilustrativo: números simulados com base em referências do setor, para demonstrar como o painel funciona.</p>';
const tipo2=s=>s; // marcador

/* =================== FINANCEIRO =================== */
VIEWS.financeiro=function(el){
  const d=db(), F=P.fin(), t=today(), mesN=MESES_L[t.getMonth()];
  const ini=iso(new Date(t.getFullYear(),t.getMonth(),1));
  const encMes=P.byLoja(d.encomendas).filter(e=>e.pagamento&&e.pagamento.em>=ini&&e.total>0);
  const tk=a=>a.length?a.reduce((s,e)=>s+e.total,0)/a.length:0;
  const tkSite=tk(encMes.filter(e=>e.canal==='site')), tkWa=tk(encMes.filter(e=>e.canal==='whatsapp'));
  const bal=P.byLoja(d.balcao), tkBal=bal.length?bal.reduce((s,b)=>s+b.total,0)/bal.length:0;
  const pctMeta=F.tot/F.meta, projPct=F.proj/F.meta;
  const margem=F.lucro/F.tot;
  // ponto de equilíbrio: dia em que o acumulado passou o PE proporcional
  let acc=0, diaPE=null; F.dias.forEach(r=>{ acc+=r.tot; if(diaPE===null&&acc>=F.pe) diaPE=r.d; });
  // por produto (receita das encomendas pagas no mês, escalada para a receita de encomendas da série)
  const porTipo={}; encMes.forEach(e=>e.itens.forEach(i=>{ porTipo[i.tipo]=(porTipo[i.tipo]||0)+i.valor; }));
  const somaT=Object.values(porTipo).reduce((a,b)=>a+b,0)||1, esc2=F.E/somaT;
  const prod=Object.entries(porTipo).map(([k,v])=>[TIPO_N[k]||k,v*esc2,v*esc2*(MARG[k]||.6),MARG[k]||.6]);
  prod.push(['Café e vitrine (balcão)',F.B,F.B*.78,.78]);
  const topFat=[...prod].sort((a,b)=>b[1]-a[1]), topLuc=[...prod].sort((a,b)=>b[2]-a[2]);
  // meses
  const meses=d.fin.meses.map(m=>m.atual?Object.assign({},m,{v:Math.round(F.proj)}):m);
  const fator=P.LF==='todas'?1:P.LF==='cls216'?.6:.4;
  const mv=meses.map(m=>Math.round(m.atual?m.v:m.v*fator));
  const ant=mv[10], cresc=F.proj/ant-1;
  // fluxo de caixa 30 dias
  const fx=fluxo(F,fator);
  const ifShare=F.I/F.tot, ifTaxa=F.taxasIfood/(F.taxasIfood+F.taxasCartao+F.simples);
  el.innerHTML=nota+`
  <div class="grid g4">
    <div class="card kpi"><div class="l">${ic('financeiro')}Faturamento de ${mesN}</div><div class="v">${kbrl(F.tot)}</div><div class="s">${pct(pctMeta)} da meta de ${kbrl(F.meta)} · projeção <b>${kbrl(F.proj)}</b></div></div>
    <div class="card kpi"><div class="l">${ic('check')}Lucro líquido (até hoje)</div><div class="v">${kbrl(F.lucro)}</div><div class="s">margem de ${pct(margem)} · setor: 15% a 20%</div></div>
    <div class="card kpi"><div class="l">${ic('estoque')}CMV (custo dos produtos)</div><div class="v">${pct(F.cmv/F.tot)}</div><div class="s"><span class="up">dentro do ideal</span> · referência para doceria: até 40%</div></div>
    <div class="card kpi"><div class="l">${ic('encomendas')}Ticket médio</div><div class="v">${brl0(tk(encMes))}</div><div class="s">encomendas · balcão ${brl0(tkBal)}</div></div>
  </div>
  <div class="card box" style="margin-top:16px"><h3>Ponto de equilíbrio <span class="r muted small">custos fixos ${brl0(F.fixosTot)}/mês ÷ margem de contribuição ${pct(F.mc)}</span></h3>
    ${(()=>{ const mx=Math.max(F.proj,F.pe)*1.08; return `<div class="pe" data-tip="<b>Faturado até hoje</b><br>${brl0(F.tot)}"><div class="f" style="width:${Math.min(100,F.tot/mx*100)}%"></div><div class="mk" style="left:${F.pe/mx*100}%" data-tip="<b>Ponto de equilíbrio</b><br>${brl0(F.pe)}"></div><div class="mk" style="left:${F.proj/mx*100}%;background:var(--muted);opacity:.6" data-tip="<b>Projeção do mês</b><br>${brl0(F.proj)}"></div></div>
    <p class="small" style="margin:8px 0 0">${diaPE?`${ic('check')} As vendas pagaram todos os custos do mês no <b>dia ${diaPE}</b>. A partir daí, o que entra é lucro.`:`Faltam <b>${brl0(F.pe-F.tot)}</b> em vendas para cobrir os custos fixos do mês.`} Ponto de equilíbrio: <b>${brl0(F.pe)}</b>.</p>`; })()}
  </div>
  <div class="grid g21" style="margin-top:16px">
    <div class="card box"><h3>Faturamento por dia <span class="r muted small">linha tracejada = meta diária de ${brl0(F.meta/F.diasMes)}</span></h3>
      ${colChart({labels:F.dias.map(r=>r.d),values:F.dias.map(r=>Math.round(r.tot)),meta:Math.round(F.meta/F.diasMes),hi:[F.dias.length-1],metaLabel:false,tipLabel:l=>l+' de '+mesN})}
      ${dataTable(['Dia','Encomendas','Balcão','iFood','Total'],F.dias.map(r=>[r.d+(r.hoje?' (hoje)':''),brl0(r.enc),brl0(r.bal),brl0(r.ifood),brl0(r.tot)]))}
    </div>
    <div class="card box"><h3>De onde vem o dinheiro</h3><p class="sub">Canais de venda no mês</p>
      ${stack([['Encomendas (site e WhatsApp)',F.E],['Balcão do café',F.B],['iFood',F.I]],CH)}
      <div style="margin-top:18px">${hbars(P.LF==='todas'?[['CLS 216',F.dias.reduce((s,r)=>s+r.cls,0)],['910 Sul',F.dias.reduce((s,r)=>s+r.s910,0)]]:[[lojaNome(P.LF),F.tot]])}</div>
      <p class="tiny muted">Ticket médio das encomendas: site <b>${brl0(tkSite)}</b> · WhatsApp <b>${brl0(tkWa)}</b></p>
    </div>
  </div>
  <div class="card box" style="margin-top:16px;background:var(--salvia-bg);border-color:transparent"><h3>${ic('olho')} O que os números dizem</h3>
    <ul style="margin:0;padding-left:18px;line-height:1.7;font-size:14.5px">
      <li>A projeção de ${mesN} é <b>${kbrl(F.proj)}</b>, ${cresc>=0?'<b>'+pct(cresc)+' acima</b>':'<b>'+pct(-cresc)+' abaixo</b>'} do mês passado. ${t.getMonth()===11?'O Natal concentra o ano: garanta a capacidade de produção até o dia 23.':''}</li>
      <li>O iFood traz <b>${pct(ifShare)}</b> do faturamento, mas fica com <b>${pct(ifTaxa)}</b> de tudo que é pago em taxas e impostos. Cada pedido que migra para o site economiza cerca de 26%.</li>
      <li>Pedidos pelo site têm ticket médio ${tkSite>=tkWa?'<b>maior</b>':'parecido'} que os do WhatsApp (${brl0(tkSite)} contra ${brl0(tkWa)}) e não ocupam a equipe no atendimento.</li>
      ${(()=>{ const x=topLuc.find(r=>!r[0].startsWith('Café')); return `<li>Entre as encomendas, o que mais deixa lucro é <b>${esc(x[0].toLowerCase())}</b> (${brl0(x[2])} no mês, margem de ${pct(x[3])}). Vale destacar no Instagram e no topo do site.</li>`; })()}
    </ul></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Produtos que mais faturam</h3><p class="sub">Receita no mês</p>${hbars(topFat.slice(0,6).map(r=>[r[0],r[1],'margem '+pct(r[3])]))}</div>
    <div class="card box"><h3>Produtos que mais deixam lucro</h3><p class="sub">Receita menos custo de insumos e embalagem</p>${hbars(topLuc.slice(0,6).map(r=>[r[0],r[2],'margem '+pct(r[3])]),{})}</div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Últimos 12 meses <span class="r muted small">${mesN}: projeção</span></h3>
      ${colChart({labels:meses.map(m=>MESES[m.m]),values:mv,hi:[11],tipLabel:l=>l,h:200})}
      <p class="tiny muted">Sazonalidade típica de confeitaria: picos em Natal, Páscoa e Dia das Mães.</p>
      ${dataTable(['Mês','Faturamento'],meses.map((m,i)=>[MESES_L[m.m]+'/'+m.ano+(m.atual?' (projeção)':''),brl0(mv[i])]))}
    </div>
    <div class="card box"><h3>Fluxo de caixa · próximos 30 dias</h3><p class="sub">Saldo previsto: entradas das vendas menos contas a pagar</p>
      ${lineChart({labels:fx.map(r=>fmtD(r.d).slice(0,5)),values:fx.map(r=>Math.round(r.saldo))})}
      <p class="small">Saldo hoje <b>${brl0(fx[0].saldo)}</b> · menor saldo previsto <b>${brl0(Math.min(...fx.map(r=>r.saldo)))}</b> · em 30 dias <b>${brl0(fx[fx.length-1].saldo)}</b></p>
      ${dataTable(['Dia','Entradas','Saídas','Saldo'],fx.map(r=>[fmtDL(r.d),brl0(r.in),brl0(r.out),brl0(r.saldo)]))}
    </div>
  </div>
  <div class="grid g12" style="margin-top:16px">
    <div class="card box"><h3>Contas</h3>
      <h4 class="small" style="margin:6px 0">A pagar (próximos 15 dias)</h4><div class="list">${fx.flatMap(r=>r.contas.map(c=>Object.assign({d:r.d},c))).filter(c=>c.d<=iso(addDays(t,15))).slice(0,8).map(c=>`<div class="li"><span class="h small">${fmtD(c.d).slice(0,5)}</span><div class="t">${esc(c.n)}</div><b>${brl0(c.v)}</b></div>`).join('')}</div>
      <h4 class="small" style="margin:14px 0 6px">A receber</h4><div class="list">
        <div class="li"><span class="tag warn">Pix</span><div class="t">Sinais pendentes de encomendas<small>${d.encomendas.filter(e=>e.status==='sinal').length} pedidos aguardando pagamento</small></div><b>${brl0(P.byLoja(d.encomendas).filter(e=>e.status==='sinal').reduce((s,e)=>s+e.total,0))}</b></div>
        <div class="li"><span class="tag">iFood</span><div class="t">Repasse semanal<small>quarta-feira</small></div><b>${brl0(F.I/F.dia*7*(1-.262))}</b></div>
        <div class="li"><span class="tag">Cartão</span><div class="t">Vendas no cartão (D+1)</div><b>${brl0(F.bal*.62*(1-.024))}</b></div>
      </div></div>
    <div class="card box"><h3>DRE simplificado <span class="r muted small">Demonstrativo de resultado</span></h3>${dre(F)}</div>
  </div>`;
};
function dre(F){
  const k=F.proj/F.tot, row=(n,a,b,c='')=>`<tr class="${c}"><td>${n}</td><td class="num">${brl0(a)}</td><td class="num">${pct(a/F.tot)}</td><td class="num">${brl0(b)}</td></tr>`;
  const rl=F.tot-F.simples-F.taxasIfood-F.taxasCartao, mc=rl-F.cmv-F.emb;
  let h=`<div class="tbl-wrap"><table class="dre"><thead><tr><th></th><th class="num">Até hoje</th><th class="num">%</th><th class="num">Projeção do mês</th></tr></thead><tbody>`;
  h+=row('Receita bruta',F.tot,F.proj,'tt')+row('· Encomendas',F.E,F.E*k,'sub')+row('· Balcão do café',F.B,F.B*k,'sub')+row('· iFood',F.I,F.I*k,'sub');
  h+=row('(−) Simples Nacional (6,5%)',-F.simples,-F.simples*k)+row('(−) Taxas iFood',-F.taxasIfood,-F.taxasIfood*k)+row('(−) Taxas de cartão e Pix',-F.taxasCartao,-F.taxasCartao*k);
  h+=row('= Receita líquida',rl,rl*k,'tt')+row('(−) Insumos (CMV)',-F.cmv,-F.cmv*k)+row('(−) Embalagens',-F.emb,-F.emb*k);
  h+=row('= Margem de contribuição',mc,mc*k,'tt');
  for(const n in F.fixosMes) h+=row('(−) '+n,-F.fixosMes[n]*F.dia/F.diasMes,-F.fixosMes[n],'sub');
  const lp=mc*k-F.fixosTot;
  h+=row('= Lucro líquido',F.lucro,lp,'res');
  return h+`</tbody></table></div><p class="tiny muted">Custos fixos entram proporcionais aos dias corridos. Percentuais sobre a receita bruta.</p>`;
}
function fluxo(F,fator){
  const t=today(), out=[]; let saldo=18400*fator;
  const diaMed=F.proj/F.diasMes;
  const fixos=[[5,'Folha de pagamento (1ª parcela)',F.fixosMes['Folha de pagamento (com encargos)']*.4],[20,'Folha de pagamento (2ª parcela)',F.fixosMes['Folha de pagamento (com encargos)']*.6],
    [10,'Aluguel e condomínio',F.fixosMes['Aluguel e condomínio']],[15,'Energia, água e gás',F.fixosMes['Energia, água e gás']],[10,'Contador e sistemas',F.fixosMes['Contador e sistemas']],
    [1,'Marketing e Instagram',F.fixosMes['Marketing e Instagram']],[25,'Manutenção e outros',F.fixosMes['Manutenção e outros']],[20,'Simples Nacional (DAS)',F.proj*.065*.9]];
  for(let i=0;i<=30;i++){
    const dt=addDays(t,i), wd=dt.getDay(), mesmo=dt.getMonth()===t.getMonth();
    const sz=mesmo?1:.55, f=(wd===0?.35:wd===6?1.35:wd===1?.7:1);
    const inn=i===0?0:diaMed*sz*f*(1-.09);
    const contas=fixos.filter(x=>x[0]===dt.getDate()).map(x=>({n:x[1],v:mesmo?x[2]:x[2]*(x[1].includes('Simples')?1:1)}));
    if(wd===5) contas.push({n:'Fornecedores de insumos e embalagens',v:diaMed*sz*7*(.265+.04)});
    const o=contas.reduce((s,c)=>s+c.v,0);
    saldo+=inn-o; out.push({d:iso(dt),in:inn,out:o,saldo,contas});
  }
  return out;
}

/* =================== ESTOQUE =================== */
let EQ={cat:'Todos',q:'',all:false};
VIEWS.estoque=function(el){
  const d=db(), cats=['Todos','Massa','Recheios','Bolos','Café','Embalagens'];
  const st=e=>e.qtd<e.min/2?['bad','Repor já']:e.qtd<e.min?['warn','Abaixo do mínimo']:['ok','Ok'];
  let L=d.estoque; if(EQ.cat!=='Todos') L=L.filter(e=>e.cat===EQ.cat); if(EQ.q){ const q=EQ.q.toLowerCase(); L=L.filter(e=>(e.nome+' '+e.forn).toLowerCase().includes(q)); }
  L=[...L].sort((a,b)=>(a.qtd/a.min)-(b.qtd/b.min));
  const valor=d.estoque.reduce((s,e)=>s+e.qtd*e.custo,0), baixo=d.estoque.filter(e=>e.qtd<e.min);
  const est=Object.fromEntries(d.estoque.map(e=>[e.id,e]));
  const fic=Object.entries(N.ficha.macaron).map(([k,g])=>{ const e=est[k]; const c=k==='corante'?0.02:g/1000*e.custo; return [e.nome,g,c]; });
  const custoMac=fic.reduce((s,r)=>s+r[2],0)+0.12;
  const pMac=N.price('mac-trad-1');
  const torres=d.torres;
  el.innerHTML=`<div class="grid g4">
    <div class="card kpi"><div class="l">${ic('estoque')}Valor em estoque</div><div class="v">${kbrl(valor)}</div><div class="s">${d.estoque.length} itens cadastrados</div></div>
    <div class="card kpi ${baixo.length?'alert':''}"><div class="l">${ic('alerta')}Abaixo do mínimo</div><div class="v" style="${baixo.length?'':'color:inherit'}">${baixo.length} itens</div><div class="s">${baixo.slice(0,2).map(b=>esc(b.nome.split(' (')[0])).join(', ')||'tudo em dia'}</div></div>
    <div class="card kpi"><div class="l">${ic('producao')}Custo de 1 macaron</div><div class="v">${brl(custoMac)}</div><div class="s">vende a ${brl(pMac)} · custo de ${pct(custoMac/pMac)}</div></div>
    <div class="card kpi"><div class="l">${ic('presente')}Estruturas de torre</div><div class="v">${torres.filter(t=>t.status!=='na loja').length} de ${torres.length}</div><div class="s">emprestadas · ${torres.filter(t=>t.status==='atrasada').length} atrasada</div></div>
  </div>
  <div class="card box" style="margin-top:16px"><div class="filters"><input id="sq" placeholder="Buscar item ou fornecedor" value="${esc(EQ.q)}">${cats.map(c=>`<button class="chip ${EQ.cat===c?'on':''}" data-c="${c}">${c}</button>`).join('')}</div>
    <div class="tbl-wrap"><table><thead><tr><th>Item</th><th>Situação</th><th class="num">Em estoque</th><th class="num">Mínimo</th><th class="num">Custo</th><th class="num">Valor</th><th>Fornecedor</th><th></th></tr></thead><tbody>
    ${L.slice(0,EQ.all||EQ.q||EQ.cat!=='Todos'?999:14).map(e=>{ const s=st(e), r=Math.min(1,e.qtd/(e.min*2)); return `<tr><td><b style="font-weight:600">${esc(e.nome)}</b><div class="tiny muted">${e.cat}</div></td><td><span class="tag ${s[0]}">${s[0]!=='ok'?ic('alerta')+' ':''}${s[1]}</span><div style="height:4px;background:#F1EBE5;border-radius:4px;margin-top:6px;width:90px"><div style="height:100%;width:${r*100}%;border-radius:4px;background:var(--${s[0]==='ok'?'salvia-d':s[0]})"></div></div></td><td class="num">${e.qtd.toLocaleString('pt-BR')} ${e.un}</td><td class="num">${e.min.toLocaleString('pt-BR')} ${e.un}</td><td class="num">${brl(e.custo)}/${e.un}</td><td class="num">${brl0(e.qtd*e.custo)}</td><td class="small">${esc(e.forn)}</td><td><button class="btn btn-g btn-sm" data-rep="${e.id}">Repor</button></td></tr>`; }).join('')}
    </tbody></table></div>${!EQ.all&&!EQ.q&&EQ.cat==='Todos'&&L.length>14?`<button class="btn btn-g btn-sm" id="eall" style="margin-top:12px">Ver todos os ${L.length} itens</button>`:''}</div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Ficha técnica · macaron tradicional</h3><p class="sub">Custo calculado com os preços do seu estoque. Muda sozinho quando o preço do insumo muda.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Insumo</th><th class="num">Quantidade</th><th class="num">Custo</th></tr></thead><tbody>
      ${fic.map(r=>`<tr><td>${esc(r[0])}</td><td class="num">${r[1]} g</td><td class="num">${brl(r[2])}</td></tr>`).join('')}<tr><td>Embalagem e adesivo (rateio)</td><td class="num">—</td><td class="num">${brl(.12)}</td></tr>
      <tr><td><b>Custo por macaron</b></td><td></td><td class="num"><b>${brl(custoMac)}</b></td></tr></tbody></table></div>
      <p class="small" style="margin-top:10px">Preço de venda ${brl(pMac)} · <b>margem bruta de ${pct(1-custoMac/pMac)}</b>. Na faixa de 500+ unidades (${brl(N.price('mac-trad-500'))}), a margem é ${pct(1-custoMac/N.price('mac-trad-500'))}.</p></div>
    <div class="card box"><h3>Estruturas de torre (retornáveis)</h3><p class="sub">Controle de empréstimo e devolução</p>
      <div class="tbl-wrap"><table><thead><tr><th>Estrutura</th><th>Situação</th><th>Com quem</th><th></th></tr></thead><tbody>
      ${torres.map(t=>`<tr><td><b>${t.id}</b> · ${t.andares} andares</td><td><span class="tag ${t.status==='atrasada'?'bad':t.status==='emprestada'?'warn':'ok'}">${t.status}</span></td><td class="small">${t.cliente?esc(t.cliente)+'<div class="tiny muted">devolver até '+fmtD(t.devolucao).slice(0,5)+'</div>':'—'}</td><td>${t.status!=='na loja'?`<button class="btn btn-g btn-sm" data-dev="${t.id}">Devolvida</button>`:''}</td></tr>`).join('')}
      </tbody></table></div></div>
  </div>`;
  $('#sq').oninput=e=>{ EQ.q=e.target.value; const p=e.target.selectionStart; VIEWS.estoque(el); const i=$('#sq'); i.focus(); i.setSelectionRange(p,p); };
  $$('[data-c]',el).forEach(b=>b.onclick=()=>{ EQ.cat=b.dataset.c; VIEWS.estoque(el); });
  const ea=$('#eall',el); if(ea) ea.onclick=()=>{ EQ.all=true; VIEWS.estoque(el); };
  $$('[data-dev]',el).forEach(b=>b.onclick=()=>{ const t=d.torres.find(x=>x.id===b.dataset.dev); Object.assign(t,{status:'na loja',cliente:'',devolucao:''}); STORE.save(); toast('Estrutura '+t.id+' de volta na loja.'); P.badges(); VIEWS.estoque(el); });
  $$('[data-rep]',el).forEach(b=>b.onclick=()=>repor(b.dataset.rep,el));
};
function repor(id,el){
  const d=db(), e=d.estoque.find(x=>x.id===id); const sug=Math.max(0,Math.ceil(e.min*2-e.qtd));
  const msg=`Olá! Aqui é da Nube Café. Gostaria de fazer um pedido de ${sug} ${e.un} de ${e.nome}. Pode me passar o valor e o prazo de entrega? Obrigada!`;
  const m=openModal(`<h2>Repor ${esc(e.nome)}</h2><p class="small muted">Em estoque: ${e.qtd} ${e.un} · mínimo ${e.min} ${e.un} · fornecedor ${esc(e.forn)}</p>
    <a class="btn btn-o btn-block" target="_blank" rel="noopener" href="${wa(msg)}" style="margin:12px 0">${ic('whats')} Pedir ${sug} ${e.un} ao fornecedor no WhatsApp</a>
    <div class="row"><label class="f"><span>Quantidade recebida (${e.un})</span><input type="number" id="rq" step="0.1" value="${sug}"></label><label class="f"><span>Custo por ${e.un} (R$)</span><input type="number" id="rc" step="0.01" value="${e.custo}"></label></div>
    <button class="btn btn-p btn-block" id="rok">Registrar entrada no estoque</button><p class="tiny muted" style="margin-top:8px">Se o preço mudou, a ficha técnica e o custo do macaron são recalculados.</p>`);
  $('#rok',m).onclick=()=>{ const q=+$('#rq',m).value, c=+$('#rc',m).value; if(!q) return toast('Informe a quantidade.'); e.qtd=Math.round((e.qtd+q)*100)/100; if(c) e.custo=c; STORE.save(); closeModal(); toast('Entrada registrada: +'+q+' '+e.un); P.badges(); VIEWS.estoque(el); };
}

/* =================== CLIENTES E MARKETING =================== */
let CQ={seg:'todos',q:'',n:20};
VIEWS.clientes=function(el){
  const d=db(), t=today(), m=t.getMonth(), lim90=iso(addDays(t,-90));
  const doMes=c=>c.dataEsp&&parse(c.dataEsp).getMonth()===m;
  const segs=[['todos','Todos',()=>true],['natal','Compraram no Natal',c=>c.natal],['empresas','Empresas',c=>c.empresa],['sumidos','Sem comprar há 90+ dias',c=>c.ultimo<lim90],['datas','Datas especiais do mês',doMes],['vip','Mais fiéis (5+ pedidos)',c=>c.pedidos>=5]];
  const seg=segs.find(s=>s[0]===CQ.seg);
  let L=d.clientes.filter(seg[2]); if(CQ.q){ const q=CQ.q.toLowerCase(); L=L.filter(c=>(c.nome+' '+c.contato+' '+c.whats+' '+c.bairro).toLowerCase().includes(q)); }
  L=[...L].sort((a,b)=>b.gasto-a.gasto);
  const rec=d.clientes.filter(c=>c.pedidos>=2).length, sum=d.clientes.filter(c=>c.ultimo<lim90).length;
  const hj=t.getDate(), dd0=c=>{ const x=parse(c.dataEsp).getDate(); return x>=hj?x:x+40; }; const datas=d.clientes.filter(doMes).sort((a,b)=>dd0(a)-dd0(b));
  const orig={}; d.clientes.forEach(c=>orig[c.origem]=(orig[c.origem]||0)+1);
  const camp=[
    {n:'Natal',q:'até 20/12',st:'ativa',seg:d.clientes.filter(c=>c.natal).length,res:`${d.encomendas.filter(e=>e.itens.some(i=>/Natal/.test(i.nome))).length} pedidos de Natal`,msg:'Oi, {nome}! O Natal da Nube chegou 🎄 Caixas, torres e esferas de Natal com sabores da estação. Encomendas até 20/12, retirada até 24/12. Monte o seu: nubecafe.com.br'},
    {n:'Volta às aulas e férias',q:'janeiro',st:'rascunho',seg:sum,res:'clientes sem comprar há 90+ dias',msg:'Oi, {nome}! Faz tempo que você não passa na Nube 💚 Preparamos sabores novos para começar o ano. Que tal uma caixinha para adoçar a semana?'},
    {n:'Dia dos Namorados',q:'12/06',st:'agendada',seg:d.clientes.length,res:'caixa coração + macarons escritos',msg:'Oi, {nome}! Dia dos Namorados chegando: macarons escritos com o nome de quem você ama ❤️ Garanta o seu com antecedência.'},
    {n:'Páscoa',q:'abril',st:'agendada',seg:d.clientes.filter(c=>c.pedidos>=2).length,res:'ovos de colher e kits',msg:'Oi, {nome}! A Páscoa da Nube tem ovos de colher e kits de macarons. Reserve o seu antes de esgotar!'}
  ];
  el.innerHTML=`<div class="grid g4">
    <div class="card kpi"><div class="l">${ic('clientes')}Clientes</div><div class="v">${d.clientes.length}</div><div class="s">${d.clientes.filter(c=>c.empresa).length} empresas</div></div>
    <div class="card kpi"><div class="l">${ic('refresh')}Voltaram a comprar</div><div class="v">${pct(rec/d.clientes.length)}</div><div class="s">${rec} clientes com 2+ pedidos</div></div>
    <div class="card kpi"><div class="l">${ic('cal')}Datas especiais em ${MESES_L[m]}</div><div class="v">${datas.length}</div><div class="s">aniversários e datas para lembrar</div></div>
    <div class="card kpi"><div class="l">${ic('alerta')}Sem comprar há 90+ dias</div><div class="v">${sum}</div><div class="s">prontos para uma mensagem de retorno</div></div>
  </div>
  <div class="sec-title">Campanhas</div>
  <div class="grid g4">${camp.map((c,i)=>`<div class="card box" style="padding:16px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-family:var(--serif);font-size:17px;font-weight:500">${c.n}</b><span class="tag ${c.st==='ativa'?'ok':c.st==='agendada'?'info':''}">${c.st}</span></div><p class="small muted" style="margin:4px 0 10px">${c.q} · ${c.seg} clientes</p><p class="small" style="margin:0 0 12px">${c.res}</p><button class="btn btn-g btn-sm" data-camp="${i}">Ver mensagem</button></div>`).join('')}</div>
  <div class="grid g21" style="margin-top:16px">
    <div class="card box"><div class="filters"><input id="cq" placeholder="Buscar nome, WhatsApp ou bairro" value="${esc(CQ.q)}">${segs.map(s=>`<button class="chip ${CQ.seg===s[0]?'on':''}" data-s="${s[0]}">${s[1]}</button>`).join('')}</div>
      <p class="tiny muted" style="margin:-6px 0 8px">${L.length} clientes</p>
      <div class="tbl-wrap"><table><thead><tr><th>Cliente</th><th class="num">Pedidos</th><th class="num">Total gasto</th><th>Último pedido</th><th>Origem</th></tr></thead><tbody>
      ${L.slice(0,CQ.n).map(c=>`<tr class="clk" data-cli="${c.id}" style="cursor:pointer"><td><b style="font-weight:600">${esc(c.nome)}</b>${c.empresa?' <span class="tag info" style="font-size:10.5px">empresa</span>':''}${c.natal?' <span class="tag ok" style="font-size:10.5px">Natal</span>':''}<div class="tiny muted">${esc(c.whats)} · ${esc(c.bairro)}</div></td><td class="num">${c.pedidos}</td><td class="num">${brl0(c.gasto)}</td><td class="small">${fmtD(c.ultimo)}</td><td class="small">${esc(c.origem)}</td></tr>`).join('')}
      </tbody></table></div>${L.length>CQ.n?`<button class="btn btn-g btn-sm" id="cmais" style="margin-top:12px">Mostrar mais ${Math.min(20,L.length-CQ.n)} clientes</button>`:''}</div>
    <div>
      <div class="card box"><h3>Datas especiais de ${MESES_L[m]}</h3><p class="sub">Próximas primeiro · uma mensagem no dia certo vira encomenda</p><div class="list">
        ${datas.slice(0,8).map(c=>{ const dd=parse(c.dataEsp); const msg=`Oi, ${(c.contato||c.nome).split(' ')[0]}! Vi que ${c.empresa?'o aniversário da '+c.nome:'uma data especial'} está chegando (${pad(dd.getDate())}/${pad(dd.getMonth()+1)}) 💚 Que tal comemorar com macarons da Nube? Posso te ajudar a montar uma caixa.`; return `<div class="li"><span class="h">${pad(dd.getDate())}/${pad(dd.getMonth()+1)}</span><div class="t">${esc(c.nome)}<small>${esc(c.tipoData)}</small></div><a class="ibtn" style="width:34px;height:34px" target="_blank" rel="noopener" href="${wa(msg)}" aria-label="Enviar mensagem no WhatsApp">${ic('whats')}</a></div>`; }).join('')||'<p class="muted">Nenhuma data neste mês.</p>'}
      </div></div>
      <div class="card box" style="margin-top:16px"><h3>Como os clientes chegam</h3>${hbars(Object.entries(orig).sort((a,b)=>b[1]-a[1]),{fmt:v=>v+' clientes'})}</div>
    </div>
  </div>`;
  $('#cq').oninput=e=>{ CQ.q=e.target.value; const p=e.target.selectionStart; VIEWS.clientes(el); const i=$('#cq'); i.focus(); i.setSelectionRange(p,p); };
  $$('[data-s]',el).forEach(b=>b.onclick=()=>{ CQ.seg=b.dataset.s; VIEWS.clientes(el); });
  const cm=$('#cmais',el); if(cm) cm.onclick=()=>{ CQ.n+=20; VIEWS.clientes(el); };
  $$('[data-cli]',el).forEach(r=>r.onclick=()=>fichaCli(r.dataset.cli));
  $$('[data-camp]',el).forEach(b=>b.onclick=()=>{ const c=camp[+b.dataset.camp]; const txt=c.msg.replace('{nome}','Ana');
    openModal(`<span class="tag ${c.st==='ativa'?'ok':'info'}">${c.st}</span><h2 style="margin:10px 0 4px">Campanha · ${c.n}</h2><p class="small muted">${c.seg} clientes no público · ${c.q}</p>
    <div class="card" style="padding:16px;box-shadow:none;background:#E9F6E7;border-color:#cfe6cb;margin:14px 0;font-size:14.5px;line-height:1.5">${esc(txt)}</div>
    <p class="small">O nome de cada cliente entra sozinho na mensagem. Envio em um clique por WhatsApp, sem custo; o envio automático em massa exige a API oficial do WhatsApp (paga por mensagem).</p>
    <a class="btn btn-p btn-block" target="_blank" rel="noopener" href="${wa(txt)}">${ic('whats')} Testar a mensagem no WhatsApp</a>`); });
};
function fichaCli(id){
  const d=db(), c=d.clientes.find(x=>x.id===id); if(!c) return;
  const enc=d.encomendas.filter(e=>e.clienteId===id).sort((a,b)=>b.retirada.localeCompare(a.retirada));
  const nm=(c.contato||c.nome).split(' ')[0];
  const m=openModal(`<h2 style="margin:0 0 2px">${esc(c.nome)}</h2><p class="small muted">${c.contato?esc(c.contato)+' · ':''}${esc(c.whats)} · ${esc(c.bairro)} · cliente desde ${fmtD(c.desde)}</p>
    <div class="grid g3" style="margin:14px 0;gap:10px"><div class="card kpi" style="padding:12px;box-shadow:none"><div class="l">Pedidos</div><div class="v" style="font-size:24px">${c.pedidos}</div></div><div class="card kpi" style="padding:12px;box-shadow:none"><div class="l">Total</div><div class="v" style="font-size:24px">${brl0(c.gasto)}</div></div><div class="card kpi" style="padding:12px;box-shadow:none"><div class="l">Ticket</div><div class="v" style="font-size:24px">${brl0(c.gasto/c.pedidos)}</div></div></div>
    <p class="small"><b>Data especial:</b> ${c.dataEsp?fmtD(c.dataEsp).slice(0,5)+' · '+esc(c.tipoData):'—'} · <b>Ocasião preferida:</b> ${esc(c.ocasiao)} · <b>Chegou por:</b> ${esc(c.origem)}</p>
    <a class="btn btn-o btn-block" target="_blank" rel="noopener" href="${wa('Oi, '+nm+'! Aqui é da Nube 🌸 ')}" style="margin:6px 0 16px">${ic('whats')} Conversar no WhatsApp</a>
    <h3 style="font-size:16px">Encomendas recentes</h3><div class="list">${enc.slice(0,8).map(e=>`<div class="li clk" data-enc="${e.id}"><span class="h small">${fmtD(e.retirada).slice(0,5)}</span><div class="t">${esc(e.itens.map(i=>i.nome).join(' + '))}<small>#${e.num} · ${lojaNome(e.loja)}</small></div><span class="tag ${ST[e.status].cls}">${ST[e.status].n}</span></div>`).join('')||'<p class="muted small">Histórico anterior ao sistema (importado da planilha).</p>'}</div>`,{drawer:true});
  $$('[data-enc]',m).forEach(x=>x.onclick=()=>P.fichaEnc(x.dataset.enc));
}

/* =================== BALCÃO =================== */
let CART=[], BL=null, MET='Pix';
const cp=x=>{ const o=(db().overrides||{})['cafe-'+x.id]; return o!=null?o:x.p; };
VIEWS.balcao=function(el){
  const d=db(); if(!BL) BL=P.LF==='todas'?'cls216':P.LF; if(P.LF!=='todas') BL=P.LF;
  const vendas=d.balcao.filter(b=>b.loja===BL);
  const porM={}; vendas.forEach(v=>porM[v.metodo]=(porM[v.metodo]||0)+v.total);
  const tot=vendas.reduce((s,v)=>s+v.total,0);
  const grupos=[...new Set(N.cafe.map(x=>x.g))];
  const ct=CART.reduce((s,i)=>s+i.p*i.q,0);
  el.innerHTML=`<div class="filters">${N.lojas.map(l=>`<button class="chip ${BL===l.id?'on':''}" data-bl="${l.id}">${ic('loja')} ${l.nome}</button>`).join('')}<span class="small muted" style="margin-left:auto">Caixa aberto às 08:00 · ${vendas.length} vendas hoje · ${brl0(tot)}</span></div>
  <div class="pos"><div class="card box">${grupos.map(g=>`<h3 style="font-size:16px;margin:${g===grupos[0]?0:18}px 0 10px">${g}</h3><div class="pos-grid">${N.cafe.filter(x=>x.g===g).map(x=>`<button class="pos-it" data-add="${x.id}">${esc(x.nome)}<b>${brl(cp(x))}</b>${x.ex?'<span class="tiny muted">valor de exemplo</span>':''}</button>`).join('')}</div>`).join('')}</div>
    <div><div class="card box" style="position:sticky;top:12px"><h3>Venda atual</h3>
      <div class="list">${CART.length?CART.map((i,k)=>`<div class="li"><div class="t">${esc(i.nome)}<small>${brl(i.p)} cada</small></div><div class="qty" style="display:flex;align-items:center;gap:6px"><button class="ibtn" style="width:28px;height:28px" data-m="${k}" aria-label="Menos">${ic('menos')}</button><b>${i.q}</b><button class="ibtn" style="width:28px;height:28px" data-p="${k}" aria-label="Mais">${ic('mais')}</button></div></div>`).join(''):'<p class="muted small">Toque nos produtos para adicionar.</p>'}</div>
      <div style="display:flex;justify-content:space-between;font-family:var(--serif);font-size:22px;margin:14px 0">Total<span>${brl(ct)}</span></div>
      <div style="display:flex;gap:6px;margin-bottom:12px">${['Pix','Cartão','Dinheiro'].map(x=>`<button class="chip ${MET===x?'on':''}" data-met="${x}" style="flex:1">${x}</button>`).join('')}</div>
      <button class="btn btn-p btn-block" id="fin" ${CART.length?'':'disabled'}>${ic('check')} Finalizar venda</button>
      <h3 style="font-size:16px;margin-top:22px">Caixa do dia · ${lojaNome(BL)}</h3>
      ${stack(['Pix','Cartão','Dinheiro'].map(x=>[x,porM[x]||0]),CH)}
      <div class="list" style="max-height:220px;overflow:auto">${[...vendas].reverse().slice(0,10).map(v=>`<div class="li"><span class="h small">${v.hora}</span><div class="t small">${esc(v.itens.map(i=>(i.q>1?i.q+'× ':'')+i.nome).join(', '))}<small>${v.metodo}</small></div><b class="small">${brl(v.total)}</b></div>`).join('')}</div>
    </div></div></div>`;
  $$('[data-bl]',el).forEach(b=>b.onclick=()=>{ BL=b.dataset.bl; VIEWS.balcao(el); });
  $$('[data-add]',el).forEach(b=>b.onclick=()=>{ const x=N.cafe.find(c=>c.id===b.dataset.add); const it=CART.find(i=>i.id===x.id); it?it.q++:CART.push({id:x.id,nome:x.nome,p:cp(x),q:1}); VIEWS.balcao(el); });
  $$('[data-m]',el).forEach(b=>b.onclick=()=>{ const i=CART[+b.dataset.m]; i.q--; if(!i.q) CART.splice(+b.dataset.m,1); VIEWS.balcao(el); });
  $$('[data-p]',el).forEach(b=>b.onclick=()=>{ CART[+b.dataset.p].q++; VIEWS.balcao(el); });
  $$('[data-met]',el).forEach(b=>b.onclick=()=>{ MET=b.dataset.met; VIEWS.balcao(el); });
  const f=$('#fin',el); if(f) f.onclick=()=>{ if(!CART.length) return; const n=new Date();
    d.balcao.push({id:'b'+Date.now(),loja:BL,hora:pad(n.getHours())+':'+pad(n.getMinutes()),itens:CART.map(i=>({...i})),total:ct,metodo:MET});
    // baixa simples: macarons e copos
    const mac=CART.reduce((s,i)=>s+(i.id==='mac-av'?i.q:i.id==='cx6'?6*i.q:0),0); const bebida=CART.filter(i=>!['mac-av','cx6','cookie','pote','tira','fatia','trufa'].includes(i.id)).reduce((s,i)=>s+i.q,0);
    const cop=d.estoque.find(e=>e.id==='copos'); if(cop&&bebida) cop.qtd=Math.max(0,cop.qtd-bebida);
    CART=[]; STORE.save(); toast('Venda registrada: '+brl(ct)+' no '+MET+'.'); VIEWS.balcao(el); P.badges(); };
};

/* =================== CARDÁPIO E PRODUTOS =================== */
const GRUPOS=[
  ['Macarons',[['mac-trad-1','Tradicional · unidade'],['mac-trad-50','Tradicional · a partir de 50'],['mac-trad-100','Tradicional · a partir de 100'],['mac-trad-500','Tradicional · a partir de 500'],['mac-mini-15','Mini · a partir de 15'],['mac-mini-100','Mini · a partir de 100'],['mac-petit','Petit four'],['mac-cor-extra','Cor extra (por unidade)'],['mac-chokito','Adicional sabor Chokito']]],
  ['Personalizados (a partir de)',[['pers-escrita','Escrito'],['pers-formato','Em formato'],['pers-desenho','Desenhado']]],
  ['Caixas e presentes',[['caixa-5','Caixa 5 macarons'],['caixa-6','Caixa 6 macarons'],['caixa-10','Caixa 10 macarons'],['caixa-12','Caixa 12 macarons'],['caixa-18','Caixa 18 macarons'],['caixa-torre-46','Caixa torre 46 macarons'],['combo-doce','Combo Doce']]],
  ['Lembrancinhas (por unidade)',[['lemb-t-1','Tradicional · 1 macaron'],['lemb-t-2','Tradicional · 2 macarons'],['lemb-t-3','Tradicional · 3 macarons'],['lemb-t-4','Tradicional · 4 macarons'],['lemb-p-1','Personalizada · 1'],['lemb-p-2','Personalizada · 2'],['lemb-p-3','Personalizada · 3'],['lemb-p-4','Personalizada · 4'],['lemb-p-6','Personalizada · 6'],['lemb-p-8','Personalizada · 8']]],
  ['Torres',[4,5,6,7,8,9,10].map(a=>['torre-'+a,a+' andares · '+N.torreQtd[a]+' macarons'])],
  ['Bolos',[['bolo-bento','Bentô cake'],['bolo-pp','Bolo PP'],['bolo-p','Bolo P'],['bolo-m','Bolo M'],['bolo-g','Bolo G'],['ext-macaron','Adicional: macaron'],['ext-macaron-pers','Adicional: macaron personalizado'],['ext-lasca','Adicional: lascas'],['ext-vintage','Adicional: vintage'],['ext-drip','Adicional: drip'],['ext-flores','Adicional: flores'],['ext-listras','Adicional: listras']]],
  ['Tortas',[['torta-mac-9','Torta de macarons 9'],['torta-mac-25','Torta de macarons 25'],['tnum-trad','Torta Número tradicional'],['tnum-red','Torta Número Red Velvet']]]
];
let CG=0;
VIEWS.cardapio=function(el){
  const d=db(), o=d.overrides; const alt=Object.keys(o).length, ind=Object.keys(d.indisp).filter(k=>d.indisp[k]).length;
  const grupos=GRUPOS.concat([['Café e vitrine (balcão)',N.cafe.map(x=>['cafe-'+x.id,x.nome+(x.ex?' (exemplo)':''),x.p])]]);
  const g=grupos[CG];
  el.innerHTML=`<p class="muted" style="margin:-8px 0 16px">Mude um preço ou pause um sabor aqui e o site atualiza na hora. ${alt?`<b>${alt} preços alterados.</b>`:''}</p>
  <div class="grid g21">
    <div class="card box"><div class="filters">${grupos.map((x,i)=>`<button class="chip ${CG===i?'on':''}" data-g="${i}">${x[0].split(' (')[0]}</button>`).join('')}</div>
      <h3>${g[0]}</h3><div class="tbl-wrap"><table><thead><tr><th>Produto</th><th class="num">Preço original</th><th class="num">Preço atual</th></tr></thead><tbody>
      ${g[1].map(([k,n,base])=>{ const b=base!=null?base:N.precos[k]; const cur=k in o?o[k]:b; return `<tr><td>${esc(n)}${k in o?' <span class="tag warn" style="font-size:10.5px">alterado</span>':''}</td><td class="num muted">${brl(b)}</td><td class="num"><input class="pinput" type="number" step="0.5" min="0" data-k="${k}" data-b="${b}" value="${cur}" aria-label="Preço de ${esc(n)}"></td></tr>`; }).join('')}
      </tbody></table></div>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn btn-p btn-sm" id="salvar">${ic('check')} Salvar preços</button><button class="btn btn-g btn-sm" id="rest">Restaurar preços originais</button><a class="btn btn-o btn-sm" href="../cardapio.html" target="_blank" rel="noopener">${ic('olho')} Ver no site</a></div></div>
    <div class="card box"><h3>Sabores disponíveis</h3><p class="sub">${N.sabores.length-ind} de ${N.sabores.length} no site. Pause um sabor quando faltar insumo.</p>
      ${N.sabores.map(s=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--linha)"><span class="small">${esc(s.nome)}${s.obs?` <span class="tiny muted">· ${esc(s.obs)}</span>`:''}</span><label class="switch"><input type="checkbox" data-sab="${s.id}" ${d.indisp[s.id]?'':'checked'}><i></i></label></div>`).join('')}
    </div>
  </div>`;
  $$('[data-g]',el).forEach(b=>b.onclick=()=>{ CG=+b.dataset.g; VIEWS.cardapio(el); });
  $('#salvar',el).onclick=()=>{ let n=0; $$('[data-k]',el).forEach(i=>{ const v=+i.value, b=+i.dataset.b; if(v&&v!==b){ o[i.dataset.k]=v; n++; } else delete o[i.dataset.k]; }); STORE.save(); toast(n?'Preços salvos. O site já mostra os novos valores.':'Preços salvos.'); VIEWS.cardapio(el); };
  $('#rest',el).onclick=()=>{ d.overrides={}; STORE.save(); toast('Preços originais restaurados.'); VIEWS.cardapio(el); };
  $$('[data-sab]',el).forEach(c=>c.onchange=()=>{ d.indisp[c.dataset.sab]=!c.checked; STORE.save(); const s=N.sabores.find(x=>x.id===c.dataset.sab); toast(s.nome+(c.checked?' voltou ao site.':' pausado no site.')); VIEWS.cardapio(el); });
};

/* =================== SITE E VITRINE =================== */
VIEWS.site=function(el){
  const d=db(), t=today(), ini30=iso(addDays(t,-30));
  const enc=P.byLoja(d.encomendas).filter(e=>e.criado>=ini30&&e.status!=='orcamento');
  const site=enc.filter(e=>e.canal==='site'), wpp=enc.filter(e=>e.canal==='whatsapp');
  const fatSite=site.filter(e=>e.pagamento).reduce((s,e)=>s+e.total,0);
  const vis=d.site.visitas, conv=site.length/vis;
  const auto=d.config.pagamento==='auto';
  el.innerHTML=`<div class="grid g4">
    <div class="card kpi"><div class="l">${ic('olho')}Visitas (30 dias)</div><div class="v">${vis.toLocaleString('pt-BR')}</div><div class="s">52% vêm do Instagram</div></div>
    <div class="card kpi"><div class="l">${ic('encomendas')}Pedidos pelo site</div><div class="v">${site.length}</div><div class="s">${pct(site.length/(enc.length||1))} das encomendas · sem atendimento manual</div></div>
    <div class="card kpi"><div class="l">${ic('financeiro')}Vendido pelo site</div><div class="v">${kbrl(fatSite)}</div><div class="s">já pago (sinal ou total)</div></div>
    <div class="card kpi"><div class="l">${ic('check')}Conversão</div><div class="v">${pct(conv)}</div><div class="s">visitas que viram pedido · e-commerce: 1% a 2%</div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>De onde vêm as visitas</h3>${hbars(d.site.origem,{fmt:v=>v.toLocaleString('pt-BR')+' visitas'})}<p class="tiny muted">Link na bio do Instagram aponta para o site com o cardápio e o pedido online.</p></div>
    <div class="card box"><h3>Produtos mais vistos</h3>${hbars(d.site.vistos,{fmt:v=>v.toLocaleString('pt-BR')+' visualizações'})}</div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card box"><h3>Encomendas por canal · 30 dias</h3>${stack([['Site',site.length],['WhatsApp',wpp.length]],CH,{fmt:v=>v+' pedidos'})}
      <p class="small">Cada pedido que entra pelo site chega com sabores, cores, data e pagamento definidos. No WhatsApp, a média é de 15 a 25 mensagens até fechar.</p></div>
    <div class="card box"><h3>Configurações do site</h3>
      <div style="padding:10px 0;border-bottom:1px solid var(--linha);display:flex;justify-content:space-between;gap:14px;align-items:center"><div><b class="small">Campanha de Natal no site</b><div class="tiny muted">Faixa “Encomendas de Natal até 20/12” na página inicial</div></div><label class="switch"><input type="checkbox" id="cfg-natal" ${d.config.natal?'checked':''}><i></i></label></div>
      <div style="padding:12px 0"><b class="small">Como o cliente paga o sinal</b>
        <label style="display:flex;gap:10px;margin-top:8px;padding:12px;border:1px solid ${auto?'var(--salvia-d)':'var(--linha)'};border-radius:12px;cursor:pointer"><input type="radio" name="pg" value="auto" ${auto?'checked':''}><span><b class="small">Pix automático</b><span class="tiny muted" style="display:block">O site gera o Pix e o banco confirma sozinho. O pedido já cai como pago.</span></span></label>
        <label style="display:flex;gap:10px;margin-top:8px;padding:12px;border:1px solid ${!auto?'var(--salvia-d)':'var(--linha)'};border-radius:12px;cursor:pointer"><input type="radio" name="pg" value="manual" ${!auto?'checked':''}><span><b class="small">Comprovante pelo WhatsApp</b><span class="tiny muted" style="display:block">O cliente recebe a mensagem com a chave Pix, envia o comprovante e a equipe confirma no painel anexando o arquivo.</span></span></label>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-o btn-sm" href="../index.html" target="_blank" rel="noopener">${ic('site')} Abrir o site</a><a class="btn btn-g btn-sm" href="../montar.html" target="_blank" rel="noopener">Fazer um pedido de teste</a></div>
    </div>
  </div>`;
  $('#cfg-natal').onchange=e=>{ d.config.natal=e.target.checked; STORE.save(); toast(e.target.checked?'Campanha de Natal ativada no site.':'Campanha de Natal desativada.'); VIEWS.site(el); };
  $$('[name="pg"]',el).forEach(r=>r.onchange=()=>{ d.config.pagamento=r.value; STORE.save(); toast(r.value==='auto'?'Pagamento: Pix automático.':'Pagamento: comprovante pelo WhatsApp.'); VIEWS.site(el); });
};
})();
