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
    $('orcAlturaText').textContent=m==='linear'?'Comprimento':'Altura';
    altura.placeholder=m==='linear'?'Informe somente o comprimento':'Altura';
    // Metro quadrado e perímetro precisam de largura e altura.
    // Metro linear usa o campo Altura como Comprimento.
    // Apenas preço manual bloqueia os campos de medida.
    largura.disabled=manual;
    altura.disabled=manual;
    largura.readOnly=manual;
    altura.readOnly=manual;
    if(!manual){ largura.disabled=false; altura.disabled=false; largura.readOnly=false; altura.readOnly=false; }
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
    const cpf=escapeHtml($('orcCpf').value||'Não informado');
    const endereco=escapeHtml($('orcEndereco').value||'Não informado');
    const obs=escapeHtml($('orcObs').value||'—');
    const statusPagamento=escapeHtml($('orcStatusPagamento')?.value||'Não pago');
    const pagamento=escapeHtml($('orcPagamento')?.value||'A combinar');
    const instalacao=$('orcDataInstalacao')?.value||'';
    const dataBR=v=>v?new Date(v+'T12:00:00').toLocaleDateString('pt-BR'):'A combinar';
    const rows=itens.map(x=>'<tr><td>'+escapeHtml(x.descricao)+'</td><td>'+escapeHtml(x.medidas)+'</td><td>'+x.qtd+'</td><td>'+money(x.preco)+'</td></tr>').join('');
    const total=money(itens.reduce((s,x)=>s+x.preco,0));
    const numero='ORC-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+String(Date.now()).slice(-4);
    const w=window.open('','_blank');
    if(!w){alert('Permita a abertura de janelas para imprimir.');return;}
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Orçamento - Granguelli Vidros</title>
    <style>
      @page{size:A4;margin:16mm}*{box-sizing:border-box}
      body{font:13px Arial,sans-serif;color:#17364f;margin:0}
      .cabecalho{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #55a8df;padding:0 0 14px;margin-bottom:20px}
      .marca{font-size:27px;font-weight:800;letter-spacing:.5px;color:#176da8;line-height:1.1}
      .marca small{display:block;font-size:11px;letter-spacing:3px;color:#5799c5;margin-top:5px}
      .predios{width:112px;height:78px;display:block}
      .numero{text-align:right;font-size:11px;color:#55748c;margin-top:2px}
      h2{font-size:19px;color:#176da8;margin:0 0 14px}
      .dados{display:grid;grid-template-columns:1fr 1fr;gap:8px 22px;padding:12px;background:#f0f8fd;border:1px solid #d1e7f5;border-radius:8px}
      .dados p{margin:0;line-height:1.55}.secao{margin-top:18px;font-weight:bold;color:#176da8}
      table{width:100%;border-collapse:collapse;margin-top:8px}th{background:#eaf5fc;color:#245b7d}
      th,td{text-align:left;padding:10px 8px;border-bottom:1px solid #d5e8f4}
      .total{text-align:right;font-size:22px;font-weight:bold;color:#176da8;margin-top:20px}
      .condicoes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
      .condicoes div{padding:12px;background:#f5faff;border:1px solid #d5e8f4;border-radius:7px}
      .obs{white-space:pre-wrap;line-height:1.5}.rodape{margin-top:28px;padding-top:10px;border-top:1px solid #d5e8f4;color:#6a879b;font-size:10px;text-align:center}
      @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
    </style></head><body>
    <header class="cabecalho">
      <div class="marca">GRANGUELLI VIDROS<small>VIDRAÇARIA</small></div>
      <div><svg class="predios" viewBox="0 0 140 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Desenho de prédios"><path d="M8 86V40h30v46M42 86V16h36v70M82 86V31h27v55M113 86V49h19v37" fill="#d8efff" stroke="#247db6" stroke-width="3"/><path d="M17 50h8m-8 12h8m-8 12h8M52 29h8m8 0h8M52 43h8m8 0h8M52 57h8m8 0h8M52 71h8m8 0h8M90 43h8m-8 13h8m23 3h5m-5 12h5" stroke="#247db6" stroke-width="3" stroke-linecap="round"/><path d="M4 87h132" stroke="#247db6" stroke-width="4" stroke-linecap="round"/></svg><div class="numero">${numero}</div></div>
    </header>
    <h2>ORÇAMENTO</h2>
    <div class="dados">
      <p><b>Cliente:</b> ${cliente}</p><p><b>Contato:</b> ${contato}</p>
      <p><b>CPF:</b> ${cpf}</p><p><b>Endereço:</b> ${endereco}</p>
    </div>
    <div class="secao">ITENS DO ORÇAMENTO</div>
    <table><thead><tr><th>Descrição</th><th>Medidas</th><th>Qtd.</th><th>Valor</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="total">TOTAL: ${total}</div>
    <div class="secao">PAGAMENTO E PRAZOS</div>
    <div class="condicoes">
      <div><b>Situação do pagamento</b><br>${statusPagamento}</div>
      <div><b>Forma de pagamento</b><br>${pagamento}</div>
      <div><b>Instalação prevista</b><br>${dataBR(instalacao)}</div>
    </div>
    <div class="secao">OBSERVAÇÕES</div><p class="obs">${obs}</p>
    <div class="rodape">GRANGUELLI VIDROS · Orçamento sujeito à confirmação das medidas e condições combinadas.</div>
    </body></html>`);
    w.document.close();w.focus();w.print();
  });

  // Formata telefone brasileiro enquanto o usuário digita, preservando DDD editável.
  $('orcContato').addEventListener('input',e=>{
    const d=e.target.value.replace(/\D/g,'').slice(0,11);
    if(!d){e.target.value='';return;}
    const ddd=d.slice(0,2), resto=d.slice(2);
    e.target.value='('+ddd+') '+(resto.length>4
      ? resto.slice(0,resto.length>8?5:4)+'-'+resto.slice(resto.length>8?5:4)
      : resto);
  });
  // Pedido de orçamento: busca com seleção múltipla e etiquetas removíveis.
  const servicosPedido=['Box','Espelho','Sacada','Guarda-corpo','Corrimão','Vidro comum','Vidro temperado','Meio esquadria'];
  let servicosSelecionados=[];
  function renderPedidoServicos(){
    const busca=($('pedidoBuscaServico').value||'').trim().toLocaleLowerCase('pt-BR');
    const resultados=servicosPedido.filter(s=>s.toLocaleLowerCase('pt-BR').includes(busca));
    $('pedidoResultados').innerHTML=resultados.map(s=>{
      const marcado=servicosSelecionados.includes(s);
      return '<button type="button" data-servico="'+escapeHtml(s)+'" style="'+(marcado?'background:#2f83c5;color:white;border-color:#2f83c5;':'')+'">'+(marcado?'✓ ':'＋ ')+escapeHtml(s)+'</button>';
    }).join('')||'<span class="muted">Nenhum serviço encontrado.</span>';
    $('pedidoSelecionados').innerHTML=servicosSelecionados.length
      ? servicosSelecionados.map(s=>'<button type="button" data-remover-servico="'+escapeHtml(s)+'" class="primary">'+escapeHtml(s)+' ×</button>').join('')
      : '<span class="muted">Nenhum serviço selecionado.</span>';
    $('pedidoResultados').querySelectorAll('[data-servico]').forEach(b=>b.addEventListener('click',()=>{
      const s=b.getAttribute('data-servico');
      servicosSelecionados=servicosSelecionados.includes(s)?servicosSelecionados.filter(x=>x!==s):[...servicosSelecionados,s];
      renderPedidoServicos();
    }));
    $('pedidoSelecionados').querySelectorAll('[data-remover-servico]').forEach(b=>b.addEventListener('click',()=>{
      servicosSelecionados=servicosSelecionados.filter(x=>x!==b.getAttribute('data-remover-servico'));
      renderPedidoServicos();
    }));
  }
  function formatarTelefone(campo){
    const d=campo.value.replace(/\D/g,'').slice(0,11);
    if(!d){campo.value='';return;}
    const ddd=d.slice(0,2), resto=d.slice(2);
    campo.value='('+ddd+') '+(resto.length>4
      ? resto.slice(0,resto.length>8?5:4)+'-'+resto.slice(resto.length>8?5:4)
      : resto);
  }
  $('pedidoBuscaServico').addEventListener('input',renderPedidoServicos);
  $('pedidoTelefone').addEventListener('input',e=>formatarTelefone(e.target));
  $('pedidoUsarNoOrcamento').addEventListener('click',()=>{
    const nome=$('pedidoCliente').value.trim();
    if(!nome){alert('Informe o nome do cliente no pedido.');$('pedidoCliente').focus();return;}
    if(!servicosSelecionados.length){alert('Selecione pelo menos um serviço.');$('pedidoBuscaServico').focus();return;}
    $('orcCliente').value=nome;
    $('orcContato').value=$('pedidoTelefone').value;
    $('orcEndereco').value=$('pedidoEndereco').value;
    $('orcDescricao').value=servicosSelecionados.join(', ');
    $('orcDescricao').focus();
    alert('Dados do cliente e serviços enviados para os campos do pedido de compra. Confira as medidas e os valores antes de imprimir.');
  });
  $('pedidoLimpar').addEventListener('click',()=>{
    $('pedidoCliente').value='';$('pedidoTelefone').value='';$('pedidoEndereco').value='';
    $('pedidoBuscaServico').value='';servicosSelecionados=[];renderPedidoServicos();
  });

  // Gera uma ficha de medição independente para o profissional levar ao local.
  const pedidoAcoes=$('pedidoLimpar').parentElement;
  const pedidoImprimir=document.createElement('button');
  pedidoImprimir.type='button';
  pedidoImprimir.className='primary';
  pedidoImprimir.textContent='Imprimir ficha de medição';
  pedidoAcoes.appendChild(pedidoImprimir);
  pedidoImprimir.addEventListener('click',()=>{
    const cliente=$('pedidoCliente').value.trim();
    const telefone=$('pedidoTelefone').value.trim();
    const endereco=$('pedidoEndereco').value.trim();
    if(!cliente){alert('Informe o nome do cliente antes de imprimir.');$('pedidoCliente').focus();return;}
    if(!servicosSelecionados.length){alert('Selecione pelo menos um serviço antes de imprimir.');$('pedidoBuscaServico').focus();return;}
    const w=window.open('','_blank');
    if(!w){alert('Permita a abertura de janelas para imprimir a ficha de medição.');return;}
    const servicos=servicosSelecionados.map(s=>'<span class="servico">'+escapeHtml(s)+'</span>').join('');
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Ficha de medição - Grangelli Vidros</title>
    <style>
      @page{size:A4;margin:13mm}*{box-sizing:border-box}
      html,body{margin:0;min-height:100%;background:#fff}
      body{font:12px Arial,sans-serif;color:#17364f}
      .cabecalho{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #55a8df;padding:0 0 10px;margin-bottom:12px}
      .marca{font-size:25px;font-weight:800;letter-spacing:.5px;color:#176da8;line-height:1.1}
      .marca small{display:block;font-size:10px;letter-spacing:3px;color:#5799c5;margin-top:4px}
      .predios{width:82px;height:56px;display:block}
      .dados{display:grid;grid-template-columns:1fr 1fr;gap:5px 18px;padding:9px 11px;background:#f0f8fd;border:1px solid #d1e7f5;border-radius:6px}
      .dados p{margin:0;line-height:1.45}.wide{grid-column:1/-1}
      .rotulo{font-weight:bold;color:#176da8}
      .servicos{margin-top:9px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
      .servico{display:inline-block;border:1px solid #9ccbe8;border-radius:14px;padding:4px 9px;background:#f5fbff;font-size:11px}
      .titulo-servicos{font-size:11px;font-weight:bold;color:#176da8;margin-top:9px}
      .especificacoes{margin-top:12px;padding:9px 10px;border:1px solid #b9d8eb;border-radius:6px}
      .grupo-opcoes{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:6px}
      .opcao{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#17364f}
      .quadrado{display:inline-block;width:13px;height:13px;border:1.4px solid #244b63;background:#fff;vertical-align:middle;flex:none}
      .subtitulo{font-size:11px;font-weight:bold;color:#176da8;margin-top:8px}
      @media print{html,body{height:100%;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
    </style></head><body>
    <header class="cabecalho">
      <div class="marca">GRANGELLI VIDROS<small>VIDRAÇARIA</small></div>
      <svg class="predios" viewBox="0 0 140 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Símbolo da vidraçaria"><path d="M8 86V40h30v46M42 86V16h36v70M82 86V31h27v55M113 86V49h19v37" fill="#d8efff" stroke="#247db6" stroke-width="3"/><path d="M17 50h8m-8 12h8m-8 12h8M52 29h8m8 0h8M52 43h8m8 0h8M52 57h8m8 0h8M52 71h8m8 0h8M90 43h8m-8 13h8m23 3h5m-5 12h5" stroke="#247db6" stroke-width="3" stroke-linecap="round"/><path d="M4 87h132" stroke="#247db6" stroke-width="4" stroke-linecap="round"/></svg>
    </header>
    <div class="dados">
      <p><span class="rotulo">Cliente:</span> ${escapeHtml(cliente)}</p>
      <p><span class="rotulo">Telefone:</span> ${escapeHtml(telefone||'Não informado')}</p>
      <p class="wide"><span class="rotulo">Endereço:</span> ${escapeHtml(endereco||'Não informado')}</p>
    </div>
    <div class="titulo-servicos">SERVIÇOS SOLICITADOS</div>
    <div class="servicos">${servicos}</div>
    <section class="especificacoes">
      <div class="subtitulo">ESPESSURA DO VIDRO</div>
      <div class="grupo-opcoes">
        <span class="opcao"><i class="quadrado"></i> 8 mm</span>
        <span class="opcao"><i class="quadrado"></i> 10 mm</span>
        <span class="opcao"><i class="quadrado"></i> 12 mm</span>
      </div>
      <div class="subtitulo">COR / ACABAMENTO DO VIDRO</div>
      <div class="grupo-opcoes">
        <span class="opcao"><i class="quadrado"></i> Fumê</span>
        <span class="opcao"><i class="quadrado"></i> Verde</span>
        <span class="opcao"><i class="quadrado"></i> Incolor</span>
        <span class="opcao"><i class="quadrado"></i> Bronze</span>
        <span class="opcao"><i class="quadrado"></i> Jateado</span>
        <span class="opcao"><i class="quadrado"></i> Película</span>
      </div>
      <div class="subtitulo">COR DO PERFIL DE ALUMÍNIO</div>
      <div class="grupo-opcoes">
        <span class="opcao"><i class="quadrado"></i> Branco</span>
        <span class="opcao"><i class="quadrado"></i> Preto</span>
        <span class="opcao"><i class="quadrado"></i> Cinza</span>
        <span class="opcao"><i class="quadrado"></i> Cromado</span>
        <span class="opcao"><i class="quadrado"></i> Rosé</span>
        <span class="opcao"><i class="quadrado"></i> Dourado</span>
      </div>
    </section>
    </body></html>`);
    w.document.close();w.focus();w.print();
  });
  renderPedidoServicos();
  atualizarCamposMedida();
})();