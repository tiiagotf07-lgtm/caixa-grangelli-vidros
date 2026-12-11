/* GRANGELLI | Levantamento tecnico ampliado
   Ficha e PDF preliminares. Nao calcula cortes nem dimensionamento estrutural. */
(function(){
'use strict';
if(document.getElementById('gtModule'))return;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types=[['box','Box de banheiro'],['porta_correr','Porta de correr'],['porta_pivotante','Porta pivotante'],['porta_abrir','Porta de abrir'],['janela_correr_2','Janela correr 2 folhas'],['janela_correr_4','Janela correr 4 folhas'],['janela_basculante','Janela basculante'],['janela_maxim_ar','Janela maxim-ar'],['painel_fixo','Painel fixo'],['divisoria','Divisoria'],['espelho','Espelho'],['sacada','Envidracamento de sacada'],['guarda_corpo','Guarda-corpo'],['fachada','Fachada / fechamento']];
let current=null,records=[];
function init(){
 const host=$('projetos');if(!host)return;
 const sec=document.createElement('div');sec.id='gtModule';sec.className='card';sec.style.marginTop='16px';
 sec.innerHTML='<h2>Levantamento tecnico completo</h2><p class="muted">Ficha de obra para box, portas, janelas, paineis, espelhos, sacadas, guarda-corpos e fachadas. Medidas registradas sao de levantamento, nao medidas automaticas de corte.</p>'+
 '<div class="formgrid">'+
 field('Tipo de servico','<select class="field" id="gtType">'+types.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join('')+'</select>')+
 field('Cliente / obra','<input class="field" id="gtClient" placeholder="Nome do cliente ou obra">')+
 field('Contato','<input class="field" id="gtContact" placeholder="Telefone / WhatsApp">')+
 field('Ambiente / local','<input class="field" id="gtPlace" placeholder="Ex.: banheiro suite, fachada frontal">')+
 field('Largura do vao (mm)','<input class="field" id="gtW" type="number" min="1">')+
 field('Altura do vao (mm)','<input class="field" id="gtH" type="number" min="1">')+
 field('Quantidade de conjuntos','<input class="field" id="gtQty" type="number" min="1" value="1">')+
 field('Paineis / folhas','<input class="field" id="gtPanels" type="number" min="1" value="2">')+
 field('Tipo de vidro','<select class="field" id="gtGlass"><option>A definir apos analise</option><option>Temperado</option><option>Laminado de seguranca</option><option>Temperado-laminado</option><option>Insulado</option><option>Float comum</option><option>Espelho</option></select>')+
 field('Espessura / composicao','<select class="field" id="gtThick"><option>A definir tecnicamente</option><option>3 mm</option><option>4 mm</option><option>5 mm</option><option>6 mm</option><option>8 mm</option><option>10 mm</option><option>12 mm</option><option>22 mm</option><option>Composicao laminada / insulada</option></select>')+
 field('Cor / acabamento','<select class="field" id="gtColor"><option>Incolor</option><option>Verde</option><option>Fume</option><option>Bronze</option><option>Reflecta</option><option>Jateado / acidato</option><option>Espelhado</option><option>Outro</option></select>')+
 field('Perfil / sistema','<input class="field" id="gtProfile" placeholder="Marca, linha, serie, acabamento">')+
 field('Ferragens','<input class="field" id="gtHardware" placeholder="Kit, roldanas, dobradicas, puxadores">')+
 field('Funcionamento','<select class="field" id="gtOpening"><option>Nao se aplica</option><option>Deslizante esquerda</option><option>Deslizante direita</option><option>Abre para dentro</option><option>Abre para fora</option><option>Basculante</option><option>Maxim-ar</option><option>Fixo</option><option>Conforme projeto</option></select>')+
 field('Instalacao','<select class="field" id="gtInstall"><option>A definir na vistoria</option><option>Vao acabado / alvenaria</option><option>Entre paredes</option><option>Sobrepor</option><option>Em perfil / caixilho</option><option>Fachada / estrutura</option><option>Borda de laje / guarda-corpo</option></select>')+
 '</div><h3>Medidas coletadas no local</h3><div class="formgrid">'+
 field('Largura superior (mm)','<input class="field" id="gtWT" type="number" min="0">')+
 field('Largura central (mm)','<input class="field" id="gtWM" type="number" min="0">')+
 field('Largura inferior (mm)','<input class="field" id="gtWB" type="number" min="0">')+
 field('Altura esquerda (mm)','<input class="field" id="gtHL" type="number" min="0">')+
 field('Altura central (mm)','<input class="field" id="gtHM" type="number" min="0">')+
 field('Altura direita (mm)','<input class="field" id="gtHR" type="number" min="0">')+
 field('Diagonal 1 (mm)','<input class="field" id="gtD1" type="number" min="0">')+
 field('Diagonal 2 (mm)','<input class="field" id="gtD2" type="number" min="0">')+
 '</div><h3>Checklist de vistoria</h3><div class="formgrid">'+
 check('gtPlumb','Prumo conferido')+check('gtLevel','Nivel conferido')+check('gtSquare','Esquadro / diagonais conferidos')+check('gtSupport','Base e pontos de fixacao avaliados')+check('gtInter','Interferencias e folgas verificadas')+check('gtAccess','Acesso e transporte avaliados')+check('gtRisk','Risco de impacto / queda avaliado')+check('gtMaker','Catalogo do fabricante conferido')+
 '</div><label style="display:block;margin-top:12px">Observacoes, recortes, furos e instrucoes<input class="field" id="gtNotes" placeholder="Descreva particularidades da obra"></label>'+
 '<div id="gtWarning" class="al-warning"></div><div class="toolbar" style="margin-top:14px;flex-wrap:wrap"><button class="primary" id="gtPdf">Gerar ficha PDF</button><button class="primary" id="gtSave">Salvar na nuvem</button><button id="gtNew">Novo levantamento</button></div><h3>Levantamentos salvos</h3><div id="gtSaved" class="muted">Carregando…</div>'+
 '<p class="muted" style="font-size:12px">Referencias: ABNT NBR 7199:2025; NBR 14207; serie NBR 10821; NBR 14697; NBR 14698:2025; NBR 14718; NBR 16259. Conferir edicao vigente e texto integral antes de especificar.</p>';
 host.appendChild(sec);
 $('gtType').onchange=warning;$('gtPdf').onclick=pdf;$('gtSave').onclick=save;
 $('gtNew').onclick=function(){current=null;sec.querySelectorAll('input').forEach(x=>{if(x.type==='checkbox')x.checked=false;else x.value=''});$('gtQty').value=1;$('gtPanels').value=2;warning()};
 warning();db.auth.getSession().then(function(r){if(r.data&&r.data.session)load()});db.auth.onAuthStateChange(function(e,s){if(s)load()});
}
function field(a,b){return '<label>'+a+b+'</label>'}
function check(id,t){return '<label style="display:flex;align-items:center;gap:8px;color:var(--text)"><input type="checkbox" id="'+id+'"> '+t+'</label>'}
function warning(){const t=$('gtType').value,critical=['sacada','guarda_corpo','fachada'].includes(t);$('gtWarning').innerHTML=critical?'<b>Validacao tecnica obrigatoria.</b> Sacadas, guarda-corpos e fachadas envolvem risco de queda, vento, ancoragem e desempenho do conjunto. A ficha nao dimensiona estrutura, vidro ou fixacao. Exigir projeto e validacao de profissional habilitado e fabricante.':'<b>Especificacao controlada.</b> Portas e areas adjacentes exigem selecao de vidro de seguranca conforme ABNT NBR 7199:2025. Nao escolher espessura apenas pela medida. Confirmar uso, apoios, ferragens e sistema.'}
function get(){
 const v=id=>$(id).value,n=id=>Number(v(id))||0,c=id=>$(id).checked;
 return {type:v('gtType'),client:v('gtClient').trim(),contact:v('gtContact').trim(),place:v('gtPlace').trim(),w:n('gtW'),h:n('gtH'),qty:Math.max(1,n('gtQty')),panels:Math.max(1,n('gtPanels')),glass:v('gtGlass'),thick:v('gtThick'),color:v('gtColor'),profile:v('gtProfile'),hardware:v('gtHardware'),opening:v('gtOpening'),install:v('gtInstall'),notes:v('gtNotes'),survey:{wt:n('gtWT'),wm:n('gtWM'),wb:n('gtWB'),hl:n('gtHL'),hm:n('gtHM'),hr:n('gtHR'),d1:n('gtD1'),d2:n('gtD2'),plumb:c('gtPlumb'),level:c('gtLevel'),square:c('gtSquare'),support:c('gtSupport'),inter:c('gtInter'),access:c('gtAccess'),risk:c('gtRisk'),maker:c('gtMaker')}};
}
function name(t){return (types.find(x=>x[0]===t)||[])[1]||t}
function validate(d){if(!d.client)return 'Informe cliente / obra.';if(d.w<=0||d.h<=0)return 'Informe largura e altura maiores que zero.';return ''}
function drawing(d){let out='',count=Math.min(6,d.panels),pw=240/count;for(let i=0;i<count;i++)out+='<rect x="'+(i*pw+2)+'" y="2" width="'+(pw-4)+'" height="296" fill="#d9edf8" fill-opacity=".55" stroke="#2878b8" stroke-width="2"/>';return '<svg viewBox="0 0 280 330" width="100%" style="max-width:420px"><g transform="translate(20 10)">'+out+'</g><text x="140" y="325" text-anchor="middle" font-size="12">Vao '+d.w+' × '+d.h+' mm · '+d.panels+' paineis</text></svg>'}
function pdf(){
 const d=get(),err=validate(d);if(err)return alert(err);
 const critical=['sacada','guarda_corpo','fachada'].includes(d.type),rows=[['Cliente / obra',d.client],['Contato',d.contact||'—'],['Local',d.place||'—'],['Sistema',name(d.type)],['Vao',d.w+' × '+d.h+' mm'],['Conjuntos / paineis',d.qty+' / '+d.panels],['Vidro',d.glass],['Espessura',d.thick],['Cor',d.color],['Perfil',d.profile||'A definir'],['Ferragens',d.hardware||'A definir'],['Funcionamento',d.opening],['Instalacao',d.install]];
 const survey=[['Larguras sup./centro/inf.',d.survey.wt+' / '+d.survey.wm+' / '+d.survey.wb+' mm'],['Alturas esq./centro/dir.',d.survey.hl+' / '+d.survey.hm+' / '+d.survey.hr+' mm'],['Diagonais',d.survey.d1+' / '+d.survey.d2+' mm']];
 const checks=[['Prumo',d.survey.plumb],['Nivel',d.survey.level],['Esquadro',d.survey.square],['Base / fixacao',d.survey.support],['Interferencias',d.survey.inter],['Acesso',d.survey.access],['Risco',d.survey.risk],['Catalogo',d.survey.maker]];
 const w=window.open('','_blank');if(!w)return alert('Permita pop-ups para gerar o PDF.');
 const table=a=>a.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join('');
 w.document.write('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Ficha tecnica Grangelli</title><style>@page{size:A4;margin:14mm}body{font:12px Arial;color:#17364f}h1{color:#2878b8}table{width:100%;border-collapse:collapse;margin:8px 0}td{padding:7px;border:1px solid #d5e4ed}td:first-child{font-weight:bold;width:35%}.warn{padding:12px;background:#fff3d6;border:1px solid #e9d18f;margin-top:15px}.drawing{text-align:center;margin:12px}</style><h1>GRANGELLI VIDROS · FICHA DE LEVANTAMENTO TECNICO</h1><p>Documento preliminar. Nao representa plano de corte ou dimensionamento estrutural.</p><table>'+table(rows)+'</table><div class="drawing">'+drawing(d)+'</div><h2>Medidas de campo</h2><table>'+table(survey)+'</table><h2>Checklist</h2><table>'+checks.map(r=>'<tr><td>'+r[0]+'</td><td>'+(r[1]?'Conferido':'Pendente / nao informado')+'</td></tr>').join('')+'</table><h2>Observacoes</h2><p>'+esc(d.notes||'—')+'</p><div class="warn"><b>'+(critical?'VALIDACAO TECNICA OBRIGATORIA':'ATENCAO A ESPECIFICACAO')+'</b><br>'+(critical?'Sacadas, guarda-corpos e fachadas requerem avaliacao do conjunto, cargas, ancoragens e substrato por profissional habilitado.':'Confirmar tipo e classe de seguranca do vidro conforme uso, apoios, ferragens e folgas do fabricante.')+' Esta ficha nao gera cortes, furos ou usinagens automaticamente.</div><p>Referencias: NBR 7199:2025, 14207, serie 10821, 14697, 14698:2025, 14718 e 16259. Consultar textos oficiais vigentes.</p><script>window.onload=function(){window.focus();setTimeout(function(){window.print()},250)}<\/script></html>');
 w.document.close();
}
async function save(){
 const d=get(),err=validate(d);if(err)return alert(err);
 const row={title:d.client+' · '+name(d.type),client_name:d.client,project_type:'gt_'+d.type,measurements:{width_mm:d.w,height_mm:d.h,quantity:d.qty,panels:d.panels,survey:d.survey},glass_spec:{type:d.glass,thickness:d.thick,color:d.color,profile:d.profile,hardware:d.hardware},materials:[],drawing:{type:d.type,opening:d.opening,installation:d.install},notes:['Contato: '+d.contact,'Local: '+d.place,d.notes].filter(Boolean).join('\n')};
 const q=current?await db.from('technical_projects').update({...row,updated_at:new Date().toISOString()}).eq('id',current).select().single():await db.from('technical_projects').insert(row).select().single();
 if(q.error)return alert('Falha ao salvar: '+q.error.message);current=q.data.id;await load();alert('Levantamento salvo na nuvem.');
}
async function load(){
 const el=$('gtSaved');if(!el)return;const q=await db.from('technical_projects').select('*').order('updated_at',{ascending:false});
 if(q.error){el.textContent='Erro ao carregar: '+q.error.message;return}records=(q.data||[]).filter(p=>String(p.project_type||'').startsWith('gt_'));
 el.innerHTML=records.map(p=>'<div class="cartrow"><div><b>'+esc(p.title)+'</b><small>'+esc(p.client_name||'')+' · '+new Date(p.updated_at||p.created_at).toLocaleString('pt-BR')+'</small></div><button data-open="'+p.id+'">Abrir</button><button class="danger" data-del="'+p.id+'">Excluir</button></div>').join('')||'Nenhum levantamento salvo.';
 el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>remove(b.dataset.del));
}
function open(id){
 const p=records.find(x=>x.id===id);if(!p)return;current=id;const m=p.measurements||{},g=p.glass_spec||{},dr=p.drawing||{},s=m.survey||{},n=String(p.notes||'');
 const set=(id,v)=>{if($(id))$(id).value=v==null?'':v};
 set('gtType',String(p.project_type||'').replace('gt_',''));set('gtClient',p.client_name);set('gtW',m.width_mm);set('gtH',m.height_mm);set('gtQty',m.quantity||1);set('gtPanels',m.panels||2);set('gtGlass',g.type);set('gtThick',g.thickness);set('gtColor',g.color);set('gtProfile',g.profile);set('gtHardware',g.hardware);set('gtOpening',dr.opening);set('gtInstall',dr.installation);set('gtContact',(n.match(/Contato: ([^\n]*)/)||[])[1]||'');set('gtPlace',(n.match(/Local: ([^\n]*)/)||[])[1]||'');set('gtNotes',n.split('\n').filter(x=>!x.startsWith('Contato: ')&&!x.startsWith('Local: ')).join('\n'));
 [['gtWT','wt'],['gtWM','wm'],['gtWB','wb'],['gtHL','hl'],['gtHM','hm'],['gtHR','hr'],['gtD1','d1'],['gtD2','d2']].forEach(x=>set(x[0],s[x[1]]));
 [['gtPlumb','plumb'],['gtLevel','level'],['gtSquare','square'],['gtSupport','support'],['gtInter','inter'],['gtAccess','access'],['gtRisk','risk'],['gtMaker','maker']].forEach(x=>$(x[0]).checked=!!s[x[1]]);
 warning();$('gtModule').scrollIntoView({behavior:'smooth'});
}
async function remove(id){if(!confirm('Excluir este levantamento?'))return;const q=await db.from('technical_projects').delete().eq('id',id);if(q.error)return alert(q.error.message);if(current===id)current=null;await load()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();