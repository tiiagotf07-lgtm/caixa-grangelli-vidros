(() => {
'use strict';
const section=document.getElementById('projetos');
if(!section)return;
const $=id=>document.getElementById(id);
const catalog=[
 {group:'Portas',items:['Porta de abrir','Porta de correr','Porta de correr 2 folhas','Porta de correr atrás do vão','Slide Door','Kit Stanis 6 folhas']},
 {group:'Janelas',items:['Janela 2 folhas','Janela 4 folhas','Janela 6 folhas']},
 {group:'Projetos especiais',items:['Maxim-ar','Maxim-ar 2 folhas','Basculante','Vidro fixo']}
];
const all=catalog.flatMap(g=>g.items);
const storeKey='nexus_grangelli_projetos_v2';
let discounts={},current=null,activeGroup='Portas';
try{discounts=JSON.parse(localStorage.getItem(storeKey)||'{}')||{};if(!Object.keys(discounts).length){const legacy=JSON.parse(localStorage.getItem('nexus_grangelli_descontos_projetos_v1')||'{}')||{};Object.entries(legacy).forEach(([name,d])=>{discounts[name]={width:Number(d.largura??d.width??0),height:Number(d.altura??d.height??0)}});if(Object.keys(discounts).length)localStorage.setItem(storeKey,JSON.stringify(discounts));}}catch(_){}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const field=(label,id,type='text',placeholder='')=>'<label class="p-field">'+label+'<input class="field" id="'+id+'" type="'+type+'" placeholder="'+placeholder+'"></label>';
const select=(label,id,opts)=>'<label class="p-field">'+label+'<select class="field" id="'+id+'">'+opts.map(x=>'<option>'+x+'</option>').join('')+'</select></label>';
section.innerHTML=`
<style>
#projetos .p-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
#projetos .p-head h2{margin:0;font-size:24px}#projetos .p-kicker{font-size:11px;letter-spacing:1.6px;color:#2878b8;font-weight:800}
#projetos .p-layout{display:grid;grid-template-columns:235px minmax(0,1fr);gap:14px}
#projetos .p-side,#projetos .p-panel{background:rgba(255,255,255,.86);border:1px solid var(--line);border-radius:14px;padding:15px;min-width:0}
#projetos .p-group{width:100%;text-align:left;margin:4px 0;background:transparent}.p-group.selected{background:#2878b8!important;color:white!important}
#projetos .p-models{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:9px;margin:12px 0}
#projetos .p-model{min-height:76px;text-align:left;background:#f4faff;border:1px solid #c9e2f4;color:#17364f}
#projetos .p-model.selected{border:2px solid #2878b8;background:#e5f3ff}
#projetos .p-model small{display:block;color:#55748c;margin-top:5px}
#projetos .p-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#projetos .p-field{display:block;font-size:12px;color:#55748c;font-weight:650}
#projetos .p-field .field{margin-top:5px}
#projetos .p-section{border-top:1px solid var(--line);padding-top:14px;margin-top:16px}
#projetos .p-result{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#projetos .p-value{padding:12px;border-radius:10px;background:#edf7ff;border:1px solid #c9e2f4}
#projetos .p-value small{display:block;color:#55748c}#projetos .p-value strong{font-size:21px;color:#176ca7}
#projetos .p-drawing{background:white;border:1px solid #c9e2f4;border-radius:12px;padding:8px;overflow:hidden}
#projetos .p-drawing svg{width:100%;height:auto;max-height:330px}
#projetos .p-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
#projetos .p-actions button{flex:1}
#projetos .p-help{font-size:12px;color:#55748c;line-height:1.5}
@media(max-width:760px){#projetos .p-layout{grid-template-columns:1fr}#projetos .p-grid{grid-template-columns:1fr 1fr}}
</style>
<div class="p-head"><div><div class="p-kicker">NEXUS CAIXA · GRANGELLI VIDROS</div><h2>Central de projetos</h2><p class="muted">Selecione uma tipologia, informe o vão e gere a ficha técnica.</p></div><button id="pNew">＋ Novo projeto</button></div>
<div class="p-layout">
 <aside class="p-side"><b>Biblioteca de tipologias</b><p class="p-help">Modelos organizados por categoria. A biblioteca pode receber novos modelos.</p><div id="pGroups"></div><div class="p-section"><b>Configuração de fabricação</b><p class="p-help">Os descontos são definidos pela Grangelli e ficam salvos neste dispositivo para cada modelo.</p><button class="full" id="pOpenDiscount">Editar descontos do modelo</button></div></aside>
 <div class="p-panel">
  <div class="p-kicker">01 · ESCOLHA DO MODELO</div><div id="pModels" class="p-models"></div>
  <div class="p-section"><div class="p-kicker">02 · DADOS DO PROJETO</div><div class="p-grid">
   ${field('Nome do cliente','pClient','text','Nome do cliente')}
   ${select('Cor do vidro','pColor',['Incolor','Verde','Fumê','Bronze','Extra clear','Jateado','Espelhado'])}
   ${select('Espessura','pThickness',['4 mm','6 mm','8 mm','10 mm','12 mm','Outro'])}
   ${field('Quantidade de conjuntos','pQty','number','1')}
   ${field('Largura do vão (mm)','pWidth','number','Ex.: 1200')}
   ${field('Altura do vão (mm)','pHeight','number','Ex.: 2100')}
  </div></div>
  <div class="p-section"><div class="p-kicker">03 · DESCONTOS DE FABRICAÇÃO</div><p class="p-help" id="pDiscountInfo">Selecione um modelo para consultar seus descontos cadastrados.</p><div class="p-grid">
   ${field('Desconto na largura (mm)','pDiscW','number','mm')}
   ${field('Desconto na altura (mm)','pDiscH','number','mm')}
  </div><div class="p-actions"><button id="pSaveDiscount">Salvar descontos deste modelo</button><button class="primary" id="pCalculate">Calcular projeto</button></div></div>
  <div class="p-section"><div class="p-kicker">04 · PRÉVIA TÉCNICA</div><div id="pOutput" class="p-help">Preencha as medidas e toque em Calcular projeto.</div><div id="pDrawing" class="p-drawing" style="margin-top:12px"><div class="p-help">O desenho esquemático aparecerá aqui.</div></div><div class="p-actions"><button class="primary" id="pPdf">Gerar ficha PDF</button><button id="pReset">Limpar campos</button></div></div>
  <p class="p-help">Referência funcional inspirada nas funcionalidades publicamente descritas pelo Meu Vidraceiro: biblioteca de tipologias, projeto para têmpera, configuração de projeto próprio e relatórios. Não reproduz telas, código, desenhos proprietários nem catálogo fechado. Desenhos esquemáticos e cálculos precisam ser validados com a linha e as ferragens antes da fabricação.</p>
 </div>
</div>`;
function groupButtons(){ $('pGroups').innerHTML=catalog.map(g=>'<button class="p-group '+(g.group===activeGroup?'selected':'')+'" data-group="'+esc(g.group)+'">'+esc(g.group)+' · '+g.items.length+'</button>').join('');document.querySelectorAll('#pGroups [data-group]').forEach(b=>b.onclick=()=>{activeGroup=b.dataset.group;groupButtons();modelButtons()});}
function selectedModel(){return document.querySelector('#pModels .selected')?.dataset.model||catalog.find(g=>g.group===activeGroup).items[0];}
function modelButtons(){const g=catalog.find(x=>x.group===activeGroup);$('pModels').innerHTML=g.items.map(m=>'<button class="p-model '+(m===selectedModelCache?'selected':'')+'" data-model="'+esc(m)+'"><b>'+esc(m)+'</b><small>'+(discounts[m]?'Descontos configurados':'Configurar descontos')+'</small></button>').join('');document.querySelectorAll('#pModels [data-model]').forEach(b=>b.onclick=()=>{selectedModelCache=b.dataset.model;modelButtons();loadDiscounts()});}
let selectedModelCache='Porta de abrir';
function loadDiscounts(){const d=discounts[selectedModelCache]||{};$('pDiscW').value=d.width??'';$('pDiscH').value=d.height??'';$('pDiscountInfo').textContent=d.width!==undefined?'Descontos salvos para '+selectedModelCache+'. Largura: '+d.width+' mm · Altura: '+d.height+' mm.':'Ainda não há descontos salvos para '+selectedModelCache+'.';}
function saveDiscounts(){let w=$('pDiscW').value,h=$('pDiscH').value;if(w===''||h===''||+w<0||+h<0)return alert('Informe os dois descontos em milímetros.');discounts[selectedModelCache]={width:+w,height:+h};localStorage.setItem(storeKey,JSON.stringify(discounts));loadDiscounts();modelButtons();alert('Descontos salvos para '+selectedModelCache+'.');}
function drawing(p){let x=100,y=35,w=250,h=260,m=p.model.toLowerCase(),s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 350"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#f8fcff" stroke="#244f6d" stroke-width="5"/>';let n=m.includes('6 folhas')?6:m.includes('4 folhas')?4:m.includes('2 folhas')?2:1;
if(m.includes('abrir')){s+='<rect x="108" y="43" width="234" height="244" fill="none" stroke="#244f6d" stroke-width="2"/><line x1="115" y1="65" x2="115" y2="270" stroke="#244f6d" stroke-width="6"/><circle cx="115" cy="90" r="5"/><circle cx="115" cy="160" r="5"/><circle cx="115" cy="240" r="5"/><path d="M115 45 Q360 160 115 285" fill="none" stroke="#8aa9bd" stroke-dasharray="7 6" stroke-width="2"/>';}
else if(m.includes('correr')||m.includes('slide')||m.includes('stanis')||m.includes('janela')){for(let i=1;i<n;i++)s+='<line x1="'+(x+w*i/n)+'" y1="'+y+'" x2="'+(x+w*i/n)+'" y2="'+(y+h)+'" stroke="#244f6d" stroke-width="3"/>';for(let i=0;i<n;i++)s+='<text x="'+(x+w*(i+.5)/n)+'" y="175" text-anchor="middle" font-size="20" fill="#244f6d">'+(m.includes('janela')&&(n===4)&&(i===0||i===3)?'F':'M')+'</text>';}
else if(m.includes('maxim')||m.includes('basculante'))s+='<path d="M115 55 L225 160 L335 55" fill="none" stroke="#8aa9bd" stroke-width="3" stroke-dasharray="7 6"/><path d="M225 160 L225 95" stroke="#244f6d" stroke-width="3"/>';
else s+='<text x="225" y="175" text-anchor="middle" font-size="20" fill="#244f6d">FIXO</text>';
s+='<line x1="100" y1="20" x2="350" y2="20" stroke="#66869c"/><text x="225" y="14" text-anchor="middle" font-size="13" fill="#244f6d">'+p.finalW+' mm</text><line x1="370" y1="35" x2="370" y2="295" stroke="#66869c"/><text x="390" y="170" font-size="13" fill="#244f6d">'+p.finalH+' mm</text><text x="225" y="330" text-anchor="middle" font-size="12" fill="#55748c">ELEVAÇÃO FRONTAL · ESQUEMÁTICA · NÃO EM ESCALA</text></svg>';return s;}
function calculate(){let d=discounts[selectedModelCache];if(!d)return alert('Cadastre e salve os descontos deste modelo antes de calcular.');let width=+$('pWidth').value,height=+$('pHeight').value,qty=Math.max(1,+$('pQty').value||1);if(width<=0||height<=0)return alert('Informe largura e altura do vão em milímetros.');let finalW=width-d.width,finalH=height-d.height;if(finalW<=0||finalH<=0)return alert('Os descontos geram uma medida final inválida. Confira os valores.');current={client:$('pClient').value.trim(),model:selectedModelCache,color:$('pColor').value,thickness:$('pThickness').value,width,height,qty,discW:d.width,discH:d.height,finalW,finalH};$('pOutput').innerHTML='<div class="p-result"><div class="p-value"><small>Largura final</small><strong>'+finalW+' mm</strong></div><div class="p-value"><small>Altura final</small><strong>'+finalH+' mm</strong></div><div class="p-value"><small>Desconto largura</small><b>'+d.width+' mm</b></div><div class="p-value"><small>Desconto altura</small><b>'+d.height+' mm</b></div></div><p class="p-help">Vão: '+width+' × '+height+' mm · '+esc(current.model)+' · '+esc(current.color)+' · '+esc(current.thickness)+' · Quantidade: '+qty+'</p>';$('pDrawing').innerHTML=drawing(current);}
function pdf(){if(!current)calculate();if(!current)return;let p=current,w=window.open('','_blank');if(!w)return alert('Permita pop-ups para gerar o PDF.');w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Ficha técnica Grangelli</title><style>@page{size:A4;margin:14mm}body{font:14px Arial;color:#17364f}h1{color:#2878b8}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;border:1px solid #c9e2f4;padding:14px}.drawing svg{width:100%;max-height:400px}table{border-collapse:collapse;width:100%;margin:18px 0}td,th{border:1px solid #b9d4e7;padding:9px;text-align:left}.note{font-size:11px;color:#55748c}</style><h1>GRANGELLI VIDROS · FICHA DE PROJETO</h1><div class="grid"><div><b>Cliente:</b> '+esc(p.client||'Não informado')+'</div><div><b>Modelo:</b> '+esc(p.model)+'</div><div><b>Vidro:</b> '+esc(p.color)+'</div><div><b>Espessura:</b> '+esc(p.thickness)+'</div><div><b>Quantidade:</b> '+p.qty+'</div><div><b>Vão:</b> '+p.width+' × '+p.height+' mm</div></div><table><tr><th>Medida</th><th>Vão</th><th>Desconto</th><th>Final</th></tr><tr><td>Largura</td><td>'+p.width+' mm</td><td>'+p.discW+' mm</td><td><b>'+p.finalW+' mm</b></td></tr><tr><td>Altura</td><td>'+p.height+' mm</td><td>'+p.discH+' mm</td><td><b>'+p.finalH+' mm</b></td></tr></table><div class="drawing">'+drawing(p)+'</div><p class="note">Desenho esquemático, não em escala. Descontos conforme cadastro manual da Grangelli. Conferir linha, ferragens, sentido de abertura e especificações do fornecedor antes da fabricação.</p><script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></html>');w.document.close();}
function reset(){['pClient','pWidth','pHeight','pQty'].forEach(id=>$(id).value='');$('pQty').value='1';current=null;$('pOutput').textContent='Preencha as medidas e toque em Calcular projeto.';$('pDrawing').innerHTML='<div class="p-help">O desenho esquemático aparecerá aqui.</div>';}
groupButtons();modelButtons();loadDiscounts();$('pSaveDiscount').onclick=saveDiscounts;$('pCalculate').onclick=calculate;$('pPdf').onclick=pdf;$('pReset').onclick=reset;$('pNew').onclick=reset;$('pOpenDiscount').onclick=()=>$('pDiscW').focus();
})();