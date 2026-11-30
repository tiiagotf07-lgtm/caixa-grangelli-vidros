(() => {
'use strict';
const catalog = {
  Portas: [
    'Porta de abrir','Porta de correr','Porta de correr 2 folhas',
    'Porta de correr atrás do vão','Slide Door','Kit Stanis 6 folhas'
  ],
  Janelas: ['Janela 2 folhas','Janela 4 folhas','Janela 6 folhas'],
  Outros: ['Maxim-ar','Maxim-ar 2 folhas','Basculante','Vidro fixo']
};
const $ = id => document.getElementById(id);
const key = 'nexus_grangelli_descontos_projetos_v1';
let descontos = {};
try { descontos = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (_) { descontos = {}; }
let resultadoAtual = null;
function modelos(){ return [...(catalog[$('projTipo').value] || [])]; }
function prepararControles(){
  const modelo = $('projModelo');
  if (!document.getElementById('projDobradiça')) {
    const wrap = document.createElement('label');
    wrap.innerHTML = 'Lado das dobradiças <select class="field" id="projDobradiça"><option value="esquerda">Esquerda</option><option value="direita">Direita</option></select>';
    const wrap2 = document.createElement('label');
    wrap2.innerHTML = 'Sentido de abertura <select class="field" id="projSentido"><option value="fora">Para fora</option><option value="dentro">Para dentro</option></select>';
    modelo.parentElement.insertAdjacentElement('afterend', wrap);
    wrap.insertAdjacentElement('afterend', wrap2);
  }
}
function carregarModelos(preservar=true){
  const select=$('projModelo'), anterior=preservar?select.value:'';
  select.innerHTML=modelos().map(m=>'<option value="'+m.replace(/"/g,'&quot;')+'">'+m+'</option>').join('');
  if(modelos().includes(anterior))select.value=anterior;
  carregarDescontos();
}
function carregarDescontos(){
  const d=descontos[$('projModelo').value]||{};
  $('projDescL').value=d.largura??'';
  $('projDescA').value=d.altura??'';
  $('projStatus').textContent=d.largura!==undefined?'Descontos salvos para este modelo.':'Este modelo ainda não tem descontos cadastrados.';
}
function salvar(){
  const modelo=$('projModelo').value,l=$('projDescL').value,a=$('projDescA').value;
  if(l===''||a===''||Number(l)<0||Number(a)<0)return alert('Informe os dois descontos, em milímetros, para salvar.');
  descontos[modelo]={largura:Number(l),altura:Number(a)};
  localStorage.setItem(key,JSON.stringify(descontos));
  $('projStatus').textContent='Descontos de '+modelo+' salvos neste dispositivo.';
  calcular(false);
}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function calcular(mostrarAviso=true){
  const modelo=$('projModelo').value,d=descontos[modelo];
  const largura=Number($('projLargura').value),altura=Number($('projAltura').value),qtd=Math.max(1,Number($('projQtd').value)||1);
  if(!d){if(mostrarAviso)alert('Cadastre e salve primeiro os descontos de largura e altura deste modelo.');return;}
  if(!(largura>0&&altura>0)){if(mostrarAviso)alert('Informe largura e altura do vão em milímetros.');return;}
  const finalL=largura-d.largura,finalA=altura-d.altura;
  if(finalL<=0||finalA<=0){if(mostrarAviso)alert('Os descontos cadastrados deixam uma medida final inválida. Confira os valores.');return;}
  resultadoAtual={
    cliente:$('projCliente').value.trim(),tipo:$('projTipo').value,modelo,
    cor:$('projCor').value,espessura:$('projEspessura').value,largura,altura,
    descL:d.largura,descA:d.altura,finalL,finalA,qtd,
    dobradica:$('projDobradiça')?.value||'esquerda',sentido:$('projSentido')?.value||'fora'
  };
  $('projResultado').innerHTML='<h3 style="margin-top:0">Resultado para fabricação</h3><div class="formgrid"><div><small class="muted">Largura do vão</small><strong>'+largura+' mm</strong></div><div><small class="muted">Altura do vão</small><strong>'+altura+' mm</strong></div><div><small class="muted">Desconto na largura</small><strong>− '+d.largura+' mm</strong></div><div><small class="muted">Desconto na altura</small><strong>− '+d.altura+' mm</strong></div><div><small class="muted">Largura final</small><strong style="font-size:22px;color:#176ca7">'+finalL+' mm</strong></div><div><small class="muted">Altura final</small><strong style="font-size:22px;color:#176ca7">'+finalA+' mm</strong></div></div><p class="muted">Modelo: '+escapeHtml(modelo)+' · '+escapeHtml($('projCor').value)+' · '+escapeHtml($('projEspessura').value)+' · Quantidade: '+qtd+'</p><p class="muted" style="font-size:12px">Desenho técnico esquemático; confira ferragens e regras do sistema antes de liberar a fabricação.</p>';
}
function svgDesenho(p){
  const W=620,H=440,x=160,y=48,w=300,h=320;
  const line='#173f5c',gray='#71899b',dash='#879eae';
  const rect=(a,b,c,d,stroke=line,sw=5)=>'<rect x="'+a+'" y="'+b+'" width="'+c+'" height="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const text=(a,b,t,size=14,anchor='middle',fill=line)=>'<text x="'+a+'" y="'+b+'" font-family="Arial" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+fill+'">'+t+'</text>';
  const arrow=(a,b,c,d)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+line+'" stroke-width="3" marker-end="url(#arr)"/>';
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Elevação esquemática do projeto"><defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="'+line+'"/></marker></defs>';
  s+=text(310,22,'VISTA FRONTAL — ESQUEMÁTICA',13,'middle',gray);
  s+=rect(x,y,w,h);
  const m=p.modelo.toLowerCase();
  if(m.includes('abrir')){
    const hingeRight=p.dobradica==='direita',hx=hingeRight?x+w:x,leafX=hingeRight?x+12:x+w-12;
    s+=rect(x+8,y+8,w-16,h-16,line,2);
    s+='<line x1="'+(hingeRight?x+w-12:x+12)+'" y1="'+(y+8)+'" x2="'+(hingeRight?x+w-12:x+12)+'" y2="'+(y+h-8)+'" stroke="'+line+'" stroke-width="5"/>';
    for(let k=0;k<3;k++)s+='<circle cx="'+(hingeRight?x+w-12:x+12)+'" cy="'+(y+55+k*105)+'" r="5" fill="'+line+'"/>';
    s+='<line x1="'+(hingeRight?x+22:x+w-22)+'" y1="'+(y+h/2)+'" x2="'+(hingeRight?x+34:x+w-34)+'" y2="'+(y+h/2)+'" stroke="'+line+'" stroke-width="5"/>';
    s+='<path d="'+(hingeRight?'M '+(hx-2)+' '+(y+12)+' Q '+(hx+(p.sentido==='fora'?-130:130))+' '+(y+h/2)+' '+(hx-2)+' '+(y+h-12):'M '+(hx+2)+' '+(y+12)+' Q '+(hx+(p.sentido==='fora'?130:-130))+' '+(y+h/2)+' '+(hx+2)+' '+(y+h-12))+'" fill="none" stroke="'+dash+'" stroke-width="2" stroke-dasharray="7 6"/>';
    s+=text(310,390,'DOBRADIÇAS: '+(hingeRight?'DIREITA':'ESQUERDA')+' · ABERTURA: '+(p.sentido==='fora'?'PARA FORA':'PARA DENTRO'),12);
  }else if(m.includes('correr')||m.includes('slide')||m.includes('stanis')){
    let n=m.includes('6 folhas')?6:(m.includes('2 folhas')?2:2);
    for(let i=1;i<n;i++)s+='<line x1="'+(x+w*i/n)+'" y1="'+(y+5)+'" x2="'+(x+w*i/n)+'" y2="'+(y+h-5)+'" stroke="'+line+'" stroke-width="3"/>';
    for(let i=0;i<n;i++)s+=arrow(x+w*(i+.5)/n,y+h*.56,x+w*(i+.5)/n+(i%2? -28:28),y+h*.56);
    s+=text(310,390,n+' FOLHAS · SETAS INDICAM DESLOCAMENTO',12);
  }else if(m.includes('janela')){
    const n=m.includes('6 folhas')?6:(m.includes('4 folhas')?4:2);
    for(let i=1;i<n;i++)s+='<line x1="'+(x+w*i/n)+'" y1="'+(y+5)+'" x2="'+(x+w*i/n)+'" y2="'+(y+h-5)+'" stroke="'+line+'" stroke-width="3"/>';
    for(let i=0;i<n;i++)s+=text(x+w*(i+.5)/n,y+h*.53,(n===4&&(i===0||i===3))?'F':'M',20);
    for(let i=1;i<n-1;i++)s+=arrow(x+w*(i+.5)/n,y+h*.72,x+w*(i+.5)/n+(i%2? -20:20),y+h*.72);
    s+=text(310,390,n+' FOLHAS · F = FIXO · M = MÓVEL',12);
  }else if(m.includes('maxim')){
    s+='<line x1="'+(x+8)+'" y1="'+(y+h*.55)+'" x2="'+(x+w-8)+'" y2="'+(y+h*.55)+'" stroke="'+line+'" stroke-width="3"/>';
    s+='<path d="M '+(x+25)+' '+(y+30)+' L '+(x+w/2)+' '+(y+h*.48)+' L '+(x+w-25)+' '+(y+30)+'" fill="none" stroke="'+dash+'" stroke-width="3" stroke-dasharray="8 6"/>';
    s+=arrow(x+w/2,y+h*.48,x+w/2,y+h*.26);
    s+=text(310,390,'FOLHA PROJETANTE — MOVIMENTO INDICATIVO',12);
  }else if(m.includes('basculante')){
    s+='<line x1="'+(x+8)+'" y1="'+(y+h/2)+'" x2="'+(x+w-8)+'" y2="'+(y+h/2)+'" stroke="'+line+'" stroke-width="3"/>';
    s+='<path d="M '+(x+20)+' '+(y+25)+' L '+(x+w/2)+' '+(y+h/2)+' L '+(x+w-20)+' '+(y+25)+'" fill="none" stroke="'+dash+'" stroke-width="3" stroke-dasharray="8 6"/>';
    s+=arrow(x+w/2,y+h/2,x+w/2,y+h*.28);
    s+=text(310,390,'ABERTURA BASCULANTE — ESQUEMÁTICA',12);
  }else{
    s+=text(310,210,'PAINEL FIXO',20);
    s+=text(310,390,'SEM INDICAÇÃO DE MOVIMENTO',12);
  }
  s+='<line x1="'+x+'" y1="'+(y-18)+'" x2="'+(x+w)+'" y2="'+(y-18)+'" stroke="'+gray+'" stroke-width="1.5"/><line x1="'+x+'" y1="'+(y-25)+'" x2="'+x+'" y2="'+(y-10)+'" stroke="'+gray+'"/><line x1="'+(x+w)+'" y1="'+(y-25)+'" x2="'+(x+w)+'" y2="'+(y-10)+'" stroke="'+gray+'"/>';
  s+=text(310,y-25,p.finalL+' mm',13);
  s+='<line x1="'+(x+w+25)+'" y1="'+y+'" x2="'+(x+w+25)+'" y2="'+(y+h)+'" stroke="'+gray+'" stroke-width="1.5"/><line x1="'+(x+w+18)+'" y1="'+y+'" x2="'+(x+w+32)+'" y2="'+y+'" stroke="'+gray+'"/><line x1="'+(x+w+18)+'" y1="'+(y+h)+'" x2="'+(x+w+32)+'" y2="'+(y+h)+'" stroke="'+gray+'"/>';
  s+=text(x+w+42,y+h/2,p.finalA+' mm',13,'start');
  s+='</svg>';return s;
}
function imprimir(){
  if(!resultadoAtual)calcular();if(!resultadoAtual)return;
  const p=resultadoAtual,w=window.open('','_blank');if(!w)return alert('Permita a abertura de pop-ups para gerar o PDF.');
  const svg=svgDesenho(p);
  w.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Projeto técnico - '+escapeHtml(p.modelo)+'</title><style>@page{size:A4;margin:14mm}body{font:13px Arial;color:#17364f;margin:0}h1{font-size:20px;color:#176ca7;margin:0 0 6px}.sub{color:#607d91;font-size:11px;margin-bottom:18px}.meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;border:1px solid #b8cad6;padding:12px}.meta div{padding:3px}.meta b{display:inline-block;min-width:112px}.measures{border-collapse:collapse;width:100%;margin:16px 0}.measures th,.measures td{border:1px solid #9bb4c5;padding:8px;text-align:left}.drawing{border:1px solid #9bb4c5;padding:12px;margin-top:10px}.drawing svg{width:100%;max-height:430px}.note{font-size:10px;color:#526b7b;margin-top:16px}.actions{margin-top:14px}@media print{.actions{display:none}}</style></head><body><h1>GRANGELLI VIDROS — PROJETO TÉCNICO</h1><div class="sub">REFERÊNCIA DE TIPOLOGIA: CATÁLOGOS TÉCNICOS PÚBLICOS · DESENHO ESQUEMÁTICO, NÃO EM ESCALA</div><div class="meta"><div><b>Cliente:</b> '+escapeHtml(p.cliente||'Não informado')+'</div><div><b>Categoria:</b> '+escapeHtml(p.tipo)+'</div><div><b>Modelo:</b> '+escapeHtml(p.modelo)+'</div><div><b>Quantidade:</b> '+p.qtd+'</div><div><b>Vidro:</b> '+escapeHtml(p.cor)+'</div><div><b>Espessura:</b> '+escapeHtml(p.espessura)+'</div></div><table class="measures"><tr><th>Medida</th><th>Vão</th><th>Desconto salvo</th><th>Medida calculada</th></tr><tr><td>Largura</td><td>'+p.largura+' mm</td><td>'+p.descL+' mm</td><td><b>'+p.finalL+' mm</b></td></tr><tr><td>Altura</td><td>'+p.altura+' mm</td><td>'+p.descA+' mm</td><td><b>'+p.finalA+' mm</b></td></tr></table><h3>Elevação e sentido de movimento</h3><div class="drawing">'+svg+'</div><p class="note">Descontos aplicados conforme cadastro manual da Grangelli neste dispositivo. O desenho representa a tipologia e o movimento de forma esquemática; não substitui projeto executivo, detalhamento de ferragens ou conferência das especificações do fabricante/linha. Validar todas as medidas antes de liberar a fabricação.</p><div class="actions"><button onclick="window.print()">Imprimir / Salvar em PDF</button></div><script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script></body></html>');
  w.document.close();
}
$('projTipo').addEventListener('change',()=>carregarModelos(false));
$('projModelo').addEventListener('change',carregarDescontos);
$('projSalvarDesc').addEventListener('click',salvar);
$('projCalcular').addEventListener('click',()=>calcular(true));
$('projPdf').addEventListener('click',imprimir);
prepararControles();carregarModelos(false);
})();