(function(){
  const $=id=>document.getElementById(id);
  const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  // Aceita medidas digitadas no padrão brasileiro: 2.000 = 2000; 2.000,5 = 2000.5.
  function numeroBR(id){
    const bruto=String($(id).value||'').trim().replace(/\s/g,'');
    if(!bruto) return 0;
    const normalizado=bruto.includes(',')
      ? bruto.replace(/\./g,'').replace(',','.')
      : bruto.replace(/\.(?=\d{3}(?:\D|$))/g,'');
    const n=Number(normalizado);
    if(!Number.isFinite(n)) throw new Error('Confira o número informado em '+id+'.');
    return n;
  }
  let itens=[];
  window.getOrcamentoAtual=()=>({itens:itens.map(x=>({...x})),total:itens.reduce((s,x)=>s+Number(x.preco||0),0)});
  function calcular(){
    const metodo=$('orcMetodo').value;
    const qtd=Math.max(1,Number($('orcQtd').value)||1);
    const unidade=$('orcUnidade').value;
    let base=0,descricaoBase='';
    try{
      if(metodo==='m2'){base=calcularAreaM2(numeroBR('orcLargura'),numeroBR('orcAltura'),qtd,unidade);descricaoBase='m²';}
      else if(metodo==='linear'){base=calcularMetroLinear(numeroBR('orcAltura'),qtd,unidade);descricaoBase='m linear';}
      else if(metodo==='perimetro'){base=calcularPerimetroLinear(numeroBR('orcLargura'),numeroBR('orcAltura'),qtd,unidade);descricaoBase='m linear';}
      else {base=numeroBR('orcManual');descricaoBase='manual';}
    }catch(e){throw e;}
    const preco=metodo==='manual'?base:base*numeroBR('orcPreco');
    return {base,descricaoBase,preco,qtd,metodo};
  }
  function render(){
    $('orcItens').innerHTML=itens.map((x,i)=>'<tr><td>'+escapeHtml(x.descricao)+'</td><td>'+escapeHtml(x.medidas)+'</td><td>'+x.qtd+'</td><td>'+x.base.toLocaleString('pt-BR',{maximumFractionDigits:3})+' '+x.unidadeBase+'</td><td>'+money(x.preco)+'</td><td><button data-remove="'+i+'">Excluir</button></td></tr>').join('')||'<tr><td colspan="6" class="muted">Nenhum item adicionado.</td></tr>';
    $('orcTotal').textContent=money(itens.reduce((s,x)=>s+x.preco,0));
    $('orcItens').querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{itens.splice(Number(b.dataset.remove),1);render()}));
  }
  function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function atualizarCamposMedida(){
    const m=$('orcMetodo').value;
    const largura=$('orcLargura');
    const altura=$('orcAltura');
    const manual=m==='manual';
    $('orcLarguraWrap').style.display=(m==='linear'||manual)?'none':'';
    // Atualiza somente o texto do rótulo; não substitui o input filho.
    $('orcAlturaLabel').firstChild.nodeValue=m==='linear'?'Comprimento':'Altura';
    altura.placeholder=m==='linear'?'Informe somente o comprimento':'Altura';
    // Metro quadrado e perímetro precisam de largura e altura.
    // Metro linear usa o campo Altura como Comprimento.
    // Apenas preço manual bloqueia os campos de medida.
    largura.disabled=manual;
    altura.disabled=manual;
    largura.readOnly=manual;
    altura.readOnly=manual;
    largura.removeAttribute('disabled');
    altura.removeAttribute('disabled');
    largura.disabled=manual;
    altura.disabled=manual;
    $('orcPreco').disabled=manual;
    $('orcManual').disabled=!manual;
    largura.setAttribute('aria-disabled',String(manual));
    altura.setAttribute('aria-disabled',String(manual));
  }
  $('orcMetodo').addEventListener('change',atualizarCamposMedida);
  $('orcAdicionar').addEventListener('click',()=>{
    const descricao=$('orcDescricao').value.trim();
    if(!descricao){alert('Informe a descrição do serviço.');return;}
    try{
      const c=calcular();
      if(c.preco<0||!Number.isFinite(c.preco)){alert('Confira os valores informados.');return;}
      const metodoAtual=$('orcMetodo').value;
      const medidas=metodoAtual==='manual'?'Não informadas':metodoAtual==='linear'
        ? $('orcAltura').value+' '+$('orcUnidade').value
        : $('orcLargura').value+' × '+$('orcAltura').value+' '+$('orcUnidade').value;
      itens.push({descricao,medidas,qtd:c.qtd,base:c.base,preco:c.preco,unidadeBase:c.descricaoBase});
      $('orcDescricao').value='';render();
    }catch(e){alert(e.message||'Confira as medidas.');}
  });
  $('orcLimpar').addEventListener('click',()=>{if(confirm('Limpar todos os itens deste rascunho?')){itens=[];render();}});
  $('orcImprimir').addEventListener('click',()=>{
    if(!itens.length){alert('Adicione pelo menos um item.');return;}
    const cliente=escapeHtml($('orcCliente').value||'Não informado');
    const contato=escapeHtml($('orcContato').value||'Não informado');
    const obs=escapeHtml($('orcObs').value||'—');
    const rows=itens.map(x=>'<tr><td>'+escapeHtml(x.descricao)+'</td><td>'+x.qtd+'</td><td>'+money(x.preco)+'</td></tr>').join('');
    const total=money(itens.reduce((s,x)=>s+x.preco,0));
    const w=window.open('','_blank');
    if(!w){alert('Permita a abertura de janelas para imprimir.');return;}
    w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Orçamento - Grangelli Vidros</title><style>body{font:15px Arial;color:#17364f;margin:32px}h1{color:#2878b8}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{text-align:left;padding:12px;border-bottom:1px solid #c9e2f4}.total{text-align:right;font-size:22px;font-weight:bold;margin-top:24px}.muted{color:#55748c}</style><h1>GRANGELLI VIDROS</h1><h2>Orçamento</h2><p><b>Cliente:</b> '+cliente+'<br><b>Contato:</b> '+contato+'</p><table><thead><tr><th>Descrição</th><th>Qtd.</th><th>Valor</th></tr></thead><tbody>'+rows+'</tbody></table><p class="total">Total: '+total+'</p><p><b>Observações:</b> '+obs+'</p><p class="muted">Documento de orçamento. Valores sujeitos à confirmação.</p></html>');
    w.document.close();w.focus();w.print();
  });
  atualizarCamposMedida();
})();