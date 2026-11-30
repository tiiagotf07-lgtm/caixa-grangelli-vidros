(() => {
 const $=id=>document.getElementById(id);
 const mm=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mm';
 const read=()=>({
  tipo:$('projTipo').value, ferragem:$('projFerragem').value,
  largura:Number($('projLargura').value), altura:Number($('projAltura').value),
  espessura:$('projEspessura').value, cor:$('projCor').value,
  descL:$('projDescL').value===''?null:Number($('projDescL').value),
  descA:$('projDescA').value===''?null:Number($('projDescA').value),
  referencia:$('projReferencia').value.trim(), obs:$('projObs').value.trim()
 });
 function validar(){
  const p=read();
  if(!(p.largura>0&&p.altura>0)) {alert('Informe largura e altura do vão maiores que zero.');return null;}
  if((p.descL!==null&&p.descL<0)||(p.descA!==null&&p.descA<0)){alert('Os descontos não podem ser negativos.');return null;}
  const completo=p.descL!==null&&p.descA!==null&&p.referencia.length>0;
  $('projMedidas').textContent=mm(p.largura)+' × '+mm(p.altura);
  if(completo){
   const gl=p.largura-p.descL, ga=p.altura-p.descA;
   if(gl<=0||ga<=0){$('projStatus').textContent='Descontos maiores ou iguais ao vão. Revise os parâmetros.';return null;}
   $('projStatus').textContent='Dimensão calculada a partir dos descontos informados: '+mm(gl)+' × '+mm(ga)+'. Confirme na ficha técnica da ferragem antes de fabricar. Furação e recortes ainda não estão definidos.';
   return {...p,vidroL:gl,vidroA:ga};
  }
  $('projStatus').textContent='Descontos técnicos e referência da ficha ainda incompletos. Medida final do vidro bloqueada para evitar fabricação com cotas presumidas.';
  return {...p,vidroL:null,vidroA:null};
 }
 $('projCalcular').addEventListener('click',validar);
 $('projImprimir').addEventListener('click',()=>{
  const p=validar();if(!p)return;
  const w=window.open('','_blank');if(!w){alert('Permita pop-ups para imprimir a ficha.');return;}
  const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Ficha de projeto · Granguelli Vidros</title><style>body{font:14px Arial;color:#172f42;margin:28px}h1{color:#236c9f}table{border-collapse:collapse;width:100%;margin:18px 0}td,th{border:1px solid #9bb8ca;padding:9px;text-align:left}.warn{padding:12px;background:#fff4d8;border:1px solid #d9b85f}svg{width:280px;display:block;margin:20px auto}</style><h1>GRANGUELLI VIDROS</h1><h2>Ficha técnica de projeto</h2><p>Porta de abrir · uma folha · vidro temperado</p><table><tr><th>Sistema</th><td>'+safe(p.ferragem)+'</td><th>Espessura</th><td>'+safe(p.espessura)+' mm</td></tr><tr><th>Cor</th><td>'+safe(p.cor)+'</td><th>Tipo</th><td>'+safe(p.tipo)+'</td></tr><tr><th>Vão largura</th><td>'+mm(p.largura)+'</td><th>Vão altura</th><td>'+mm(p.altura)+'</td></tr><tr><th>Desconto largura</th><td>'+(p.descL===null?'Pendente':mm(p.descL))+'</td><th>Desconto altura</th><td>'+(p.descA===null?'Pendente':mm(p.descA))+'</td></tr><tr><th>Vidro largura</th><td>'+(p.vidroL===null?'NÃO CALCULADA':mm(p.vidroL))+'</td><th>Vidro altura</th><td>'+(p.vidroA===null?'NÃO CALCULADA':mm(p.vidroA))+'</td></tr><tr><th>Referência técnica</th><td colspan="3">'+safe(p.referencia||'Não informada')+'</td></tr><tr><th>Observações</th><td colspan="3">'+safe(p.obs||'—')+'</td></tr></table><div class="warn"><b>ATENÇÃO:</b> Esquema ilustrativo. Esta ficha não contém cotas de furação, recortes ou posição de ferragens. Não fabricar até validar todas as cotas no desenho técnico oficial do modelo exato do kit.</div><p>Responsável pela conferência: __________________________ Data: ____/____/______</p><script>window.onload=()=>window.print()<\/script></html>');
  w.document.close();
 });
 $('projLimpar').addEventListener('click',()=>{
  $('projLargura').value='';$('projAltura').value='';$('projDescL').value='';$('projDescA').value='';$('projReferencia').value='';$('projObs').value='';$('projMedidas').textContent='Aguardando medidas';$('projStatus').textContent='Descontos técnicos ainda não informados. Medida final do vidro bloqueada.';
 });
 ['projLargura','projAltura'].forEach(id=>$(id).addEventListener('input',()=>{$('projMedidas').textContent='Medidas alteradas · clique em Validar medidas';}));
})();