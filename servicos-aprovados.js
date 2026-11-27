(function(){
 const $=id=>document.getElementById(id);
 const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=d=>d?new Date(d+'T12:00:00').toLocaleDateString('pt-BR'):'Não informado';
 async function carregar(){
  const body=$('servicosTable'); if(!body)return;
  body.innerHTML='<tr><td colspan="7">Carregando...</td></tr>';
  const {data,error}=await db.from('approved_services').select('*').order('approved_at',{ascending:false});
  if(error){body.innerHTML='<tr><td colspan="7">Erro ao carregar: '+esc(error.message)+'</td></tr>';return;}
  body.innerHTML=(data||[]).map(x=>'<tr><td>#'+x.order_number+'</td><td>'+esc(x.customer_name)+'</td><td>'+esc(x.service_description)+'</td><td>'+money(x.total)+'</td><td>'+new Date(x.approved_at).toLocaleDateString('pt-BR')+'</td><td>'+fmt(x.delivery_date)+'</td><td><button data-print="'+x.id+'">Imprimir PDF</button></td></tr>').join('')||'<tr><td colspan="7">Nenhum serviço aprovado.</td></tr>';
  body.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>imprimir((data||[]).find(x=>x.id===b.dataset.print))));
 }
 function imprimir(x){
  if(!x)return;
  const rows=(x.items||[]).map(i=>'<tr><td>'+esc(i.descricao)+'</td><td>'+esc(i.qtd)+'</td><td>'+money(i.preco)+'</td></tr>').join('');
  const w=window.open('','_blank'); if(!w){alert('Permita pop-ups para imprimir a ordem.');return;}
  w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Ordem de Serviço #'+x.order_number+'</title><style>body{font:14px Arial;color:#17364f;margin:32px}h1{color:#2878b8}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{text-align:left;padding:10px;border-bottom:1px solid #c9e2f4}.total{text-align:right;font-size:22px;font-weight:bold;margin-top:24px}.meta{line-height:1.8}</style><h1>GRANGELLI VIDROS</h1><h2>ORDEM DE SERVIÇO Nº '+x.order_number+'</h2><p class="meta"><b>Cliente:</b> '+esc(x.customer_name)+'<br><b>CPF:</b> '+esc(x.customer_cpf)+'<br><b>Endereço:</b> '+esc(x.customer_address)+'<br><b>Telefone:</b> '+esc(x.customer_phone)+'<br><b>Compra aprovada em:</b> '+new Date(x.approved_at).toLocaleDateString('pt-BR')+'<br><b>Prazo de entrega:</b> '+fmt(x.delivery_date)+'</p><table><thead><tr><th>Serviço contratado</th><th>Qtd.</th><th>Valor</th></tr></thead><tbody>'+rows+'</tbody></table><p class="total">VALOR APROVADO: '+money(x.total)+'</p></html>');
  w.document.close();w.focus();w.print();
 }
 async function aprovar(){
  const quote=window.getOrcamentoAtual?.();
  if(!quote?.itens?.length)return alert('Adicione pelo menos um item ao orçamento.');
  const customer_name=$('orcCliente').value.trim(), customer_cpf=$('orcCpf').value.trim(), customer_address=$('orcEndereco').value.trim(), customer_phone=$('orcContato').value.trim(), delivery_date=$('orcPrazoEntrega').value;
  if(!customer_name||!customer_cpf||!customer_address||!customer_phone||!delivery_date)return alert('Preencha nome, CPF, endereço, telefone e prazo de entrega.');
  const {data:{user},error:userError}=await db.auth.getUser();
  if(userError||!user)return alert('Sua sessão expirou. Entre novamente.');
  const service_description=quote.itens.map(i=>i.descricao).join('; ');
  const {data,error}=await db.from('approved_services').insert({customer_name,customer_cpf,customer_address,customer_phone,service_description,items:quote.itens,total:quote.total,delivery_date,created_by:user.id}).select().single();
  if(error)return alert('Não foi possível registrar o serviço aprovado: '+error.message+' . Confira se a migração SQL foi aplicada no Supabase.');
  alert('Serviço aprovado e registrado! Ordem nº '+data.order_number+'.');
  carregar();
 }
 document.addEventListener('DOMContentLoaded',()=>{
  $('orcAprovar')?.addEventListener('click',aprovar);
  $('servicosAtualizar')?.addEventListener('click',carregar);
  document.querySelector('nav button[data-view="servicos"]')?.addEventListener('click',carregar);
 });
 window.carregarServicosAprovados=carregar;
})();