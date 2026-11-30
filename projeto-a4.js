(() => {
  const $ = id => document.getElementById(id);
  const host = $('projetos');
  if (!host || $('projPuxadorEntreFuros')) return;
  const extra = document.createElement('div');
  extra.className = 'card';
  extra.style.marginTop = '14px';
  extra.innerHTML = '<h3>Modelo de fabricação · Porta de abrir / Kit AL</h3><div class="formgrid"><label>Distância entre furos do puxador (mm)<input class="field" id="projPuxadorEntreFuros" type="number" min="1" step="1" value="300"></label><label>Cota vertical padrão da fechadura (mm)<input class="field" value="1050" readonly></label></div><p class="muted">A folha de impressão segue o padrão A4 aprovado: recorte retangular voltado para dentro do vidro, puxador editável e cota vertical padrão de 1.050 mm.</p>';
  const actions = $('projImprimir').parentElement;
  actions.after(extra);
  $('projImprimir').addEventListener('click', e => {
    if ($('projTipo').value !== 'porta-abrir') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const width = Number($('projLargura').value);
    const height = Number($('projAltura').value);
    const pull = Number($('projPuxadorEntreFuros').value);
    if (!(width > 0 && height > 0 && pull > 0)) return alert('Confira as medidas e a distância entre furos do puxador.');
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const svg = '<svg viewBox="0 0 700 650" xmlns="http://www.w3.org/2000/svg"><defs><marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8" fill="none" stroke="#243746" stroke-width="1"/></marker></defs><path d="M180 65H505V260H455V315H505V585H180Z" fill="#e9f5fb" stroke="#172f42" stroke-width="4"/><path d="M505 260H455V315H505" fill="none" stroke="#172f42" stroke-width="4"/><circle cx="342" cy="245" r="7" fill="white" stroke="#172f42" stroke-width="3"/><circle cx="342" cy="'+(245+pull)+'" r="7" fill="white" stroke="#172f42" stroke-width="3"/><path d="M342 245V'+(245+pull)+'" stroke="#2878b8" stroke-width="3"/><path d="M550 65V585M540 65H560M540 585H560" stroke="#243746" fill="none"/><text x="570" y="330" font-size="18" fill="#172f42" transform="rotate(90 570 330)" text-anchor="middle">ALTURA DO VIDRO: '+height+' mm</text><path d="M180 615H505M180 605V625M505 605V625" stroke="#243746" fill="none"/><text x="342" y="642" text-anchor="middle" font-size="18" fill="#172f42">LARGURA DO VIDRO: '+width+' mm</text><path d="M365 245V'+(245+pull)+'" stroke="#2878b8" stroke-width="1.5"/><text x="365" y="'+(250+pull/2)+'" font-size="17" fill="#172f42">Entre furos '+pull+' mm</text><path d="M125 315H150M125 65V315M125 65H150" stroke="#243746" fill="none"/><text x="105" y="190" text-anchor="middle" font-size="17" fill="#172f42" transform="rotate(-90 105 190)">1.050 mm · padrão</text><text x="480" y="235" text-anchor="end" font-size="15" fill="#172f42">Recorte da fechadura</text><text x="480" y="253" text-anchor="end" font-size="15" fill="#172f42">para dentro do vidro</text></svg>';
    const w = window.open('', '_blank');
    if (!w) return alert('Permita a abertura de janela para gerar o PDF.');
    w.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Projeto porta de abrir - Grangelli</title><style>@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{font:10pt Arial;color:#172f42;margin:0}.head{border-bottom:2px solid #2878b8;padding-bottom:8px}h1{font-size:18pt;margin:0 0 4px}.sub{font-size:9pt;color:#526b7b}.drawing{width:100%;height:195mm;display:flex;align-items:center;justify-content:center}.drawing svg{width:100%;height:100%;max-height:190mm}table{border-collapse:collapse;width:100%;font-size:9pt}td,th{border:1px solid #9bb8ca;padding:6px;text-align:left}th{background:#eef6fb}.foot{font-size:8pt;color:#526b7b;margin-top:7px}</style></head><body><div class="head"><h1>GRANGELLI VIDROS</h1><div class="sub">PROJETO TÉCNICO · PORTA DE ABRIR · KIT AL · FOLHA A4</div></div><div class="drawing">'+svg+'</div><table><tr><th>Modelo</th><td>Porta de abrir · Kit AL</td><th>Espessura</th><td>'+esc($('projEspessura').value)+' mm</td></tr><tr><th>Cor</th><td>'+esc($('projCor').value)+'</td><th>Puxador entre furos</th><td>'+pull+' mm</td></tr><tr><th>Cota vertical padrão</th><td>1.050 mm</td><th>Recorte da fechadura</th><td>Retangular, voltado para dentro</td></tr><tr><th>Vão informado</th><td>'+esc($('projLargura').value)+' × '+esc($('projAltura').value)+' mm</td><th>Referência técnica</th><td>'+esc($('projReferencia').value || 'A confirmar')+'</td></tr></table><p class="foot">Desenho de conferência baseado no croqui aprovado. Não contém dimensões completas dos recortes nem diâmetros de todos os furos; confirmar a ficha técnica da ferragem antes da têmpera.</p><script>window.onload=()=>window.print()<\\/script></body></html>');
    w.document.close();
  }, true);
})();