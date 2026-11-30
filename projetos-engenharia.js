(() => {
 const $ = id => document.getElementById(id);
 const models = [
  {cat:'Portas',id:'porta-abrir',name:'Porta de abrir · uma folha'},
  {cat:'Portas',id:'porta-pivotante',name:'Porta pivotante'},
  {cat:'Portas',id:'porta-correr',name:'Porta de correr'},
  {cat:'Janelas',id:'janela-basculante',name:'Janela basculante'},
  {cat:'Janelas',id:'janela-maxim-ar',name:'Janela maxim-ar'},
  {cat:'Janelas',id:'janela-correr',name:'Janela de correr'},
  {cat:'Boxes',id:'box-frontal',name:'Box frontal'},
  {cat:'Boxes',id:'box-canto',name:'Box de canto'},
  {cat:'Boxes',id:'box-abrir',name:'Box de abrir'},
  {cat:'Espelhos',id:'espelho-retangular',name:'Espelho retangular'},
  {cat:'Espelhos',id:'espelho-recortado',name:'Espelho com recortes'},
  {cat:'Vidros fixos',id:'painel-fixo',name:'Painel fixo'},
  {cat:'Vidros fixos',id:'divisoria',name:'Divisória de vidro'},
  {cat:'Sacadas',id:'sacada-paineis',name:'Fechamento de sacada · painéis'}
 ];
 const key='grangelli_eng_params_v1';
 const fmt=n=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:0,maximumFractionDigits:1});
 const mm=n=>fmt(n)+' mm';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=()=>Object.fromEntries(['engObra','engSistema','engLargura','engAltura','engPecas','engEspessura','engCor','engDescL','engDescA','engFolga','engTranspasse','engPuxador','engCotaVertical'].map(id=>[id,$(id).value]));
 let last=null;
 function current(){return models.find(m=>m.id===$('engModelo').value)||models[0]}
 function populate(){
  const cat=$('engCategoria').value, old=$('engModelo').value;
  $('engModelo').innerHTML=models.filter(m=>m.cat===cat).map(m=>'<option value="'+m.id+'">'+esc(m.name)+'</option>').join('');
  if(models.some(m=>m.id===old&&m.cat===cat))$('engModelo').value=old;
  loadPreset();
 }
 function loadPreset(){
  const m=current(), all=JSON.parse(localStorage.getItem(key)||'{}'), p=all[m.id]||{};
  ['engDescL','engDescA','engFolga','engTranspasse','engPuxador','engCotaVertical'].forEach(id=>{
   if(p[id]!==undefined)$(id).value=p[id];
   else if(id==='engFolga'||id==='engTranspasse')$(id).value='0';
   else if(id==='engPuxador')$(id).value='300';
   else if(id==='engCotaVertical')$(id).value='1050';
   else $(id).value='';
  });
  $('engStatus').textContent='Modelo selecionado: '+m.name+'. Confira os parâmetros antes de calcular.';
  $('engTabela').innerHTML='<tr><td colspan="4" class="muted">Aguardando cálculo.</td></tr>';
  $('engDesenho').innerHTML='';
  last=null;
 }
 function calculate(){
  const v=read(), w=Number(v.engLargura), h=Number(v.engAltura), dl=Number(v.engDescL), da=Number(v.engDescA), q=Number(v.engPecas);
  if(!(w>0&&h>0))return alert('Informe largura e altura do vão em milímetros.');
  if(v.engDescL===''||v.engDescA==='')return alert('Informe os descontos de largura e altura confirmados para este modelo. Não vou presumir valores.');
  if(dl<0||da<0||Number(v.engFolga)<0||Number(v.engTranspasse)<0)return alert('Descontos, folgas e transpasse não podem ser negativos.');
  if(q!==1)return alert('Nesta primeira versão, calcule uma peça por vez. A divisão de folhas e o transpasse variam conforme o sistema e precisam da regra técnica específica.');
  const gw=w-dl, gh=h-da;
  if(gw<=0||gh<=0)return alert('Os descontos informados resultam em dimensão inválida. Revise os valores.');
  const area=(gw/1000)*(gh/1000);
  last={...v,model:current(),glassWidth:gw,glassHeight:gh,area};
  $('engStatus').textContent='Prévia calculada: '+mm(gw)+' × '+mm(gh)+'. Folga e transpasse ficam registrados como parâmetros, mas não são aplicados à dimensão até confirmar a regra do sistema.';
  $('engTabela').innerHTML='<tr><td>Peça 01</td><td>'+mm(gw)+'</td><td>'+mm(gh)+'</td><td>'+area.toLocaleString('pt-BR',{minimumFractionDigits:3,maximumFractionDigits:3})+'</td></tr>';
  $('engDesenho').innerHTML='<svg viewBox="0 0 560 430" role="img" aria-label="Desenho esquemático do vidro" style="width:100%;background:#f8fcff;border:1px solid #c9e2f4;border-radius:12px"><text x="280" y="24" text-anchor="middle" font-size="16" fill="#17364f">'+esc(current().name)+'</text><rect x="150" y="48" width="250" height="320" fill="#b9e5fa" fill-opacity=".35" stroke="#315d7b" stroke-width="4"/><path d="M138 48h-12m12 320h-12m-6-320v320M400 48h16m-16 320h16m8-320v320M150 382v14m250-14v14m-250 8h250" stroke="#315d7b" fill="none" stroke-width="1.5"/><text x="270" y="421" text-anchor="middle" font-size="13" fill="#17364f">Largura: '+mm(gw)+'</text><text x="440" y="215" font-size="13" fill="#17364f" transform="rotate(90 440 215)">Altura: '+mm(gh)+'</text></svg>';
  return true;
 }
 function save(){
  const m=current(), all=JSON.parse(localStorage.getItem(key)||'{}'), p={};
  ['engDescL','engDescA','engFolga','engTranspasse','engPuxador','engCotaVertical'].forEach(id=>p[id]=$(id).value);
  all[m.id]=p;localStorage.setItem(key,JSON.stringify(all));
  $('engStatus').textContent='Parâmetros salvos neste dispositivo para '+m.name+'.';
 }
 function clear(){['engObra','engSistema','engLargura','engAltura'].forEach(id=>$(id).value='');$('engPecas').value='1';$('engEspessura').value='8';$('engCor').value='Incolor';loadPreset();}
 function pdf(){
  if(!last){if(!calculate()||!last)return;}
  const p=last, m=p.model, win=window.open('','_blank');
  if(!win)return alert('Permita pop-ups para gerar o PDF.');
  const rows=[
   ['Modelo',m.name],['Obra',p.engObra||'—'],['Sistema/ferragem',p.engSistema||'Não informado'],
   ['Vão',mm(Number(p.engLargura))+' × '+mm(Number(p.engAltura))],
   ['Desconto largura',mm(Number(p.engDescL))],['Desconto altura',mm(Number(p.engDescA))],
   ['Folga adicional — referência',mm(Number(p.engFolga))],['Transpasse — referência',mm(Number(p.engTranspasse))],
   ['Vidro calculado',mm(p.glassWidth)+' × '+mm(p.glassHeight)],['Espessura',p.engEspessura+' mm'],['Cor',p.engCor],
   ['Puxador — entre furos',p.engPuxador?mm(Number(p.engPuxador)):'Não aplicável/não informado'],
   ['Cota vertical de referência',p.engCotaVertical?mm(Number(p.engCotaVertical)):'Não informada']
  ];
  win.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Projeto Grangelli</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:11px Arial;color:#18364b;margin:0}h1{font-size:20px;margin:0;color:#236c9f}h2{font-size:15px;margin:7px 0 16px}.top{border-bottom:2px solid #2f83c5;padding-bottom:9px}.tag{float:right;font-size:10px}table{width:100%;border-collapse:collapse;margin:14px 0}td{border:1px solid #a9c2d3;padding:7px}td:first-child{width:34%;font-weight:bold;background:#f1f7fb}.drawing{height:250px;border:1px solid #a9c2d3;display:flex;align-items:center;justify-content:center;margin:14px 0}.glass{width:130px;height:190px;border:3px solid #315d7b;background:#b9e5fa55;position:relative}.warning{padding:10px;background:#fff4d8;border:1px solid #d9b85f;line-height:1.5}.foot{margin-top:22px;border-top:1px solid #aaa;padding-top:9px;font-size:9px;color:#526b7c}</style></head><body><div class="top"><span class="tag">GRANGELLI VIDROS · ENGENHARIA</span><h1>PROJETO DE VIDRO</h1><div>Prévia técnica · Cotas em milímetros · Folha A4</div></div><h2>'+esc(m.name)+'</h2><table>'+rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('')+'</table><div class="drawing"><div class="glass"></div></div><div class="warning"><b>PRÉVIA — NÃO LIBERADA PARA FABRICAÇÃO.</b><br>O cálculo acima subtrai somente os descontos informados manualmente. Folgas e transpasse são exibidos como referências e não foram aplicados automaticamente. Conferir desenho, ferragens, furações, recortes, cotas de borda e limites do fabricante antes de liberar para corte ou têmpera.</div><div class="foot">Responsável pela conferência: ________________________________ &nbsp;&nbsp; Data: ____/____/______<br>Documento gerado pelo NEXUS CAIXA · Grangelli Vidros</div><script>window.onload=()=>window.print()<\/script></body></html>');
  win.document.close();
 }
 $('engCategoria').addEventListener('change',populate);
 $('engModelo').addEventListener('change',loadPreset);
 $('engCalcular').addEventListener('click',calculate);
 $('engSalvarPadrao').addEventListener('click',save);
 $('engLimpar').addEventListener('click',clear);
 $('engPdf').addEventListener('click',pdf);
 populate();
})();