/* Site público: cabeçalho, rodapé, carrinho e seções dinâmicas */
(function(){
const {$,$$,ic,brl,esc,STORE}=U, N=NUBE;
const CART='nube-carrinho';
window.CARRINHO={
  get(){ try{return JSON.parse(localStorage.getItem(CART))||[];}catch(e){return [];} },
  set(a){ localStorage.setItem(CART,JSON.stringify(a)); CARRINHO.badge(); },
  add(it){ const a=CARRINHO.get(); it.uid=Date.now()+''+Math.floor(Math.random()*999); a.push(it); CARRINHO.set(a); },
  remove(uid){ CARRINHO.set(CARRINHO.get().filter(i=>i.uid!==uid)); },
  clear(){ CARRINHO.set([]); },
  badge(){ const n=CARRINHO.get().length; $$('.cart-btn .n').forEach(b=>{b.textContent=n;b.style.display=n?'grid':'none';}); }
};
function header(){
  return `<div class="demo-bar">Protótipo de demonstração · pedidos e pagamentos são simulados · <a href="painel/">Abrir o Painel Nube →</a></div>
  <header class="top"><div class="wrap">
    <a class="logo" href="index.html" aria-label="Nube Café"><img src="assets/img/logo.png" alt="macaron Nube · Brasília"></a>
    <nav><a href="cardapio.html">Cardápio</a><a href="montar.html">Monte seu pedido</a><a href="index.html#natal">Natal</a><a href="index.html#sobre">Sobre</a><a href="index.html#lojas">Lojas</a></nav>
    <div class="cta"><a class="btn btn-g btn-sm cart-btn" href="montar.html#resumo" aria-label="Meu pedido">${ic('presente')}<span class="hide-m">Meu pedido</span><span class="n">0</span></a>
    <a class="btn btn-p btn-sm hide-m" href="montar.html">Encomendar</a></div>
  </div></header>`;
}
function footer(){
  return `<footer class="ft"><div class="wrap">
    <div><div style="font-family:var(--serif);font-size:26px;color:#fff;margin-bottom:8px"><i>macaron</i> Nube.</div><p>A primeira confeitaria dedicada a macarons de Brasília. Confeitaria francesa com toque de brasilidade.</p></div>
    <div><h4>Encomendas</h4><p>Pedidos pelo site ou WhatsApp ${N.whats}.<br>O pagamento antecipado garante a sua data na agenda.</p></div>
    <div><h4>Lojas</h4><p>CLS 216, bloco A, loja 12 · Asa Sul<br>910 Sul · Asa Sul<br>Ter a sáb 10h–18h30 · Seg 12h–17h</p><p><a href="#" onclick="return false">${N.insta}</a> · também no iFood</p></div>
    <div class="cp">© Nube Café · Protótipo de gestão integrada apresentado por Matheus Albuquerque · Soluções tecnológicas para empresas</div>
  </div></footer>`;
}
document.addEventListener('DOMContentLoaded',()=>{
  const h=$('#hdr'); if(h) h.outerHTML=header();
  const f=$('#ftr'); if(f) f.outerHTML=footer();
  CARRINHO.badge(); U.tipInit();
  const db=STORE.get();
  // campanha de Natal ligada/desligada pelo painel
  const nt=$('#natal'); if(nt && !db.config.natal) nt.style.display='none';
  // preços "a partir de" nas categorias
  $$('[data-de]').forEach(el=>{ el.textContent='a partir de '+brl(N.price(el.dataset.de)); });
  const sb=$('#sabores'); if(sb) sb.innerHTML=N.sabores.filter(s=>!db.indisp[s.id]).map(s=>`<span>${esc(s.nome)}${s.obs?` <small>· ${esc(s.obs)}</small>`:''}</span>`).join('');
  const ct=$('#cats'); if(ct) ct.innerHTML=N.categorias.map(c=>`<a class="cat" href="montar.html#${c.id}"><img src="assets/img/${c.img}" alt="${esc(c.nome)}" loading="lazy"><div class="b"><h3>${esc(c.nome)}</h3><p>${esc(c.desc)}</p><div class="pr">a partir de ${brl(N.price(c.de))}</div></div></a>`).join('');
});
})();
