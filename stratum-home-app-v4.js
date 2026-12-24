(()=>{'use strict';
const SUP=['en','ja','es'],KEY='sp-office-lang';
const C={
 en:{
  brandSub:'Decision Intelligence',kicker:'AI SPEND · WORKFLOW · AGENTS',
  titleA:'See where AI leaks.',titleB:'Decide what to fix next.',
  lead:'For small teams paying for AI and SaaS: measure spend, workflow friction and agent economics before another renewal, automation project or expansion decision.',
  primary:'Start free scan',secondary:'Preview the output',f1:'No signup',f2:'No invented ROI',f3:'Self-serve, no calls',
  console:'DECISION CONSOLE · DEMO',live:'SAMPLE DATA',tabs:['Spend','Workflow','Agent'],
  state:['Spend control','Workflow fit','Agent economics'],desc:['Renewal and overlap exposure','Automation opportunity','Unit cost and control'],
  metric1:['Monthly exposure','Manual load','Cost / outcome'],metric2:['Review state','Automation fit','Authority state'],next:['Waste Calculator','Workflow Diagnostic','Agent Economics Calculator'],
  tryK:'TRY IT NOW',tryTitle:'Get an evidence signal in under a minute.',tryNote:'Use your own numbers. The result is directional, not a guaranteed saving or ROI.',
  spend:'Monthly AI / SaaS spend (USD)',idle:'Low-use or duplicate tools',hours:'Manual hours left / month',calc:'Calculate signal',
  resultLabel:'YOUR SIGNAL',resultLow:'Monitor first',resultMid:'Review now',resultHigh:'Worth a closer look',resultText:['No paid step is necessary yet. Keep the review cadence.','There is enough friction to inspect the top contracts or workflow.','The signal is strong enough to justify a structured review.'],resultIdle:'Your signal appears here',resultIdleText:'Enter your three numbers and press Calculate signal. Directional only — not a guaranteed saving or ROI.',
  openFree:'Open free tool',actionWorkflowAudit:'Run the free Workflow Diagnostic',actionSpendAudit:'See the $39 Decision Kit',actionRouteMap:'Review the route map',previewK:'OUTPUT PREVIEW',previewTitle:'See the artifact before you pay.',previewNote:'A paid layer should buy a concrete decision artifact, not more browsing. The free scan stops at a signal; the $39 Decision Kit turns it into a scored decision register and a 30-day action plan.',
  previewTabs:['Summary','Decision map','30-day actions'],
  pathK:'FREE FIRST',pathTitle:'Free, then $29 or $39 — by decision.',pathNote:'Nothing here needs a call or a booking. Buy the kit that matches the decision in front of you, or buy nothing yet.',
  tier1:'Free evidence',tier1p:'Calculators and diagnostics that can legitimately end with no purchase.',tier2:'Team Mini Readiness Audit',tier2p:'For one case only: you are about to give Google Workspace agents their own accounts. If that is not on your roadmap, skip it. Checkout is via Gumroad; from Japan the total is about ¥5,190 including consumption tax.',tier3:'Decision Kit',tier3p:'A reusable system for teams that can make the spend decision internally.',
  cta1:'Open free tools',cta2:'Get the $29 worksheet',cta3:'Buy $39 kit',
  finalTitle:'Do not buy more AI until the next dollar has a job.',finalText:'Start with evidence. Escalate only when the signal is strong enough.',finalCta:'Run the free scan',
  previewSummary:'Decision summary',previewSummaryP:'One-page management view with the issue, evidence and recommended next step.',
  previewMap:'Decision map',previewMapP:'Keep / Change / Stop logic with visible assumptions and risk notes.',
  previewAction:'Action path',previewActionP:'A bounded sequence for the next 30 days.'
 },
 ja:{
  brandSub:'意思決定インテリジェンス',kicker:'AI支出 · WORKFLOW · AGENT',
  titleA:'AIの漏れを見つける。',titleB:'次に直す場所を決める。',
  lead:'AI・SaaSにお金を払っている小規模チーム向け。支出、業務摩擦、Agent採算を測り、更新・自動化・追加投資の前に判断できる状態へ。',
  primary:'無料スキャンを始める',secondary:'成果物を先に見る',f1:'登録不要',f2:'架空ROIなし',f3:'自分で完結・通話なし',
  console:'DECISION CONSOLE · デモ',live:'サンプル値',tabs:['支出','Workflow','Agent'],
  state:['支出コントロール','Workflow適合','Agent採算'],desc:['更新・重複・低利用','自動化すべきか','成功1件あたりコスト'],
  metric1:['月間支出','手作業負荷','成功1件コスト'],metric2:['見直し状態','自動化適合','権限状態'],next:['Waste Calculator','Workflow診断','Agent採算Calculator'],
  tryK:'今ここで試す',tryTitle:'1分以内でEvidence Signalを出す。',tryNote:'自分の数字だけを使います。削減額やROIを保証する診断ではありません。',
  spend:'月間AI / SaaS支出（USD）',idle:'低利用・重複ツール数',hours:'残っている手作業時間 / 月',calc:'Signalを計算',
  resultLabel:'YOUR SIGNAL',resultLow:'まず監視',resultMid:'見直し推奨',resultHigh:'詳しく見る価値あり',resultText:['今すぐ有料へ進む必要はありません。定期見直しを続けてください。','上位契約またはWorkflowを確認する価値があります。','自分で構造化して点検する根拠が十分あります。'],resultIdle:'ここに結果が出ます',resultIdleText:'3つの数字を入れて「Signalを計算」を押してください。結果は目安で、削減額やROIの保証ではありません。',
  openFree:'無料ツールを開く',actionWorkflowAudit:'無料Workflow診断を使う',actionSpendAudit:'$39 Decision Kitを見る',actionRouteMap:'最適ルートを確認',previewK:'成果物プレビュー',previewTitle:'払う前に、届くものを見る。',previewNote:'Paid Layerで買うのは「説明」ではなく、具体的なDecision Artifactです。無料スキャンはSignalまで。$39 Decision Kitは、それをスコア付きの判断記録と30日アクションプランに変えます。',
  previewTabs:['要約','判断マップ','30日アクション'],
  pathK:'まず無料',pathTitle:'無料の次は、判断で $29 か $39。',pathNote:'通話も予約も要りません。目の前の判断に合う道具だけを買うか、まだ何も買わなくて大丈夫です。',
  tier1:'無料Evidence',tier1p:'Calculatorと診断。購入せず終了しても正解です。',tier2:'Team Mini Readiness Audit',tier2p:'対象は1つだけ。Google WorkspaceのAgentに専用アカウントを持たせる直前です。予定がなければ飛ばしてください。決済はGumroad経由で、日本からの総額は消費税込みで約¥5,190です。',tier3:'Decision Kit',tier3p:'支出の判断を社内でできるチーム向けの、再利用可能な仕組み。',
  cta1:'無料ツールを開く',cta2:'$29 ワークシートを見る',cta3:'$39 Kitを購入',
  finalTitle:'次の1ドルの役割が分かるまで、AIを増やさない。',finalText:'Evidenceから始め、Signalが十分な時だけ深く進みます。',finalCta:'無料スキャンを始める',
  previewSummary:'Decision Summary',previewSummaryP:'課題・Evidence・推奨Next Stepを1ページで確認。',
  previewMap:'Decision Map',previewMapP:'Keep / Change / Stopを、前提とRisk付きで整理。',
  previewAction:'30-Day Path',previewActionP:'次の30日で何を確認・停止・試験するかを限定。'
 },
 es:{
  brandSub:'Inteligencia de decisión',kicker:'GASTO AI · WORKFLOW · AGENTES',
  titleA:'Encuentra dónde se fuga AI.',titleB:'Decide qué arreglar después.',
  lead:'Para equipos pequeños que pagan por AI y SaaS: mide el gasto, la fricción de workflow y la economía de agentes antes de renovar, automatizar o ampliar.',
  primary:'Iniciar análisis gratis',secondary:'Ver el resultado antes',f1:'Sin registro',f2:'Sin ROI inventado',f3:'Autoservicio, sin llamadas',
  console:'CONSOLA DE DECISIÓN · DEMO',live:'DATOS DE EJEMPLO',tabs:['Gasto','Workflow','Agente'],
  state:['Control de gasto','Fit de workflow','Economía del agente'],desc:['Renovación y solapamiento','Oportunidad de automatización','Coste y control'],
  metric1:['Exposición mensual','Carga manual','Coste / resultado'],metric2:['Estado de revisión','Fit de automatización','Estado de autoridad'],next:['Waste Calculator','Diagnóstico Workflow','Calculadora de agente'],
  tryK:'PRUÉBALO',tryTitle:'Obtén una señal en menos de un minuto.',tryNote:'Usa tus propios números. No es una garantía de ahorro o ROI.',
  spend:'Gasto AI / SaaS mensual (USD)',idle:'Herramientas duplicadas o poco usadas',hours:'Horas manuales / mes',calc:'Calcular señal',
  resultLabel:'TU SEÑAL',resultLow:'Primero monitoriza',resultMid:'Revisar ahora',resultHigh:'Vale una mirada cercana',resultText:['No hace falta pagar todavía. Mantén la revisión.','Hay suficiente fricción para revisar contratos o workflow.','La señal justifica una revisión estructurada.'],resultIdle:'Tu señal aparece aquí',resultIdleText:'Introduce tus tres números y pulsa Calcular señal. Es orientativo: no garantiza ahorro ni ROI.',
  openFree:'Abrir herramienta gratis',actionWorkflowAudit:'Diagnóstico de workflow gratis',actionSpendAudit:'Ver el Decision Kit de $39',actionRouteMap:'Revisar rutas',previewK:'VISTA DEL RESULTADO',previewTitle:'Mira el artefacto antes de pagar.',previewNote:'La capa pagada compra una decisión concreta, no más navegación. El análisis gratis llega hasta una señal; el Decision Kit de $39 la convierte en un registro de decisiones puntuado y un plan de acción de 30 días.',
  previewTabs:['Resumen','Mapa','30 días'],
  pathK:'GRATIS PRIMERO',pathTitle:'Gratis; luego $29 o $39, según la decisión.',pathNote:'Nada aquí requiere una llamada ni una reserva. Compra la herramienta que encaje con tu decisión, o no compres nada todavía.',
  tier1:'Evidencia gratis',tier1p:'Calculadoras y diagnósticos que pueden terminar sin compra.',tier2:'Team Mini Readiness Audit',tier2p:'Solo para un caso: estás a punto de dar cuentas propias a agentes de Google Workspace. Si no está en tu plan, sáltalo. El pago es vía Gumroad; desde Japón el total es de unos ¥5.190 con el impuesto al consumo incluido.',tier3:'Decision Kit',tier3p:'Sistema reutilizable para equipos que deciden el gasto internamente.',
  cta1:'Abrir herramientas gratis',cta2:'Ver la hoja de $29',cta3:'Comprar kit $39',
  finalTitle:'No compres más AI hasta que el próximo dólar tenga un trabajo.',finalText:'Empieza con evidencia y profundiza solo cuando la señal lo justifique.',finalCta:'Iniciar análisis gratis',
  previewSummary:'Resumen de decisión',previewSummaryP:'Problema, evidencia y siguiente paso en una sola vista.',
  previewMap:'Mapa de decisión',previewMapP:'Keep / Change / Stop con supuestos y riesgos visibles.',
  previewAction:'Ruta 30 días',previewActionP:'Secuencia limitada para revisar, parar o probar.'
 }
};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let lang=(()=>{try{const q=new URLSearchParams(location.search).get('lang'),s=localStorage.getItem(KEY),b=(navigator.language||'en').slice(0,2).toLowerCase();return SUP.includes(q)?q:SUP.includes(s)?s:SUP.includes(b)?b:'en'}catch{return'en'}})();
let mode=0;
let calculated=false;
function t(k){return C[lang]?.[k]??C.en[k]??k}
function setText(){
 document.documentElement.lang=lang;try{localStorage.setItem(KEY,lang)}catch{}
 $$('[data-t]').forEach(el=>{const v=t(el.dataset.t);if(v!=null)el.textContent=v});
 $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 renderConsole();renderResult(true);renderPreview();
}
function renderConsole(){
 const score=[42,68,53][mode],metrics=[[ '$12.4k','REVIEW' ],['31 h','MED-HIGH'],['$7.80','BOUNDED']][mode];
 $('#console-state').textContent=t('state')[mode];$('#console-desc').textContent=t('desc')[mode];
 $('#console-score').textContent=score;$('#console-meter').style.width=score+'%';
 $('#metric-a-label').textContent=t('metric1')[mode];$('#metric-a').textContent=metrics[0];
 $('#metric-b-label').textContent=t('metric2')[mode];$('#metric-b').textContent=metrics[1];
 $('#console-next').textContent=t('next')[mode];
 const href=['/ai-saas-waste-calculator.html','/b2b/','/ai-agent-economics-calculator.html'][mode];$('#console-link').href=href;
 $$('.segment button').forEach((b,i)=>{b.textContent=t('tabs')[i];b.setAttribute('aria-selected',String(i===mode))});
 const pt=t('previewTabs')||[]; $$('.preview-tabs button').forEach((b,i)=>{if(pt[i])b.textContent=pt[i]});
}
function setSignalAction({score=0,spend=0,idle=0,hours=0}={}){
 const a=$('#signal-action'); if(!a)return;
 const label=a.querySelector('span');
 const spendScore=spend>=300000?28:spend>=100000?20:spend>=30000?10:4;
 const idleScore=Math.min(34,idle*8),hoursScore=Math.min(38,hours*1.2);
 delete a.dataset.product;
 if(score>=65){
  if(hoursScore>=Math.max(spendScore,idleScore)){
   a.href='/b2b/?utm_source=home_signal&utm_medium=owned_route&utm_campaign=workflow_diagnostic_qualified_traffic&utm_content=high_manual_load';
   a.dataset.analyticsId='home_signal_to_workflow_diagnostic';if(label)label.textContent=t('actionWorkflowAudit');
  }else{
   a.href='/ai-saas-spend-decision-kit.html?utm_source=home_signal&utm_medium=owned_route&utm_campaign=decision_kit_qualified_traffic&utm_content=high_spend_overlap';
   a.dataset.analyticsId='home_signal_to_decision_kit';a.dataset.product='ai_saas_spend_decision_kit';if(label)label.textContent=t('actionSpendAudit');
  }
 }else if(score>=32){
  a.href='/product-router.html?utm_source=home_signal&utm_medium=owned_route&utm_campaign=qualified_route&utm_content=mid_signal';
  a.dataset.analyticsId='home_signal_to_router';if(label)label.textContent=t('actionRouteMap');
 }else{
  a.href='/live-lab.html';a.dataset.analyticsId='home_signal_to_free_tools';if(label)label.textContent=t('openFree');
 }
}
function computeSignal(){
 const spend=Math.max(0,Number($('#spend').value)||0),idle=Math.max(0,Number($('#idle').value)||0),hours=Math.max(0,Number($('#hours').value)||0);
 const spendScore=spend>=300000?28:spend>=100000?20:spend>=30000?10:4,idleScore=Math.min(34,idle*8),hoursScore=Math.min(38,hours*1.2);
 const score=Math.min(100,Math.round(spendScore+idleScore+hoursScore));
 return{spend,idle,hours,score};
}
function paintResult({spend,idle,hours,score}){
 $('#signal').textContent=score;$('.ring').style.setProperty('--p',score);
 const band=score>=65?2:score>=32?1:0;$('#signal-title').textContent=[t('resultLow'),t('resultMid'),t('resultHigh')][band];$('#signal-text').textContent=t('resultText')[band];
 setSignalAction({score,spend,idle,hours});
 // Self-serve checkout for the mid band; the high band routes to the free diagnostic or the $39 kit page.
 const actions=$('.result-actions');
 let buy=$('#signal-self-serve-buy');
 if(actions&&!buy){
  buy=document.createElement('a');
  buy.id='signal-self-serve-buy';buy.className='btn';
  buy.href='https://buy.stripe.com/14AbJ2aV61YLewU9ZV6Zy10';
  buy.target='_blank';buy.rel='noopener noreferrer';
  buy.dataset.product='ai_saas_spend_decision_kit';
  buy.dataset.analyticsId='home_signal_self_serve_checkout_39';
  buy.addEventListener('click',()=>{try{window.scosCapture?.('home_signal_self_serve_checkout_clicked',{route:'spend_decision_kit_39',signal_band:'review_now'})}catch{}});
  actions.appendChild(buy);
 }
 if(buy){buy.hidden=!(score>=32&&score<65&&spend>0&&idle>0);buy.style.display=buy.hidden?'none':'';buy.textContent=lang==='ja'?'支出判断キットを$39で購入 ↗':lang==='es'?'Comprar kit de decisión · $39 ↗':'Buy Spend Decision Kit · $39 ↗';}
 let tm=$('#signal-team-mini');
 if(actions&&!tm){
  tm=document.createElement('a');
  tm.id='signal-team-mini';tm.className='btn ghost';
  tm.href='https://stratumpraxis.gumroad.com/l/team-mini-readiness-audit';
  tm.target='_blank';tm.rel='noopener noreferrer';
  tm.dataset.product='team_mini_readiness_audit';
  tm.dataset.analyticsId='home_signal_team_mini_29';
  actions.appendChild(tm);
 }
 if(tm){const show=score>=32&&score<65&&spend>0&&idle>0;tm.hidden=!show;tm.style.display=show?'':'none';tm.textContent=lang==='ja'?'Agentに専用アカウントを持たせる判断なら $29 Team Mini ↗':lang==='es'?'¿Cuentas propias para agentes? Team Mini · $29 ↗':'Giving agents their own accounts? Team Mini · $29 ↗';}
}
function calc(){
 const r=computeSignal();calculated=true;paintResult(r);
 try{window.scosCapture?.('home_signal_calculated',{score:r.score,spend:r.spend,idle:r.idle,hours:r.hours,route:$('#signal-action')?.dataset.analyticsId||''})}catch{}
}
function renderResult(initial=false){if(!initial)return;if(calculated){paintResult(computeSignal())}else{$('#signal').textContent='—';$('.ring').style.setProperty('--p',0);$('#signal-title').textContent=t('resultIdle');$('#signal-text').textContent=t('resultIdleText');setSignalAction()}}
function renderPreview(){
 const p=['previewSummary','previewMap','previewAction'][Number($('.preview-tabs button[aria-selected="true"]')?.dataset.pane||0)];
 const pp=p+'P';$('#preview-title').textContent=t(p);$('#preview-copy').textContent=t(pp);
}
function boot(){
 let signalStarted=false;
 const markSignalStarted=()=>{
  if(signalStarted)return;signalStarted=true;
  try{window.scosCapture?.('home_signal_started',{source:'home_scan',fields:3})}catch{}
 };
 ['#spend','#idle','#hours'].forEach(sel=>{$(sel)?.addEventListener('focus',markSignalStarted,{once:true});$(sel)?.addEventListener('input',markSignalStarted,{once:true})});
 $$('.segment button').forEach((b,i)=>b.addEventListener('click',()=>{mode=i;renderConsole()}));
 $$('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;setText()}));
 $('#calc').addEventListener('click',calc);
 $$('.preview-tabs button').forEach(b=>b.addEventListener('click',()=>{$$('.preview-tabs button').forEach(x=>x.setAttribute('aria-selected','false'));b.setAttribute('aria-selected','true');renderPreview()}));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduce){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -6%'});$$('.reveal').forEach(x=>io.observe(x))}
 else $$('.reveal').forEach(x=>x.classList.add('in'));
 setText();
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot,{once:true}):boot();
})();