(() => {
 const $=id=>document.getElementById(id);
 const mm=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mm';
 // Catálogo inicial de tipologias de vidro temperado. Desenhos esquemáticos próprios;
 // dimensões de furação/descontos só entram após validação da ficha do kit.
 const catalog=[
  {id:'porta-pivotante-al01',name:'Porta pivotante · AL Kit 01',category:'Portas',hardware:'AL · Kit 01',note:'Uma folha pivotante. Conferir recortes e furações do kit.'},
  {id:'porta-abrir',name:'Porta de abrir · uma folha',category:'Portas',hardware:'Ferragem a definir',note:'Selecionar o conjunto exato antes de liberar fabricação.'},
  {id:'porta-correr',name:'Porta de correr',category:'Portas',hardware:'Sistema de correr a definir',note:'Trilho, roldanas e puxador dependem do sistema escolhido.'},
  {id:'box-frontal',name:'Box frontal',category:'Boxes',hardware:'Kit box a definir',note:'Definir folhas fixas/móveis e kit compatível.'},
  {id:'box-canto',name:'Box de canto',category:'Boxes',hardware:'Kit box a definir',note:'Definir configuração em L e ferragens.'},
  {id:'box-abrir',name:'Box de abrir',category:'Boxes',hardware:'Kit box a definir',note:'Definir sentido de abertura e ferragens.'},
  {id:'janela-basculante',name:'Janela basculante',category:'Janelas',hardware:'Kit basculante a definir',note:'Ponto de giro e limites dependem da ferragem.'},
  {id:'janela-maximar',name:'Janela maxim-ar',category:'Janelas',hardware:'Kit maxim-ar a definir',note:'Validar braço, suportes e dimensões máximas.'},
  {id:'painel-fixo',name:'Painel fixo',category:'Fixos',hardware:'Suportes a definir',note:'Definir apoios, ancoragens e folgas do vão.'},
  {id:'bandeira-fixa',name:'Bandeira fixa',category:'Fixos',hardware:'Suportes a definir',note:'Definir apoio superior/lateral e encontro com a porta.'}
 ];
 let selected=catalog[0];
 const form=$('projTipo')?.closest('.card');
 if(form&&!$('projCatalogo')){const panel=document.createElement('div');panel.id='projCatalogo';panel.className='card';panel.style.margin='14px 0';panel.innerHTML='<h3>Catálogo de modelos</h3><p class="muted">Escolha uma tipologia para iniciar o desenho esquemático.</p>';const grid=form.querySelector('.formgrid');form.insertBefore(panel,grid);const drawing=document.createElement('div');drawing.id='projDesenho';drawing.style.cssText='max-width:520px;margin:14px 0';panel.after(drawing);const note=document.createElement('p');note.id='projModeloNota';note.className='muted';drawing.after(note);}
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=()=>({
  tipo:$('projTipo').value, ferragem:selected.hardware,
  largura:Number($('projLargura').value),altura:Number($('projAltura').value),
  espessura:$('projEspessura').value,cor:$('projCor').value,
  descL:$('projDescL').value===''?null:Number($('projDescL').value),
  descA:$('projDescA').value===''?null:Number($('projDescA').value),
  referencia:$('projReferencia').value.trim(),obs:$('projObs').value.trim()
 });
 function diagram(p){
  const title=escape(selected.name);
  return '<svg viewBox="0 0 440 330" role="img" aria-label="Esquema ilustrativo '+title+'" style="width:100%;height:auto;background:#f8fcff;border:1px solid #c9e2f4;border-radius:12px"><rect x="95" y="35" width="250" height="245" fill="none" stroke="#315d7b" stroke-width="5"/><rect x="102" y="42" width="236" height="231" fill="#9ed7f5" fill-opacity=".32" stroke="#2f83c5" stroke-width="2"/><path d="M102 42 L338 273" stroke="#2f83c5" stroke-width="1.5" stroke-dasharray="6 5"/><path d="M350 42h18M350 273h18M360 42v231M95 292v12M345 292v12M95 302h250" stroke="#315d7b" stroke-width="1.5" fill="none"/><text x="220" y="24" text-anchor="middle" font-size="13" fill="#17364f">'+title+'</text><text x="372" y="160" font-size="11" fill="#17364f" transform="rotate(90 372 160)">Altura do vão</text><text x="220" y="319" text-anchor="middle" font-size="11" fill="#17364f">Largura do vão</text></svg>';
 }
 function renderCatalog(){
  const select=$('projTipo');if(!select)return;
  const old=select.value;
  select.innerHTML=catalog.map(x=>'<option value="'+x.id+'">'+x.category+' · '+x.name+'</option>').join('');
  select.value=catalog.some(x=>x.id===old)?old:catalog[0].id;
  selected=catalog.find(x=>x.id===select.value)||catalog[0];
  $('projFerragem').value=selected.hardware;
  const host=$('projCatalogo');
  if(host)host.innerHTML=['Todos',...new Set(catalog.map(x=>x.category))].map(c=>'<button type="button" data-cat="'+escape(c)+'" class="'+(c==='Todos'?'primary':'')+'">'+escape(c)+'</button>').join('')+
   '<div class="categories" style="margin-top:10px">'+catalog.map(x=>'<button type="button" data-model="'+x.id+'" class="'+(x.id===selected.id?'active':'')+'">'+escape(x.name)+'</button>').join('')+'</div>';
  const art=$('projDesenho');if(art)art.innerHTML=diagram();
  const desc=$('projModeloNota');if(desc)desc.textContent=selected.note;
  host?.querySelectorAll('[data-model]').forEach(b=>b.addEventListener('click',()=>{select.value=b.dataset.model;select.dispatchEvent(new Event('change'));}));
  host?.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.cat;host.querySelectorAll('[data-model]').forEach(el=>{const item=catalog.find(x=>x.id===el.dataset.model);el.style.display=c==='Todos'||item.category===c?'':'none';});host.querySelectorAll('[data-cat]').forEach(el=>el.classList.toggle('primary',el===b));}));
 }
 function validar(){
  const p=read();
  if(!(p.largura>0&&p.altura>0)){alert('Informe largura e altura do vão maiores que zero.');return null;}
  if((p.descL!==null&&p.descL<0)||(p.descA!==null&&p.descA<0)){alert('Os descontos não podem ser negativos.');return null;}
  const completo=p.descL!==null&&p.descA!==null&&p.referencia.length>0;
  $('projMedidas').textContent=mm(p.largura)+' × '+mm(p.altura);
  if(completo){
   const gl=p.largura-p.descL,ga=p.altura-p.descA;
   if(gl<=0||ga<=0){$('projStatus').textContent='Descontos maiores ou iguais ao vão. Revise os parâmetros.';return null;}
   $('projStatus').textContent='Dimensão calculada com os descontos digitados: '+mm(gl)+' × '+mm(ga)+'. Ainda não é ordem liberada para têmpera: validar cotas, furos e recortes da ferragem selecionada.';
   return {...p,vidroL:gl,vidroA:ga};
  }
  $('projStatus').textContent='Descontos e referência técnica incompletos. Medida final bloqueada para evitar fabricação com cotas presumidas.';
  return {...p,vidroL:null,vidroA:null};
 }
 $('projTipo').addEventListener('change',()=>{selected=catalog.find(x=>x.id===$('projTipo').value)||catalog[0];$('projFerragem').value=selected.hardware;$('projModeloNota').textContent=selected.note;$('projDesenho').innerHTML=diagram();});
 $('projCalcular').addEventListener('click',validar);
 $('projImprimir').addEventListener('click',()=>{
  const p=validar();if(!p)return;
  const w=window.open('','_blank');if(!w){alert('Permita pop-ups para imprimir a ficha.');return;}
  w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Projeto de vidro temperado · Grangelli</title><style>body{font:14px Arial;color:#172f42;margin:28px}h1{color:#236c9f}table{border-collapse:collapse;width:100%;margin:18px 0}td,th{border:1px solid #9bb8ca;padding:9px;text-align:left}.warn{padding:12px;background:#fff4d8;border:1px solid #d9b85f}svg{width:300px;display:block;margin:20px auto}</style><h1>GRANGELLI VIDROS</h1><h2>Projeto de vidro temperado · '+escape(selected.name)+'</h2><p>'+escape(selected.category)+' · '+escape(selected.note)+'</p><table><tr><th>Sistema</th><td>'+escape(p.ferragem)+'</td><th>Espessura</th><td>'+escape(p.espessura)+' mm</td></tr><tr><th>Cor</th><td>'+escape(p.cor)+'</td><th>Modelo</th><td>'+escape(selected.name)+'</td></tr><tr><th>Vão largura</th><td>'+mm(p.largura)+'</td><th>Vão altura</th><td>'+mm(p.altura)+'</td></tr><tr><th>Desconto largura</th><td>'+(p.descL===null?'Pendente':mm(p.descL))+'</td><th>Desconto altura</th><td>'+(p.descA===null?'Pendente':mm(p.descA))+'</td></tr><tr><th>Vidro largura</th><td>'+(p.vidroL===null?'NÃO CALCULADA':mm(p.vidroL))+'</td><th>Vidro altura</th><td>'+(p.vidroA===null?'NÃO CALCULADA':mm(p.vidroA))+'</td></tr><tr><th>Referência</th><td colspan="3">'+escape(p.referencia||'Não informada')+'</td></tr><tr><th>Observações</th><td colspan="3">'+escape(p.obs||'—')+'</td></tr></table>'+diagram(p)+'<div class="warn"><b>PRÉVIA DE PROJETO — NÃO LIBERADA PARA FABRICAÇÃO.</b> Este desenho é esquemático e não contém cotas certificadas de furação/recorte. Confirmar a ficha técnica do modelo e as medidas do fabricante antes de cortar ou temperar.</div><p>Responsável pela conferência: __________________________ Data: ____/____/______</p><script>window.onload=()=>window.print()<\\/script></html>');
  w.document.close();
 });
 $('projLimpar').addEventListener('click',()=>{$('projLargura').value='';$('projAltura').value='';$('projDescL').value='';$('projDescA').value='';$('projReferencia').value='';$('projObs').value='';$('projMedidas').textContent='Aguardando medidas';$('projStatus').textContent='Descontos técnicos ainda não informados. Medida final bloqueada.';});
 ['projLargura','projAltura'].forEach(id=>$(id).addEventListener('input',()=>{$('projMedidas').textContent='Medidas alteradas · clique em Validar medidas';}));
 renderCatalog();
})();