(() => {
'use strict';
const catalog = {
  Portas: ['Porta de abrir','Porta de correr','Porta de correr 2 folhas','Porta de correr atrás do vão','Slide Door','Kit Stanis 6 folhas'],
  Janelas: ['Janela 2 folhas','Janela 4 folhas'],
  Outros: ['Maxim-ar','Basculante']
};
const $ = id => document.getElementById(id);
const key = 'nexus_grangelli_descontos_projetos_v1';
let descontos = {};
try { descontos = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (_) { descontos = {}; }
let resultadoAtual = null;
function modelos() { return [...catalog[$('projTipo').value]]; }
function carregarModelos(preservar=true) {
  const select = $('projModelo'), anterior = preservar ? select.value : '';
  select.innerHTML = modelos().map(m => '<option value="'+m.replace(/"/g,'&quot;')+'">'+m+'</option>').join('');
  if (modelos().includes(anterior)) select.value = anterior;
  carregarDescontos();
}
function carregarDescontos() {
  const d = descontos[$('projModelo').value] || {};
  $('projDescL').value = d.largura ?? '';
  $('projDescA').value = d.altura ?? '';
  $('projStatus').textContent = d.largura !== undefined ? 'Descontos salvos para este modelo.' : 'Este modelo ainda não tem descontos cadastrados.';
}
function salvar() {
  const modelo = $('projModelo').value, l = $('projDescL').value, a = $('projDescA').value;
  if (l === '' || a === '' || Number(l) < 0 || Number(a) < 0) return alert('Informe os dois descontos, em milímetros, para salvar.');
  descontos[modelo] = { largura:Number(l), altura:Number(a) };
  localStorage.setItem(key, JSON.stringify(descontos));
  $('projStatus').textContent = 'Descontos de '+modelo+' salvos neste dispositivo.';
  calcular(false);
}
function calcular(mostrarAviso=true) {
  const modelo = $('projModelo').value, d = descontos[modelo];
  const largura = Number($('projLargura').value), altura = Number($('projAltura').value), qtd = Math.max(1, Number($('projQtd').value)||1);
  if (!d) { if(mostrarAviso) alert('Cadastre e salve primeiro os descontos de largura e altura deste modelo.'); return; }
  if (!(largura > 0 && altura > 0)) { if(mostrarAviso) alert('Informe largura e altura do vão em milímetros.'); return; }
  const finalL = largura-d.largura, finalA = altura-d.altura;
  if (finalL <= 0 || finalA <= 0) { if(mostrarAviso) alert('Os descontos cadastrados deixam uma medida final inválida. Confira os valores.'); return; }
  resultadoAtual = { cliente:$('projCliente').value.trim(), tipo:$('projTipo').value, modelo, cor:$('projCor').value, espessura:$('projEspessura').value, largura, altura, descL:d.largura, descA:d.altura, finalL, finalA, qtd };
  $('projResultado').innerHTML = '<h3 style="margin-top:0">Resultado para fabricação</h3><div class="formgrid"><div><small class="muted">Largura do vão</small><strong>'+largura+' mm</strong></div><div><small class="muted">Altura do vão</small><strong>'+altura+' mm</strong></div><div><small class="muted">Desconto na largura</small><strong>− '+d.largura+' mm</strong></div><div><small class="muted">Desconto na altura</small><strong>− '+d.altura+' mm</strong></div><div><small class="muted">Largura final</small><strong style="font-size:22px;color:#176ca7">'+finalL+' mm</strong></div><div><small class="muted">Altura final</small><strong style="font-size:22px;color:#176ca7">'+finalA+' mm</strong></div></div><p class="muted">Modelo: '+modelo+' · '+$('projCor').value+' · '+$('projEspessura').value+' · Quantidade: '+qtd+'</p>';
}
function imprimir() {
  if (!resultadoAtual) calcular();
  if (!resultadoAtual) return;
  const p = resultadoAtual;
  const w = window.open('', '_blank');
  if (!w) return alert('Permita a abertura de pop-ups para gerar o PDF.');
  w.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Projeto - '+p.modelo+'</title><style>body{font:14px Arial;color:#172b3a;margin:24px}h1{font-size:22px;color:#176ca7}table{border-collapse:collapse;width:100%;margin:14px 0}td,th{border:1px solid #9bb4c5;padding:8px;text-align:left}.drawing{border:1px solid #9bb4c5;height:390px;display:flex;align-items:center;justify-content:center;margin-top:20px}.frame{width:52%;height:68%;border:3px solid #244f6b;position:relative;display:flex;align-items:center;justify-content:center}.frame:before{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:2px solid #244f6b}.dim{position:absolute;font-size:12px;background:white;padding:3px}.top{top:-24px}.side{right:-65px;top:50%;transform:rotate(90deg)}.foot{margin-top:20px;font-size:11px;color:#526b7b}@media print{button{display:none}}</style></head><body><h1>VIDRAÇARIA GRANGELLI — PROJETO TÉCNICO</h1><p><b>Cliente:</b> '+(p.cliente||'Não informado')+' &nbsp; <b>Tipo:</b> '+p.tipo+' &nbsp; <b>Modelo:</b> '+p.modelo+'</p><p><b>Vidro:</b> '+p.cor+' · '+p.espessura+' · <b>Quantidade:</b> '+p.qtd+'</p><table><tr><th>Medida</th><th>Vão</th><th>Desconto</th><th>Medida final</th></tr><tr><td>Largura</td><td>'+p.largura+' mm</td><td>'+p.descL+' mm</td><td><b>'+p.finalL+' mm</b></td></tr><tr><td>Altura</td><td>'+p.altura+' mm</td><td>'+p.descA+' mm</td><td><b>'+p.finalA+' mm</b></td></tr></table><h3>Desenho esquemático — não está em escala</h3><div class="drawing"><div class="frame"><span class="dim top">'+p.finalL+' mm</span><span class="dim side">'+p.finalA+' mm</span></div></div><p class="foot">Conferir ferragens, folgas e condições de instalação antes de liberar a fabricação. Descontos aplicados conforme cadastro da Grangelli.</p><button onclick="window.print()">Imprimir / Salvar em PDF</button><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>');
  w.document.close();
}
$('projTipo').addEventListener('change',()=>carregarModelos(false));
$('projModelo').addEventListener('change',carregarDescontos);
$('projSalvarDesc').addEventListener('click',salvar);
$('projCalcular').addEventListener('click',()=>calcular(true));
$('projPdf').addEventListener('click',imprimir);
carregarModelos(false);
})();