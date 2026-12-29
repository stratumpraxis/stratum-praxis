/* Should I Automate This? — v1 simulator engine (successor of b2b-diagnostic-v3.js)
   Pure client-side. No total score: hard gates -> mode fits -> cost comparison -> evidence grade.
   State schema siat.v1 (design-v1.md §7). Shared economics schema stratum.econ.v1 (§4.1). */
(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
function capture(n,p){ if(window.scosCapture)window.scosCapture(n,p||{}); if(window.stratumB2BCapture)window.stratumB2BCapture(n,p||{}); }

/* ---------------- field definitions ---------------- */
const SEG={
 R1:{g:'readiness',opts:['written_tested','written_untested','in_head','different']},
 R2:{g:'readiness',opts:['structured','scattered','partly','unstructured']},
 R3:{g:'readiness',opts:['lt5','b5_20','b20_50','gt50','unknown']},
 C1:{g:'control',opts:['easy','internal','client','harm']},
 C2:{g:'control',opts:['always','high_value','straight_out','nothing']},
 C3:{g:'control',opts:['stop_rev','stop_part','no_stop','unknown']},
 E1:{g:'evidence',opts:['recent','old','estimated','not_measured']},
 E2:{g:'evidence',opts:['written_checked','informal','feel','no_check']},
 E3:{g:'evidence',opts:['yes_measured','yes_unmeasured','abandoned','never']}
};
SEG.V4={g:'value',opts:['yes','no','na']};
const NUMS=['V1','V2','V3'];
const ALL_INPUTS=['V1','V2','V3','R1','R2','R3','C1','C2','C3','E1','E2','E3'];
const XMAP={lt5:0.025,b5_20:0.125,b20_50:0.35,gt50:0.65};
const MODES=['HUMAN','RULES','ASSISTED','AGENT'];
const AUTONOMY={HUMAN:0,RULES:1,ASSISTED:2,AGENT:3};
const VALUE_FLOOR=100; /* USD/month, design §3.4 G5 */

/* ---------------- strings ---------------- */
const L={
en:{
 pageLabel:'SHOULD I AUTOMATE THIS? · AI INVESTMENT & WORKFLOW DECISION TOOL',
 pageTitle:'Should you automate this task — or keep it human?',
 pageNote:'One task, four ways to run it: human, rule-based software, AI-assisted, AI agent. Costs include the prompting, checking, fixing and maintaining — and the verdict is gated on safety and measured evidence, never a single score.',
 free:'Free',time:'~4 min',privacy:'No email · answers stay in your browser',panel:'ONE TASK · LIVE DECISION SIMULATOR',
 progress:(a,b)=>a+' / '+b+' inputs',
 groups:{
  task:{t:'THE TASK',s:'Name one recurring task. Everything below is judged for this task only.'},
  value:{t:'VALUE — WHAT IT COSTS TODAY',s:'The honest baseline. Coordination counts: chasing inputs, checking status and handing off are work.'},
  readiness:{t:'READINESS — COULD ANYTHING ELSE RUN IT?',s:'Whether the task is documented and stable enough for software or an agent to take over.'},
  control:{t:'CONTROL — WHAT HAPPENS WHEN IT GOES WRONG',s:'Safety gates are evaluated before any cost comparison. A blocked mode stays blocked at any price.'},
  evidence:{t:'EVIDENCE — WHAT IS ACTUALLY KNOWN',s:'Evidence grades the verdict, never you. “Not measured” is a valid result — it produces a measurement plan, not a fake number.'}
 },
 taskName:'Task name',taskNamePh:'e.g. Weekly client status report',
 doneDef:'What counts as done?',doneDefPh:'e.g. A report the client accepted without correction',doneDefHelp:'This defines one verified deliverable. Leave it empty and cost per verified deliverable will refuse to compute — on purpose.',
 fields:{
  V1:{label:'How often does this task run?',help:'Runs per month.',unit:'runs / month'},
  V2:{label:'Total human minutes per run',help:'Doing it, chasing inputs, checking status, handing off — all of it.',unit:'min / run'},
  V3:{label:'Fully loaded cost of the person doing it',help:'Salary + overhead, per hour.',unit:'$ / hour'},
  R1:{label:'Could a competent colleague run this from written steps alone?',opts:{written_tested:'Written & tested',written_untested:'Written, untested',in_head:'In someone’s head',different:'Different every time'}},
  R2:{label:'Where do the inputs live?',opts:{structured:'Structured, one place',scattered:'Digital but scattered',partly:'Partly paper, chat, email threads',unstructured:'Mostly unstructured (free text, calls, images)'}},
  R3:{label:'What share of cases break the standard path?',help:'Exceptions, missing information, judgment calls.',opts:{lt5:'Under 5%',b5_20:'5–20%',b20_50:'20–50%',gt50:'Over 50%',unknown:'Not measured'}},
  C1:{label:'Worst realistic outcome if one wrong output goes out unchecked',opts:{easy:'Easy to fix, internal only',internal:'Internal rework & delay',client:'Client-facing error',harm:'Money, legal, or safety harm'}},
  C2:{label:'Is there a human approval step before anything leaves?',opts:{always:'Yes, always',high_value:'Only for high-value cases',straight_out:'No — output goes straight out',nothing:'Nothing external is produced'}},
  C3:{label:'If it starts going wrong mid-run, can you stop it and undo what it did?',opts:{stop_rev:'One action stops it; effects reversible',stop_part:'Can stop; effects partly irreversible',no_stop:'No practical stop once started',unknown:'Not sure'}},
  E1:{label:'Is today’s time/cost for this task measured?',opts:{recent:'Measured in the last 90 days',old:'Measured once, older',estimated:'Estimated from memory',not_measured:'Not measured'}},
  E2:{label:'Is “good enough” defined so a checker can verify an output?',opts:{written_checked:'Written criteria, actually checked',informal:'Criteria exist, informal',feel:'Judged by feel',no_check:'No check happens'}},
  E3:{label:'Has any part of this task been automated or AI-assisted before?',opts:{yes_measured:'Yes — with measured results',yes_unmeasured:'Yes — never measured',abandoned:'Tried and abandoned',never:'Never tried'}}
 },
 notMeasured:'Not measured',notMeasuredOn:'Not measured — treated as unknown, never as zero',
 assumpTitle:'Mode assumptions — every number visible, every one editable',
 assump:{
  A2:'AI-assisted: human review + fix minutes per run (% of today’s minutes)',A3:'Agent: human gate-review minutes per run (% of today’s minutes)',
  A4:'Rule-based: allocated software cost ($/month)',A5:'AI cost per run — model + tools ($)',A6:'Agent: fixed platform cost ($/month)',
  A7r:'Maintenance, rule-based (min/month)',A7a:'Maintenance, agent (min/month)',A8:'Acceptance rate of AI output (% accepted without correction)',
  A9r:'Setup hours, rule-based',A9a:'Setup hours, AI-assisted',A9g:'Setup hours, agent'},
 assumpNote:'Blank money assumptions are not zero — the affected mode shows “add an assumption to price this mode”. Acceptance rate has no default: only a pilot measures it, and cost per verified deliverable stays uncomputed until it exists.',
 out:{
  verdict:'THE VERDICT',flow:'WORKFLOW — WHO DOES EACH STEP',modes:'FOUR MODES, SAME CONDITIONS',costs:'MONTHLY COST COMPARISON',
  gaps:'MISSING CONDITIONS & PRIORITY FIXES',test:'THE FIRST CONCRETE TEST',stays:'WHAT STAYS HUMAN',products:'IF YOU WANT A WORKING ARTIFACT',
  owner:{human:'Human',rules:'Rules / software',ai:'AI',gate:'Human gate'},
  steps:['Intake','Prepare inputs','Produce','Review / approve','Deliver'],
  bottleneck:(m)=>'The queue moves, it doesn’t disappear: review alone takes '+m+' min/month in this mode.',
  gateStep:'Mandatory human gate',
  modeNames:{HUMAN:'HUMAN',RULES:'RULE-BASED',ASSISTED:'AI-ASSISTED',AGENT:'AI AGENT'},
  fit:{recommended:'Recommended',viable:'Viable',conditional:'Conditional',poor:'Poor fit',blocked:'Blocked',capped:'Capped for now',pending:'Not enough inputs yet'},
  perMonth:'/mo',humanMin:(m)=>m+' human min/mo',setup:(h)=>'Setup ≈ '+h, payback:(m)=>'Payback ≈ '+m+' mo',paybackNever:'No payback — costs more than today',
  cpvd:'Cost / verified deliverable',cpvdRefusal:'Not computable yet — needs an acceptance rate, which only a pilot measures. The first test below measures exactly that.',
  cpvdRefusalHuman:'Not computable — with no acceptance check, “verified” output is undefined for this task.',
  addAssumption:'Add an assumption to price this mode',needInputs:'Needs more inputs',
  colMode:'Mode',colHuman:'Human min/mo',colLabor:'Labor $/mo',colTool:'Tool / AI $/mo',colTotal:'Total $/mo',colSetup:'Setup $',colCpvd:'Cost / verified deliverable',
  forecast:'FORECAST',measured:'MEASURED',forecastNote:'Every figure is a forecast unless its inputs are measured. Forecast and measured values are never blended.',
  grades:{A:'Evidence A · measured',B:'Evidence B · partly measured',C:'Evidence C · estimate-based',D:'Evidence D · not measured',none:'Evidence not graded yet'},
  noGaps:'No blocking conditions detected. The remaining risks are in the assumptions — pressure-test those.',
  noBuy:'No purchase recommended for this task.',noBuyNote:'Nothing in the verified catalogue matches what this result actually needs. A diagnosis that sometimes sells nothing is the point.',
  whyBlocked:'Blocked because: ',whyRec:'Recommended because: '
 },
 verdicts:{
  start:{h:'Not enough information yet',b:'Answer the inputs on the left. The verdict, the workflow and the costs update live — there is no submit button and no score.'},
  provisional:{h:'Provisional — evidence not graded yet',b:'The mode fits below are live, but the verdict stays provisional until the EVIDENCE questions are answered. Evidence is what separates a decision from an opinion.'},
  measure:{h:'Measure first',b:'This cannot be decided yet — and here is the smallest measurement that decides it. Mode fits still show, but they are unverified until the measured numbers exist.'},
  keep:{h:'Keep it human',b:'The honest answer for this task, at this volume, is to keep running it manually — and to re-run this check when the conditions named below change.'},
  redesign:{h:'Redesign the task first',b:'The standard path is the minority of cases and the safe modes are gated. Define the standard path before changing who — or what — runs it.'},
  adopt:{h:(m)=>'Adopt: '+m,b:'A clear winner on measured or partly measured evidence, with the safety gates satisfied. Roll out in a bounded way and compare realized numbers against this forecast.'},
  pilot:{h:(m)=>'Pilot first: '+m,b:'A winner exists, but the evidence or the control conditions say “prove it small first”. The pilot below is sized to produce the missing numbers.'}
 },
 rules:{
  g1blocked:'Full agent mode is blocked: the worst realistic outcome is money, legal or safety harm, and output can leave without approval or cannot be stopped (CONTROL answers).',
  g1cond:'Agent mode is conditional: it is only offered as “agent + mandatory human gate before release”, and the gate’s review time is charged in the costs.',
  g1condGate:'Agent mode is conditional: an approval gate has to be added before anything leaves, and its review time is charged.',
  g1verify:'Stop/rollback is unverified at high impact — treated as absent until verified. It is listed as a priority fix.',
  g2poor:'Rule-based automation is a poor fit: the standard path is the minority of cases, so the rules would encode the exception handling — the expensive part.',
  g2intake:'Rule-based automation is a poor fit at intake: inputs are mostly unstructured, so there is nothing stable for rules to key on.',
  g3cap:'Agent mode is capped: the procedure is not written down and inputs are scattered. An agent executes instructions — unwritten instructions are the setup project, and its cost belongs in the open.',
  g5:'The entire prize is under $100/month. Any setup, review and maintenance overhead eats it.',
  cheapest:'It is the cheapest surviving mode on the same inputs.',
  tie:'Within 10% of a less autonomous mode, the less autonomous mode wins — autonomy has to pay for itself.',
  survives:'It survives every gate and prices out on the inputs given.'
 },
 gaps:{
  proc:'<b>Procedure is not written down</b> — blocks agent mode and raises every setup cost. Write the steps a colleague could follow.',
  stop:'<b>No verified stop / rollback</b> — at this impact level, unverified control counts as no control. Verify it exists before any agent pilot.',
  gate:'<b>No approval step before output leaves</b> — add a human gate for client-facing or harmful output, or accept the exposure in writing.',
  blocked:'<b>Agent mode is blocked by the safety gate</b> — change the CONTROL conditions (approval step, stop mechanism) before revisiting it.',
  measure:'<b>Today’s cost is not measured</b> — every number downstream of it is a guess. The measurement card below is the fix.',
  criteria:'<b>No acceptance criteria</b> — without a checkable definition of “good enough”, no mode can claim verified deliverables.',
  exceptions:'<b>Exception rate not measured</b> — exception handling is where automation costs hide. Count it during the measurement window.',
  acceptance:'<b>Acceptance rate unknown</b> — cost per verified deliverable cannot be computed for AI modes until a pilot measures how much output is accepted without correction.',
  price:'<b>AI run cost not entered</b> — AI modes cannot be priced. Add the per-run model + tool cost in the assumptions drawer.'
 },
 test:{
  measureH:'Measure the baseline (1–2 weeks of normal work)',
  measureSteps:['Time the next 5 runs with a phone timer — doing, chasing, checking, handing off. That becomes the real “minutes per run”.','For each run, note whether the output was accepted without edits. That is the seed of an acceptance rate.','Write down what “good enough” means in one or two checkable lines.','Come back and enter the measured values — the verdict will grade itself A or B and the costs become decidable.'],
  pilotH:(m)=>'Run a bounded pilot: '+m,
  pilotSteps:(n)=>['Run the recommended mode on the next '+n+' cases, side by side with the current way.','Measure three things per case: human minutes, whether the output was accepted without correction, and corrections per output.','Decide with cost per verified deliverable against today’s human figure — not with impressions.'],
  adoptH:'Roll out bounded, then verify',
  adoptSteps:['Switch the next 20 runs to the recommended mode, keeping the approval gate exactly as modeled.','After two weeks, enter the realized minutes and acceptance counts (save this page’s JSON first).','If realized cost per verified deliverable beats the forecast, keep it. If not, the exit is cheap because the pilot was bounded.'],
  keepH:'No test. One trigger to re-check',
  keepSteps:(trig)=>['Re-run this simulator if '+trig+'.','Until then, the highest-value move is keeping the procedure written and the baseline measured, so the next check takes minutes.'],
  redesignH:'Define the standard path first',
  redesignSteps:['Write the procedure for the standard case only — the path most cases should take — plus a named list of exceptions.','Decide who owns each exception. That ownership list is the real automation spec.','Re-run this simulator with the written procedure as the readiness answer.'],
  abandoned:'First: find out why the last attempt was abandoned. A retry that ignores that reason repeats it.',
  trigVolume:(n)=>'monthly volume passes roughly '+n+' runs',trigGeneric:'volume, minutes per run, or the cost of the person doing it changes materially'
 },
 stays:{
  humanAll:'Everything — this task stays fully manual in this mode.',
  exceptions:(m)=>'Exceptions and judgment calls — about '+m+' min/month of human time stays.',
  oversight:(m)=>'Oversight and maintenance — about '+m+' min/month stays human.',
  review:(m)=>'Review, correction and sending — about '+m+' min/month stays human.',
  gate:(m)=>'The approval gate — about '+m+' min/month of human review stays.',
  accountability:'Final accountability stays human in every mode. Software does not sign.'
 },
 products:{
  control:{name:'Agent Control Auditor',price:'Free · Pro $29',inside:['Paste your agent setup; get the biggest control gaps — missing human gates, broad permissions, weak failure rules','Pro unlocks the full findings, authority detail, recommendations and a printable report'],delivery:'In-browser tool; Pro unlocks on the same page after Stripe checkout',cta:'Run the free auditor',sample:'Free tier is the sample'},
  kit:{name:'Spend Decision Kit',price:'$39',inside:['Tool inventory → annual exposure → scored keep / reduce / consolidate / review / cancel register','CSV export and a 30-day action plan'],delivery:'Stripe checkout opens the browser workspace immediately',cta:'Open the kit page',sample:'See the full contents first'},
  team:{name:'Team Mini Readiness Audit',price:'$29',inside:['One-case worksheet: who owns each team mini, what always needs a human yes','The first 14 days, measured'],delivery:'Gumroad-hosted download after checkout',cta:'Open on Gumroad',sample:'Contents listed on the Gumroad page'},
  invoice:{name:'Overdue Invoice Recovery Kit',price:'$29',inside:['A worked recovery sequence for an invoice that is already late','Templates and timing, not theory'],delivery:'Stripe checkout — the page after payment is the kit itself',cta:'See the kit on kits.html',sample:'Full contents on kits.html'}
 },
 util:{print:'Print decision record',json:'Export JSON',import:'Import JSON',csv:'Export costs CSV',reset:'Reset',econ:'Continue in the Agent Economics Calculator →',share:'Copy share link',copied:'Copied'},
 fine:'Answers never leave your browser. Costs are planning figures from your inputs and the visible assumptions — not a savings guarantee. “Not measured” is stored as unknown, never as zero.'
},
ja:{
 pageLabel:'SHOULD I AUTOMATE THIS? · AI投資・業務判断ツール',
 pageTitle:'この業務、自動化すべきか。人間のままが正解か。',
 pageNote:'1つの業務を4方式で比較します：人間／ルールベース／AI補助／AIエージェント。指示・確認・修正・保守のコストまで含め、判定は安全条件と実測の有無でゲートします。総合スコアは出しません。',
 free:'無料',time:'約4分',privacy:'メール不要 · 回答はブラウザ内に保持',panel:'1業務 · ライブ意思決定シミュレーター',
 groups:{
  task:{t:'業務',s:'繰り返し業務を1つ名指ししてください。以下の判定はすべてこの業務だけが対象です。'},
  value:{t:'VALUE — 現在のコスト',s:'正直な基準線。入力の催促・状況確認・引き継ぎも仕事として数えます。'},
  readiness:{t:'READINESS — 他の担い手が回せるか',s:'手順が文書化され安定しているか。ソフトウェアやエージェントに渡せる状態かを見ます。'},
  control:{t:'CONTROL — 失敗したときに何が起きるか',s:'安全ゲートはコスト比較より先に評価します。ブロックされた方式は、いくら安くても通りません。'},
  evidence:{t:'EVIDENCE — 実際に分かっていること',s:'証拠は判定の確度を決めるもので、あなたを採点するものではありません。「未計測」は有効な結果で、偽の数字ではなく測定手順を出します。'}
 },
 taskName:'業務名',taskNamePh:'例：週次クライアント進捗レポート',
 doneDef:'「完了」の定義は？',doneDefPh:'例：クライアントが修正なしで受け取ったレポート',doneDefHelp:'これが「検収済み成果物」1件の定義です。空欄のままでは成功単価は計算を拒否します。それが仕様です。',
 fields:{
  V1:{label:'この業務は月に何回発生しますか？',help:'月あたりの実行回数。',unit:'回 / 月'},
  V2:{label:'1回あたりの人間の総作業時間',help:'実作業・催促・状況確認・引き継ぎの全部。',unit:'分 / 回'},
  V3:{label:'担当者の完全負担コスト',help:'給与＋諸経費の時間単価。',unit:'$ / 時'},
  R1:{label:'手順書だけで、別の担当者が回せますか？',opts:{written_tested:'文書化され検証済み',written_untested:'文書化したが未検証',in_head:'特定の人の頭の中',different:'毎回やり方が違う'}},
  R2:{label:'入力データはどこにありますか？',opts:{structured:'構造化され1か所',scattered:'デジタルだが散在',partly:'紙・チャット・メールに一部',unstructured:'ほぼ非構造（自由記述・通話・画像）'}},
  R3:{label:'標準手順から外れるケースの割合は？',help:'例外・情報不足・判断が必要なケース。',opts:{lt5:'5%未満',b5_20:'5–20%',b20_50:'20–50%',gt50:'50%超',unknown:'未計測'}},
  C1:{label:'未チェックの誤出力が1件出た場合の最悪の現実的な結果',opts:{easy:'内部のみ・修正容易',internal:'内部の手戻り・遅延',client:'顧客向けの誤り',harm:'金銭・法務・安全の損害'}},
  C2:{label:'外に出る前に人間の承認ステップはありますか？',opts:{always:'常にある',high_value:'高額案件のみ',straight_out:'ない — そのまま出る',nothing:'外部に出るものはない'}},
  C3:{label:'実行中に異常が起きたら、止めて巻き戻せますか？',opts:{stop_rev:'1操作で停止・影響も巻き戻せる',stop_part:'停止可・影響は一部戻せない',no_stop:'始まったら実質止められない',unknown:'分からない'}},
  E1:{label:'現在の時間・コストは実測されていますか？',opts:{recent:'直近90日以内に実測',old:'一度測ったが古い',estimated:'記憶からの推定',not_measured:'未計測'}},
  E2:{label:'「十分な品質」が、検収者が確認できる形で定義されていますか？',opts:{written_checked:'明文化され実際に確認',informal:'基準はあるが非公式',feel:'感覚で判断',no_check:'確認自体がない'}},
  E3:{label:'この業務の一部でも自動化・AI補助を試したことは？',opts:{yes_measured:'ある — 実測結果あり',yes_unmeasured:'ある — 実測なし',abandoned:'試してやめた',never:'試したことがない'}}
 },
 notMeasured:'未計測',notMeasuredOn:'未計測 — 0ではなく「不明」として扱います',
 assumpTitle:'方式の前提条件 — すべての数字を表示し、すべて編集可能',
 assumpNote:'金額の前提が空欄なのは0ではなく、その方式は「前提を入れると価格が出ます」と表示されます。検収率に初期値はありません。測るのはパイロットだけであり、それが存在するまで成功単価は計算されません。',
 out:{
  verdict:'判定',flow:'業務フロー — 各工程の担い手',modes:'4方式・同じ条件で比較',costs:'月間コスト比較',
  gaps:'不足条件と優先改善',test:'最初に実施する具体的なテスト',stays:'人間が担い続ける作業',products:'実物の成果物が欲しい場合',
  steps:['受付','入力準備','作成','確認 / 承認','納品'],
  grades:{A:'証拠 A · 実測',B:'証拠 B · 一部実測',C:'証拠 C · 推定ベース',D:'証拠 D · 未計測',none:'証拠は未評価'},
  noBuy:'この業務には購入の推薦はありません。',noBuyNote:'検証済みカタログの中に、この結果が実際に必要とするものはありませんでした。時には何も売らない診断こそが、推薦の信用の源泉です。',
  forecast:'予測',measured:'実測'
 },
 verdicts:{
  start:{h:'まだ情報が足りません',b:'左の入力に答えてください。判定・フロー・コストはその場で更新されます。送信ボタンもスコアもありません。'},
  measure:{h:'まず測る',b:'現時点では判断できません。その判断を可能にする最小の測定がこれです。方式の適合は表示しますが、実測値が入るまで未検証扱いです。'},
  keep:{h:'人間のまま続ける',b:'この業務・この量では、手作業の継続が正直な答えです。下記の条件が変わったら再チェックしてください。'},
  redesign:{h:'先に業務を再設計する',b:'標準手順が少数派で、安全な方式はゲートに掛かっています。担い手を変える前に、標準手順を定義してください。'}
 },
 fine:'回答がブラウザの外に出ることはありません。コストはあなたの入力と表示された前提からの計画値で、削減の保証ではありません。「未計測」は0ではなく不明として保存されます。'
},
es:{
 pageLabel:'SHOULD I AUTOMATE THIS? · HERRAMIENTA DE DECISIÓN DE INVERSIÓN EN IA',
 pageTitle:'¿Deberías automatizar esta tarea — o mantenerla humana?',
 pageNote:'Una tarea, cuatro formas de ejecutarla: humana, software basado en reglas, asistida por IA, agente de IA. Los costes incluyen indicar, revisar, corregir y mantener — y el veredicto depende de la seguridad y la evidencia medida, nunca de una sola puntuación.',
 free:'Gratis',time:'~4 min',privacy:'Sin correo · las respuestas quedan en tu navegador',panel:'UNA TAREA · SIMULADOR DE DECISIÓN EN VIVO',
 groups:{
  task:{t:'LA TAREA',s:'Nombra una tarea recurrente. Todo lo siguiente se juzga solo para esta tarea.'},
  value:{t:'VALUE — LO QUE CUESTA HOY',s:'La base honesta. Coordinar también es trabajo: perseguir insumos, verificar estado y entregar.'},
  readiness:{t:'READINESS — ¿PODRÍA OTRO EJECUTARLA?',s:'Si la tarea está documentada y es lo bastante estable para software o un agente.'},
  control:{t:'CONTROL — QUÉ PASA CUANDO SALE MAL',s:'Las puertas de seguridad se evalúan antes que cualquier comparación de costes. Un modo bloqueado sigue bloqueado a cualquier precio.'},
  evidence:{t:'EVIDENCE — LO QUE REALMENTE SE SABE',s:'La evidencia califica el veredicto, nunca a ti. «No medido» es un resultado válido: produce un plan de medición, no una cifra falsa.'}
 },
 taskName:'Nombre de la tarea',taskNamePh:'p. ej. Informe semanal de estado al cliente',
 doneDef:'¿Qué cuenta como terminado?',doneDefPh:'p. ej. Un informe que el cliente aceptó sin correcciones',doneDefHelp:'Esto define un entregable verificado. Si queda vacío, el coste por entregable verificado se negará a calcularse — a propósito.',
 fields:{
  V1:{label:'¿Cuántas veces al mes se ejecuta esta tarea?',help:'Ejecuciones por mes.',unit:'veces / mes'},
  V2:{label:'Minutos humanos totales por ejecución',help:'Hacerla, perseguir insumos, verificar estado, entregar — todo.',unit:'min / vez'},
  V3:{label:'Coste completo de la persona que la hace',help:'Salario + cargas, por hora.',unit:'$ / hora'},
  R1:{label:'¿Podría un colega competente ejecutarla solo con pasos escritos?',opts:{written_tested:'Escrito y probado',written_untested:'Escrito, sin probar',in_head:'En la cabeza de alguien',different:'Distinto cada vez'}},
  R2:{label:'¿Dónde viven los insumos?',opts:{structured:'Estructurados, en un lugar',scattered:'Digitales pero dispersos',partly:'En parte papel, chat, correos',unstructured:'Mayormente no estructurados (texto libre, llamadas, imágenes)'}},
  R3:{label:'¿Qué proporción de casos se sale del camino estándar?',help:'Excepciones, información faltante, juicios.',opts:{lt5:'Menos del 5%',b5_20:'5–20%',b20_50:'20–50%',gt50:'Más del 50%',unknown:'No medido'}},
  C1:{label:'Peor resultado realista si una salida errónea sale sin revisar',opts:{easy:'Fácil de corregir, solo interno',internal:'Retrabajo y retraso internos',client:'Error de cara al cliente',harm:'Daño económico, legal o de seguridad'}},
  C2:{label:'¿Hay un paso de aprobación humana antes de que algo salga?',opts:{always:'Sí, siempre',high_value:'Solo en casos de alto valor',straight_out:'No — sale directamente',nothing:'No se produce nada externo'}},
  C3:{label:'Si empieza a salir mal a mitad de camino, ¿puedes detenerlo y deshacer lo hecho?',opts:{stop_rev:'Una acción lo detiene; efectos reversibles',stop_part:'Se puede detener; efectos en parte irreversibles',no_stop:'Sin detención práctica una vez iniciado',unknown:'No lo sé'}},
  E1:{label:'¿El tiempo/coste actual de esta tarea está medido?',opts:{recent:'Medido en los últimos 90 días',old:'Medido una vez, antiguo',estimated:'Estimado de memoria',not_measured:'No medido'}},
  E2:{label:'¿Está definido «suficientemente bueno» para que un revisor verifique una salida?',opts:{written_checked:'Criterios escritos, verificados de verdad',informal:'Criterios existen, informales',feel:'Se juzga por intuición',no_check:'No hay verificación'}},
  E3:{label:'¿Se ha automatizado o asistido con IA alguna parte de esta tarea?',opts:{yes_measured:'Sí — con resultados medidos',yes_unmeasured:'Sí — nunca medido',abandoned:'Se probó y se abandonó',never:'Nunca se probó'}}
 },
 notMeasured:'No medido',notMeasuredOn:'No medido — se trata como desconocido, nunca como cero',
 assumpTitle:'Supuestos por modo — cada número visible, cada uno editable',
 assumpNote:'Un supuesto de dinero en blanco no es cero: el modo afectado muestra «añade un supuesto para poner precio a este modo». La tasa de aceptación no tiene valor por defecto: solo un piloto la mide, y el coste por entregable verificado no se calcula hasta que exista.',
 out:{
  verdict:'EL VEREDICTO',flow:'FLUJO — QUIÉN HACE CADA PASO',modes:'CUATRO MODOS, MISMAS CONDICIONES',costs:'COMPARACIÓN DE COSTE MENSUAL',
  gaps:'CONDICIONES FALTANTES Y CORRECCIONES PRIORITARIAS',test:'LA PRIMERA PRUEBA CONCRETA',stays:'LO QUE SIGUE SIENDO HUMANO',products:'SI QUIERES UN ARTEFACTO QUE FUNCIONE',
  steps:['Entrada','Preparar insumos','Producir','Revisar / aprobar','Entregar'],
  grades:{A:'Evidencia A · medida',B:'Evidencia B · parcialmente medida',C:'Evidencia C · basada en estimaciones',D:'Evidencia D · no medida',none:'Evidencia aún sin calificar'},
  noBuy:'No se recomienda ninguna compra para esta tarea.',noBuyNote:'Nada del catálogo verificado coincide con lo que este resultado necesita realmente. Un diagnóstico que a veces no vende nada es el punto.',
  forecast:'PREVISIÓN',measured:'MEDIDO'
 },
 verdicts:{
  start:{h:'Aún no hay información suficiente',b:'Responde las entradas de la izquierda. El veredicto, el flujo y los costes se actualizan en vivo — no hay botón de enviar ni puntuación.'},
  measure:{h:'Medir primero',b:'Esto aún no se puede decidir — y aquí está la medición mínima que lo decide. Los ajustes de modo se muestran, pero no están verificados hasta que existan los números medidos.'},
  keep:{h:'Mantenerlo humano',b:'La respuesta honesta para esta tarea, a este volumen, es seguir haciéndola manualmente — y repetir esta comprobación cuando cambien las condiciones indicadas abajo.'},
  redesign:{h:'Rediseñar primero la tarea',b:'El camino estándar es minoría y los modos seguros están bloqueados por puertas. Define el camino estándar antes de cambiar quién — o qué — la ejecuta.'}
 },
 fine:'Las respuestas nunca salen de tu navegador. Los costes son cifras de planificación a partir de tus entradas y los supuestos visibles — no una garantía de ahorro. «No medido» se guarda como desconocido, nunca como cero.'
}};
function lang(){ try{ const l=localStorage.getItem('sp_b2b_locale'); if(['en','ja','es'].includes(l))return l; }catch(e){} return 'en'; }
function T(){ const l=lang(); if(l==='en')return L.en; const t={};
  const deep=(b,o)=>{ const out={}; for(const k in b){ if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])) out[k]=deep(b[k],(o&&typeof o[k]==='object')?o[k]:{}); else out[k]=(o&&o[k]!==undefined)?o[k]:b[k]; } if(o)for(const k in o){ if(!(k in out))out[k]=o[k]; } return out; };
  return deep(L.en,L[l]); }


/* ---- rally round 1 (2026-12-30) string additions ---- */
Object.assign(L.en.out,{
 configLabel:'RECOMMENDED CONFIGURATION',scenario:'What-if scenario — monthly volume:',
 scenCur:'Current volume',
 safety:'Safety',feasibility:'Feasibility',verifiability:'Verifiability',
 exceptionsNote:'Exceptions stay human',
 configLine:(parts)=>'Configuration: '+parts,
 stepOwnerSep:' · '
});
L.en.vlabel={start:'Not enough information yet',provisional:'Provisional verdict',measure:'Measure Before You Invest',keep:'Keep It Manual',redesign:'Fix the Workflow First',adopt:'Ready to Automate',pilot:'Run a Small Pilot'};
L.en.rules2={
 safetyBlocked:(m)=>m+' is blocked on safety: the worst realistic outcome is money, legal or safety harm, and output can leave without approval or cannot be stopped.',
 safetyCond:(m)=>m+' is conditional on safety: it runs only with a mandatory human gate before release, and the gate’s review time is charged.',
 safetyCondAdd:(m)=>m+' is conditional on safety: an approval gate must be added before anything leaves, and its review time is charged.',
 verifyBlocked:(m)=>m+' is blocked on verifiability: no acceptance check exists, so nobody can judge whether its output is correct, and there is no approval step to catch it.',
 verifyCond:(m)=>m+' is conditional on verifiability: output quality is currently judged by feel, which is too weak for unattended release at this impact level.',
 feasPoor:'Rule-based automation fails feasibility: there is no stable standard path or machine-readable intake to encode.',
 feasCap:'Agent mode is capped on feasibility: the inputs are mostly unstructured, so there is little stable material for an agent to act on.',
 g3cap:'Agent mode is capped: the procedure must be reproducible from written steps AND the output verifiable against criteria before an agent can be recommended.',
 g5note:'Consideration: the entire measurable prize is under $100/month.',
 g5keep:'The measurable prize is under $100/month and no non-cost value (speed, error reduction, after-hours coverage) is claimed in the inputs — setup, review and maintenance overhead eats the prize.',
 g5value:'The measurable prize is under $100/month, so the case rests on non-cost value (error reduction at this impact level), not on labor savings.',
 trackRecord:'No measured track record exists for automating this task yet, so the verdict is capped at a pilot — adoption waits for pilot data.',
 econTie:(b)=>'Costs within '+b+'% resolve to the less autonomous mode — autonomy has to pay for itself at this evidence level.'
};
L.en.log={
 title:'Baseline log — start measuring now, in this browser',
 note:'Log the next 5 cases or 7 days, whichever comes first. Five cases are an initial observation, not proof — they exist to replace estimates with a measured baseline. No registration; entries stay in this browser and resume under the same task.',
 work:'Work min',review:'Review min',rework:'Rework min',result:'Result',ok:'Success',ng:'Failure',add:'Add case',
 empty:'No cases logged yet.',cases:(n)=>n+' case(s) logged',avg:(w,a)=>'Avg total time '+w+' min/case · accepted without rework in '+a+'% of cases',
 apply:'Use the measured average as “minutes per run” and mark time as measured',
 csv:'Export log CSV',applied:'Applied. The verdict now grades on measured time.'
};
L.ja.vlabel={measure:'まず測る（投資の前に）',keep:'人間のまま続ける',redesign:'先に業務を直す',adopt:'自動化の準備完了',pilot:'小さく試す',start:'まだ情報が足りません',provisional:'暫定の判定'};
if(L.ja.out){ L.ja.out.configLabel='推奨構成'; L.ja.out.scenario='What-if シナリオ — 月間処理量：';
 L.ja.out.owner={human:'人間',rules:'ルール / ソフトウェア',ai:'AI',gate:'人間の承認ゲート'};
 L.ja.out.modeNames={HUMAN:'人間',RULES:'ルールベース',ASSISTED:'AI補助',AGENT:'AIエージェント'}; }

/* ---------------- state ---------------- */
function freshState(){ return {schema:'siat.v1',toolVersion:'b2b-successor-1',
 task:{name:'',deliverableDefinition:''},
 inputs:{V1:null,V2:null,V3:null,R1:null,R2:null,R3:null,C1:null,C2:null,C3:null,E1:null,E2:null,E3:null},
 assumptions:{A2:40,A3:15,A4:null,A5:null,A6:null,A7r:30,A7a:60,A8:null,A9r:4,A9a:2,A9g:16},
 scenario:1,measureId:null,computed:null,forecastSnapshot:null,measured:null,review:null,createdAt:null,updatedAt:null}; }
let state=freshState();
let viewMode=null, started=false, completed=false, lastVerdict=null;
const LS_KEY='siat.v1.state';
function save(){ try{ state.updatedAt=new Date().toISOString(); if(!state.createdAt)state.createdAt=state.updatedAt; localStorage.setItem(LS_KEY,JSON.stringify(state)); }catch(e){} syncEcon(); }
function syncEcon(){ try{ const i=state.inputs,A=state.assumptions,eco={};
  if(typeof i.V1==='number')eco.volume=Math.round(i.V1*state.scenario);
  if(typeof i.V2==='number')eco.humanMinutes=i.V2;
  if(typeof i.V3==='number'){eco.humanHourly=i.V3;eco.reviewHourly=i.V3;}
  if(typeof i.V2==='number')eco.reviewMinutes=Math.round(i.V2*(A.A3||15))/100;
  if(typeof A.A5==='number')eco.modelCost=A.A5;
  if(typeof A.A6==='number')eco.fixedCost=A.A6;
  localStorage.setItem('stratum.econ.v1',JSON.stringify(eco)); }catch(e){} }

/* ---------------- compute (pure) ---------------- */
const isNum=v=>typeof v==='number'&&isFinite(v);
function compute(st){
 const i=st.inputs,A=st.assumptions,t=T();
 const N=isNum(i.V1)?i.V1*st.scenario:null, Traw=isNum(i.V2)?i.V2:null, W=isNum(i.V3)?i.V3:null;
 const X=(i.R3&&i.R3!=='unknown')?XMAP[i.R3]:null;
 const answered=ALL_INPUTS.filter(k=>i[k]!==null&&i[k]!==undefined).length;
 /* Stage 1 — safety, per mode */
 const safety={HUMAN:'open',ASSISTED:'open',RULES:'open',AGENT:'open'}; const safetyWhy={};
 if(i.C1&&i.C2&&i.C3){
  for(const m of ['RULES','AGENT']){
   if(i.C1==='harm'&&(i.C2==='straight_out'||i.C3==='no_stop')){ safety[m]='blocked'; safetyWhy[m]='blocked'; }
   else if((i.C1==='harm'||i.C1==='client')&&i.C2==='straight_out'){ safety[m]='conditional'; safetyWhy[m]='add'; }
   else if((i.C1==='harm'||i.C1==='client')&&(i.C2==='always'||i.C2==='high_value')&&i.C3!=='no_stop'){ safety[m]='conditional'; safetyWhy[m]='gate'; }
   else if(i.C1==='harm'&&i.C3==='stop_part'){ safety[m]='conditional'; safetyWhy[m]='gate'; }
   else if(i.C3==='unknown'&&(i.C1==='client'||i.C1==='harm')){ safety[m]='conditional'; safetyWhy[m]='verify'; }
  }
 }
 /* Stage 2 — feasibility */
 const feas={HUMAN:'ok',ASSISTED:'ok',RULES:'ok',AGENT:'ok'};
 if(i.R2==='unstructured'){ feas.RULES='poor'; feas.AGENT='capped'; }
 if(i.R1==='different'||i.R3==='gt50') feas.RULES='poor';
 /* Stage 3 — verifiability */
 const verif={HUMAN:'ok',ASSISTED:'ok',RULES:'ok',AGENT:'ok'};
 if(i.E2==='no_check'){
   for(const m of ['RULES','AGENT']){ if(i.C2==='always'||i.C2==='high_value')verif[m]='conditional'; else verif[m]='blocked'; }
 } else if(i.E2==='feel'&&(i.C1==='client'||i.C1==='harm')){ verif.AGENT='conditional'; }
 /* G3 revised — reproducible AND verifiable (caps AGENT) */
 const reproducible=(i.R1==='written_tested'||i.R1==='written_untested');
 const verifiable=(i.E2==='written_checked'||i.E2==='informal');
 const g3cap=(i.R1&&i.E2)&&(!reproducible||!verifiable);
 /* resolve fit per mode: blocked > poor > capped > conditional > viable */
 const fits={};
 for(const m of MODES){
   let f='viable',why=[];
   if(safety[m]==='blocked'){f='blocked';why.push(t.rules2.safetyBlocked(t.out.modeNames[m]));}
   else if(verif[m]==='blocked'){f='blocked';why.push(t.rules2.verifyBlocked(t.out.modeNames[m]));}
   else if(feas[m]==='poor'){f='poor';why.push(t.rules2.feasPoor);}
   else if(m==='AGENT'&&(feas.AGENT==='capped'||g3cap)){f='capped';why.push(feas.AGENT==='capped'?t.rules2.feasCap:t.rules2.g3cap);}
   else if(safety[m]==='conditional'||verif[m]==='conditional'){f='conditional';
     if(safety[m]==='conditional')why.push(safetyWhy[m]==='add'?t.rules2.safetyCondAdd(t.out.modeNames[m]):t.rules2.safetyCond(t.out.modeNames[m]));
     if(verif[m]==='conditional'&&safety[m]!=='conditional')why.push(t.rules2.verifyCond(t.out.modeNames[m]));}
   fits[m]={state:f,why};
 }
 /* Stage 4 — evidence grade */
 let grade=null;
 if(i.E1&&i.E2){
   if(i.E1==='not_measured'||i.E2==='no_check')grade='D';
   else if(i.E1==='recent'&&i.E2==='written_checked')grade='A';
   else if(i.E1==='recent'||i.E1==='old'||(i.E1==='estimated'&&i.E2==='written_checked'))grade='B';
   else grade='C';
 }
 /* Stage 5 — economics */
 const attAdj=A.A8?1/(A.A8/100):1, attMissing=!A.A8;
 function cost(m){
   const miss=[]; let humanMin=null,tool=null,setup=null;
   if(m==='HUMAN'){ humanMin=(Traw!=null&&N!=null)?Traw*N:null; tool=0; setup=0; }
   if(m==='RULES'){ const per=(Traw!=null&&X!=null)?Traw*X+3:null; humanMin=(per!=null&&N!=null)?per*N+(A.A7r||0):null;
     tool=isNum(A.A4)?A.A4:null; if(tool===null)miss.push('A4'); setup=isNum(A.A9r)&&W!=null?A.A9r*W:null; }
   if(m==='ASSISTED'){ const rev=Traw!=null?Traw*(A.A2||0)/100:null; humanMin=(rev!=null&&N!=null)?rev*N:null;
     tool=(isNum(A.A5)&&N!=null)?A.A5*N*attAdj:null; if(!isNum(A.A5))miss.push('A5'); setup=isNum(A.A9a)&&W!=null?A.A9a*W:null; }
   if(m==='AGENT'){ const gate=Traw!=null?Traw*(A.A3||0)/100:null, exc=(Traw!=null&&X!=null)?Traw*X:null;
     humanMin=(gate!=null&&exc!=null&&N!=null)?(gate+exc)*N+(A.A7a||0):null;
     tool=(isNum(A.A5)&&N!=null&&isNum(A.A6))?A.A5*N*attAdj+A.A6:null; if(!isNum(A.A5))miss.push('A5'); if(!isNum(A.A6))miss.push('A6');
     setup=isNum(A.A9g)&&W!=null?A.A9g*W:null; }
   const labor=(humanMin!=null&&W!=null)?humanMin/60*W:null;
   const total=(labor!=null&&tool!=null)?labor+tool:null;
   if(N===null)miss.push('V1'); if(Traw===null)miss.push('V2'); if(W===null)miss.push('V3');
   if((m==='RULES'||m==='AGENT')&&X===null)miss.push('R3');
   /* cost per verified deliverable + refusal rule */
   const defOk=(st.task.deliverableDefinition||'').trim().length>0;
   let cpvd=null,cpvdState='ok';
   const acceptance=(m==='HUMAN'||m==='RULES')?((i.E2==='no_check')?null:1):(A.A8?A.A8/100:null);
   if(!defOk)cpvdState='nodef';
   else if(acceptance===null)cpvdState=(m==='HUMAN'||m==='RULES')?'refusalHuman':'refusal';
   else if(total===null||N===null)cpvdState='needinputs';
   else cpvd=total/(N*acceptance);
   const tag=((m==='HUMAN'||m==='RULES')&&i.E1==='recent')?'ms':'fc';
   return {humanMin,labor,tool,total,setup,cpvd,cpvdState,miss,tag};
 }
 const costs={}; for(const m of MODES)costs[m]=cost(m);
 const humanTotal=costs.HUMAN.total;
 for(const m of MODES){ const c=costs[m];
   c.payback=(m!=='HUMAN'&&c.total!=null&&humanTotal!=null&&c.setup!=null)?(humanTotal>c.total?c.setup/(humanTotal-c.total):-1):null; }
 /* verdict derivation — gate order: safety/feasibility/verifiability (in fits) -> evidence -> economics */
 const survivors=MODES.filter(m=>!['blocked','poor','capped'].includes(fits[m].state));
 let recommended=null,verdict='start',reasons=[];
 const tieBand=grade==='A'?10:grade==='B'?15:25;
 if(answered===0&&!(st.task.name||'').trim()){ verdict='start'; }
 else if(grade==='D'){ verdict='measure'; recommended=null; }
 else if(i.R3==='gt50'&&fits.RULES.state==='poor'&&(fits.AGENT.state==='blocked'||fits.AGENT.state==='conditional'||fits.AGENT.state==='capped')){ verdict='redesign'; }
 else{
   const priced=survivors.filter(m=>costs[m].total!=null).sort((a,b)=>costs[a].total-costs[b].total);
   if(priced.length){ let best=priced[0];
     for(const m of priced){ if(AUTONOMY[m]<AUTONOMY[best]&&costs[m].total<=costs[best].total*(1+tieBand/100))best=m; }
     recommended=best; if(best!==priced[0])reasons.push(t.rules2.econTie(tieBand)); else reasons.push(t.rules.cheapest);
   } else { recommended=survivors.slice().sort((a,b)=>AUTONOMY[a]-AUTONOMY[b])[0]; reasons.push(t.rules.survives); }
   if(recommended==='HUMAN')verdict='keep';
   else if(grade==='C'||fits[recommended].state==='conditional')verdict='pilot';
   else verdict='adopt';
   /* track record cap: no measured automation history -> no ADOPT */
   if(verdict==='adopt'&&(i.E3==='never'||i.E3==='yes_unmeasured'||i.E3==='abandoned')){ verdict='pilot'; reasons.push(t.rules2.trackRecord); }
   if(grade===null)verdict='provisional';
 }
 const prize=(N!=null&&Traw!=null&&W!=null)?N*Traw/60*W:null; /* G5 handled by the round-2 wrapper */
 /* fired-rule reasons from fits */
 for(const m of MODES)for(const w of fits[m].why)reasons.push(w);
 /* step-level configuration for the recommended mode */
 const cfgMode=recommended||'HUMAN';
 const gateApplies=(cfgMode==='AGENT'&&(fits.AGENT.state==='conditional'||i.C2==='always'||i.C2==='high_value'));
 const owners={ HUMAN:['human','human','human','human','human'],
   RULES:['rules','rules','rules','human','rules'],
   ASSISTED:['human','ai','ai','human','human'],
   AGENT:['ai','ai','ai',gateApplies?'gate':'ai','ai'] }[cfgMode];
 /* gaps, ordered */
 const gaps=[];
 if(g3cap)gaps.push({h:t.gaps.proc});
 if(fits.AGENT.state==='blocked')gaps.push({h:t.gaps.blocked});
 if(i.C3==='unknown'&&(i.C1==='client'||i.C1==='harm'))gaps.push({h:t.gaps.stop});
 if(i.C2==='straight_out'&&(i.C1==='client'||i.C1==='harm')&&fits.AGENT.state!=='blocked')gaps.push({h:t.gaps.gate});
 if(i.E1==='not_measured')gaps.push({h:t.gaps.measure});
 if(i.E2==='no_check')gaps.push({h:t.gaps.criteria});
 if(i.R3==='unknown')gaps.push({h:t.gaps.exceptions});
 if(!A.A8&&(fits.ASSISTED.state==='viable'||fits.ASSISTED.state==='conditional'||fits.AGENT.state==='viable'||fits.AGENT.state==='conditional'))gaps.push({h:t.gaps.acceptance});
 if(!isNum(A.A5)&&(fits.ASSISTED.state!=='blocked'&&fits.AGENT.state!=='blocked'))gaps.push({h:t.gaps.price});
 return {answered,grade,fits,costs,verdict,recommended,reasons,gaps,owners,cfgMode,prize,tieBand,
   snapshot:{verdict:verdict,recommended:recommended,grade:grade}};
}

/* ---------------- formatting / helpers ---------------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt$=v=>v==null||!isFinite(v)?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:v<10?2:0}).format(v);
const fmtN=v=>v==null||!isFinite(v)?'—':new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(v));
const tagHtml=tag=>'<span class="tag '+(tag==='ms'?'ms':'fc')+'">'+(tag==='ms'?T().out.measured:T().out.forecast)+'</span>';

/* ---------------- inputs rendering ---------------- */
function segHtml(key){ const t=T(),f=t.fields[key];
 return '<div class="siat-field"><span class="f-label" id="lb-'+key+'">'+esc(f.label)+'</span>'+(f.help?'<p class="f-help">'+esc(f.help)+'</p>':'')+
 '<div class="siat-seg" role="group" aria-labelledby="lb-'+key+'">'+SEG[key].opts.map(o=>'<button type="button" data-seg="'+key+'" data-val="'+o+'" aria-pressed="'+String(state.inputs[key]===o)+'">'+esc(f.opts[o])+'</button>').join('')+'</div></div>'; }
function numHtml(key){ const t=T(),f=t.fields[key],v=state.inputs[key],unk=v==='unknown';
 return '<div class="siat-field"><label for="in-'+key+'">'+esc(f.label)+'</label><p class="f-help">'+esc(f.help||'')+'</p>'+
 '<div class="num-row"><button type="button" class="step-btn" data-step="'+key+'|-1" aria-label="-">−</button>'+
 '<input type="number" id="in-'+key+'" min="0" step="any" value="'+(isNum(v)?v:'')+'" '+(unk?'disabled':'')+' placeholder="'+esc(f.unit)+'">'+
 '<button type="button" class="step-btn" data-step="'+key+'|1" aria-label="+">+</button></div>'+
 '<button type="button" class="unknown-toggle" data-unk="'+key+'" aria-pressed="'+String(unk)+'">'+(unk?t.notMeasuredOn:t.notMeasured)+'</button></div>'; }
function renderInputs(){ const t=T(),host=$('#siat-inputs'); if(!host)return;
 const a=t.assump, A=state.assumptions;
 const aField=(k,label)=>'<div class="a-field"><label for="as-'+k+'">'+esc(label)+'</label><input type="number" id="as-'+k+'" min="0" step="any" data-assump="'+k+'" value="'+(isNum(A[k])?A[k]:'')+'"></div>';
 host.innerHTML=
 '<div class="siat-group"><h3>'+esc(t.groups.task.t)+'</h3><p class="g-sub">'+esc(t.groups.task.s)+'</p>'+
 '<div class="siat-field"><label for="task-name">'+esc(t.taskName)+'</label><input type="text" id="task-name" value="'+esc(state.task.name)+'" placeholder="'+esc(t.taskNamePh)+'"></div>'+
 '<div class="siat-field"><label for="task-done">'+esc(t.doneDef)+'</label><input type="text" id="task-done" value="'+esc(state.task.deliverableDefinition)+'" placeholder="'+esc(t.doneDefPh)+'"><p class="f-help">'+esc(t.doneDefHelp)+'</p></div></div>'+
 '<div class="siat-group"><h3>'+esc(t.groups.value.t)+'</h3><p class="g-sub">'+esc(t.groups.value.s)+'</p>'+numHtml('V1')+numHtml('V2')+numHtml('V3')+segHtml('V4')+'</div>'+
 '<div class="siat-group"><h3>'+esc(t.groups.readiness.t)+'</h3><p class="g-sub">'+esc(t.groups.readiness.s)+'</p>'+segHtml('R1')+segHtml('R2')+segHtml('R3')+'</div>'+
 '<div class="siat-group"><h3>'+esc(t.groups.control.t)+'</h3><p class="g-sub">'+esc(t.groups.control.s)+'</p>'+segHtml('C1')+segHtml('C2')+segHtml('C3')+'</div>'+
 '<div class="siat-group"><h3>'+esc(t.groups.evidence.t)+'</h3><p class="g-sub">'+esc(t.groups.evidence.s)+'</p>'+segHtml('E1')+segHtml('E2')+segHtml('E3')+'</div>'+
 '<details class="siat-assump"><summary>'+esc(t.assumpTitle)+'</summary><div class="a-grid">'+
 aField('A2',a.A2)+aField('A3',a.A3)+aField('A4',a.A4)+aField('A5',a.A5)+aField('A6',a.A6)+aField('A7r',a.A7r)+aField('A7a',a.A7a)+aField('A8',a.A8)+aField('A9r',a.A9r)+aField('A9a',a.A9a)+aField('A9g',a.A9g)+
 '</div><p class="a-note">'+esc(t.assumpNote)+'</p></details>';
 /* listeners */
 $('#task-name').addEventListener('input',e=>{state.task.name=e.target.value;touch();});
 $('#task-done').addEventListener('input',e=>{state.task.deliverableDefinition=e.target.value;touch();});
 $$('[data-seg]',host).forEach(b=>b.addEventListener('click',()=>{ const k=b.dataset.seg; state.inputs[k]=b.dataset.val;
   $$('[data-seg="'+k+'"]',host).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); touch(); }));
 $$('[data-step]',host).forEach(b=>b.addEventListener('click',()=>{ const [k,d]=b.dataset.step.split('|'); const cur=isNum(state.inputs[k])?state.inputs[k]:0;
   state.inputs[k]=Math.max(0,cur+Number(d)*(k==='V3'?1:1)); const inp=$('#in-'+k); if(inp)inp.value=state.inputs[k]; touch(); }));
 for(const k of NUMS){ const inp=$('#in-'+k); if(inp)inp.addEventListener('input',()=>{ const v=inp.value.trim(); state.inputs[k]=v===''?null:Number(v); touch(false); });
   const unk=$('[data-unk="'+k+'"]',host); if(unk)unk.addEventListener('click',()=>{ state.inputs[k]=state.inputs[k]==='unknown'?null:'unknown'; renderInputs(); touch(); }); }
 $$('[data-assump]',host).forEach(inp=>inp.addEventListener('input',()=>{ const v=inp.value.trim(); state.assumptions[inp.dataset.assump]=v===''?null:Number(v); touch(false); }));
}
let saveTimer=null;
function touch(saveNow=true){ if(!started){started=true;capture('b2b_diagnostic_start',{});capture('siat_started',{});}
 if(saveNow)save(); else { clearTimeout(saveTimer); saveTimer=setTimeout(save,400); }
 renderOutputs(); }

/* ---------------- flow diagram (hand-rolled SVG) ---------------- */
const OWNER_COLORS={human:'#94a3b8',rules:'#3ab6f5',ai:'#1fe0ae',gate:'#ffcf5c'};
function flowSvg(c,mode){ const t=T(),owners=c.owners&&mode===c.cfgMode?c.owners:ownersFor(mode,c);
 const steps=t.out.steps, wide=($('#siat-outputs')?.clientWidth||700)>560;
 const reviewMin=reviewMinutesFor(mode,c), savedMin=savedMinutesFor(mode,c);
 const bottleneck=reviewMin!=null&&savedMin!=null&&savedMin>0&&reviewMin>=savedMin;
 let boxes='';
 const label=(x,y,txt,fill,size,bold)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" '+(bold?'font-weight="700" ':'')+'text-anchor="middle">'+esc(txt)+'</text>';
 if(wide){ const bw=132,bh=56,gap=18,x0=6,y0=8,W=bw*5+gap*4+12,H=118;
   steps.forEach((s,idx)=>{ const x=x0+idx*(bw+gap),o=owners[idx],col=OWNER_COLORS[o];
     boxes+='<rect x="'+x+'" y="'+y0+'" width="'+bw+'" height="'+bh+'" rx="10" fill="#0d1524" stroke="'+col+'" stroke-width="'+(idx===3&&bottleneck?3:1.6)+'"/>';
     boxes+=label(x+bw/2,y0+22,s,'#e9eff8',12.5,true)+label(x+bw/2,y0+42,t.out.owner[o],col,11.5,false);
     if(idx<4)boxes+='<text x="'+(x+bw+gap/2)+'" y="'+(y0+32)+'" fill="#5b6b82" font-size="14" text-anchor="middle">→</text>';
     if(idx===3&&owners[3]==='gate')boxes+=label(x+bw/2,y0+bh+16,t.out.gateStep,'#ffcf5c',10.5,true);
   });
   if(bottleneck)boxes+=label(W/2,H-4,t.out.bottleneck(fmtN(reviewMin)),'#ffcf5c',11,true);
   return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t.out.flow)+'">'+boxes+'</svg>';
 } else { const bw=250,bh=44,gap=12,x0=5,y0=6,W=bw+10,H=5*bh+4*gap+26;
   steps.forEach((s,idx)=>{ const y=y0+idx*(bh+gap),o=owners[idx],col=OWNER_COLORS[o];
     boxes+='<rect x="'+x0+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="10" fill="#0d1524" stroke="'+col+'" stroke-width="'+(idx===3&&bottleneck?3:1.6)+'"/>';
     boxes+=label(x0+bw/2,y+19,s,'#e9eff8',12.5,true)+label(x0+bw/2,y+36,t.out.owner[o],col,11,false);
     if(idx<4)boxes+='<text x="'+(x0+bw/2)+'" y="'+(y+bh+11)+'" fill="#5b6b82" font-size="12" text-anchor="middle">↓</text>';
   });
   if(bottleneck)boxes+=label(W/2,H-4,t.out.bottleneck(fmtN(reviewMin)),'#ffcf5c',10.5,true);
   return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t.out.flow)+'">'+boxes+'</svg>';
 } }
function ownersFor(mode,c){ const i=state.inputs,gate=(mode==='AGENT'&&(c.fits.AGENT.state==='conditional'||i.C2==='always'||i.C2==='high_value'));
 return {HUMAN:['human','human','human','human','human'],RULES:['rules','rules','rules','human','rules'],
 ASSISTED:['human','ai','ai','human','human'],AGENT:['ai','ai','ai',gate?'gate':'ai','ai']}[mode]; }
function reviewMinutesFor(mode,c){ const i=state.inputs,A=state.assumptions; if(!isNum(i.V1)||!isNum(i.V2))return null; const N=i.V1*state.scenario,Tm=i.V2,X=(i.R3&&i.R3!=='unknown')?XMAP[i.R3]:null;
 if(mode==='RULES')return X==null?null:(Tm*X+3)*N; if(mode==='ASSISTED')return Tm*(A.A2||0)/100*N;
 if(mode==='AGENT')return Tm*(A.A3||0)/100*N; return 0; }
function savedMinutesFor(mode,c){ const i=state.inputs,A=state.assumptions; if(!isNum(i.V1)||!isNum(i.V2))return null;
 const N=i.V1*state.scenario,Tm=i.V2,X=(i.R3&&i.R3!=='unknown')?XMAP[i.R3]:null;
 if(mode==='RULES')return X==null?null:Tm*(1-X)*N;
 if(mode==='ASSISTED')return Tm*(1-(A.A2||0)/100)*N;
 if(mode==='AGENT')return X==null?null:(Tm-Tm*(A.A3||0)/100-Tm*X)*N;
 return 0; }

/* ---------------- measurement log ---------------- */
function logKey(){ if(!state.measureId){ state.measureId='task-'+Math.random().toString(36).slice(2,9); save(); } return 'siat.log.'+state.measureId; }
function getLog(){ try{ const raw=JSON.parse(localStorage.getItem(logKey())||'null');
   if(Array.isArray(raw))return raw; if(raw&&raw.schema==='siat.measure.v1'&&Array.isArray(raw.entries))return raw.entries; return []; }catch(e){ return []; } }
function setLog(a){ try{ localStorage.setItem(logKey(),JSON.stringify({schema:'siat.measure.v1',taskId:state.measureId,entries:a})); }catch(e){} }
function logSummary(){ const a=getLog(); if(!a.length)return null;
 const tot=a.reduce((s,e)=>s+e.work+e.review+e.rework,0), ok=a.filter(e=>e.ok).length;
 return {n:a.length,avg:tot/a.length,acc:Math.round(ok/a.length*100)}; }

/* ---- rally round 2 (2026-12-30) additions ---- */
L.en.fields.V4={label:'Beyond labor cost, is there value in speed, fewer errors, or after-hours coverage?',help:'Optional. “No” must be stated explicitly — unanswered is never treated as “no value”.',opts:{yes:'Yes — non-cost value matters',no:'No — labor cost is the whole case',na:'Not considered yet'}};
L.en.tieNote=' Tie bands (evidence A 10% / B 15% / C 25%) are provisional working rules, not statistically validated thresholds; near-zero costs compare on absolute difference, and safety or quality differences are never offset by a tie band.';
L.en.cashLines={time:(m,v)=>'Time released by the recommended mode: '+m+' human min/mo ≈ '+v+' of capacity at your rate. Capacity is not cash.',cash:(v)=>'New cash spend in the recommended mode: '+v+'/mo (tools / AI / platform). Labor time is not counted as cash here.',none:'Cash lines appear once the recommended mode prices out.'};
L.en.headline={
 agentGate:'Automate the routine. Keep approval human.',
 agent:'Let the agent run it. Keep the exceptions with a human.',
 assisted:'Let AI draft it. A human reviews, fixes and sends.',
 rules:'Automate the standard path. Keep the exceptions human.',
 keep:'Keep this one human — for now.',
 measure:'Measure it first. Decide with numbers, not impressions.',
 redesign:'Fix the workflow before you automate it.',
 start:'One task. Four ways to run it. One defensible decision.',
 provisional:'A provisional shape is emerging — the evidence decides.'
};
L.en.log2={expJson:'Export log JSON',impJson:'Import log JSON',schemaNote:'Log schema siat.measure.v1 — the same schema the decision workbook uses, so measurements import there without re-typing.'};
/* V4 joins the state (optional; not part of the 12-input completion count) */
const _fresh=freshState; freshState=function(){ const s=_fresh(); s.inputs.V4=null; return s; };
state=freshState();

/* patch compute(): G5 explicit-absence rule + tie-band absolute exception + fit-rank guard.
   Implemented by wrapping: recompute verdict pieces that round 2 changed. */
const _compute=compute;
compute=function(st){
 const c=_compute(st), i=st.inputs, t=T();
 const rank={'viable':0,'conditional':1};
 const relabel=()=>{ if(['measure','redesign','start'].includes(c.verdict)||!c.recommended)return;
   if(c.recommended==='HUMAN')c.verdict='keep';
   else if(c.grade==='C'||c.fits[c.recommended].state==='conditional')c.verdict='pilot';
   else c.verdict='adopt';
   if(c.verdict==='adopt'&&(i.E3==='never'||i.E3==='yes_unmeasured'||i.E3==='abandoned'))c.verdict='pilot';
   if(c.grade===null)c.verdict='provisional'; };
 /* tie-band refinement (round 2 §2): absolute exception near zero; never offset a worse fit */
 if(c.recommended&&!['measure','start','redesign'].includes(c.verdict)){
   const priced=MODES.filter(m=>!['blocked','poor','capped'].includes(c.fits[m].state)&&c.costs[m].total!=null)
     .sort((a,b)=>c.costs[a].total-c.costs[b].total);
   if(priced.length>1){ const best=priced[0];
     const thr=c.costs[best].total<10?5:c.costs[best].total*(c.tieBand/100);
     for(const m of priced){ if(AUTONOMY[m]<AUTONOMY[best]&&(c.costs[m].total-c.costs[best].total)<=thr&&(rank[c.fits[m].state]??9)<=(rank[c.fits[best].state]??9)){ c.recommended=m; break; } }
     relabel(); }
 }
 /* G5 consideration (round 2 §1): only an explicit V4='no' counts as "no non-cost value" */
 if(c.prize!=null&&c.prize<100){
   if(i.V4==='no'){ if(c.verdict==='adopt'||c.verdict==='pilot'){ c.verdict='keep'; c.recommended='HUMAN'; c.reasons.push(t.rules2.g5keep); } }
   else if(i.V4==='yes'){ c.reasons.push(t.rules2.g5value); }
   else { c.reasons.push(t.rules2.g5note+' Non-cost value is unanswered, so it is not treated as absent.'); }
 }
 const mode=c.recommended||c.cfgMode;
 c.headline= c.verdict==='measure'?t.headline.measure : c.verdict==='redesign'?t.headline.redesign :
   c.verdict==='keep'?t.headline.keep : c.verdict==='start'?t.headline.start : c.verdict==='provisional'?t.headline.provisional :
   mode==='AGENT'?(c.owners[3]==='gate'?t.headline.agentGate:t.headline.agent) :
   mode==='ASSISTED'?t.headline.assisted : mode==='RULES'?t.headline.rules : t.headline.keep;
 c.cfgMode=mode;
 if(c.recommended)c.owners=ownersFor(c.recommended,c);
 c.snapshot={verdict:c.verdict,recommended:c.recommended,grade:c.grade};
 return c;
};

/* ---------------- outputs rendering ---------------- */
function configLine(c){ const t=T(),steps=t.out.steps,owners=c.owners; const parts=[]; let cur=owners[0],acc=[steps[0]];
 for(let k=1;k<5;k++){ if(owners[k]===cur)acc.push(steps[k]); else { parts.push(t.out.owner[cur]+': '+acc.join(', ')); cur=owners[k]; acc=[steps[k]]; } }
 parts.push(t.out.owner[cur]+': '+acc.join(', ')); return parts.join(' · '); }
function renderOutputs(){ const host=$('#siat-outputs'); if(!host)return; const t=T(),c=compute(state);
 state.computed=c.snapshot;
 if(c.answered>=12&&!completed){ completed=true; capture('b2b_diagnostic_complete',{verdict:c.verdict,grade:c.grade||'',recommended:c.recommended||''}); capture('siat_all_inputs',{verdict:c.verdict}); }
 if(lastVerdict!==null&&lastVerdict!==c.verdict)capture('siat_verdict',{verdict:c.verdict,grade:c.grade||''});
 lastVerdict=c.verdict;
 const prog=$('#siat-progress'); if(prog)prog.textContent=t.progress(Math.min(c.answered,12),12);
 const v=t.verdicts[c.verdict]||t.verdicts.start;
 const vbody= c.verdict==='adopt'?t.verdicts.adopt.b : c.verdict==='pilot'?t.verdicts.pilot.b : (v.b||'');
 let html='';
 /* verdict strip: headline -> label -> configuration -> reasons */
 html+='<div class="verdict-strip" role="status"><p class="v-kicker">'+esc(t.out.verdict)+'<span class="grade-chip '+(c.grade?'g'+c.grade:'')+'">'+esc(c.grade?t.out.grades[c.grade]:t.out.grades.none)+'</span></p>'+
 '<p class="v-main" style="font-size:19px">'+esc(c.headline)+'</p>'+
 '<p class="v-main" style="font-size:14px;color:#1fe0ae;font-weight:700;margin-top:2px">'+esc(t.vlabel[c.verdict]||'')+(c.recommended?' — '+esc(t.out.modeNames[c.recommended]):'')+'</p>'+
 '<p class="v-rules">'+esc(vbody)+'</p>'+
 (c.verdict!=='start'?'<p class="v-rules"><b>'+esc(t.out.configLabel)+':</b> '+esc(configLine(c))+'</p>':'')+
 (c.reasons.length?'<p class="v-rules">'+c.reasons.slice(0,4).map(esc).join('<br>')+'</p>':'')+'</div>';
 /* flow — the primary verdict display (step-level assignment) */
 const dm=viewMode||c.cfgMode;
 html+='<div class="out-sec"><h3>'+esc(t.out.flow)+' — '+esc(t.out.modeNames[dm])+'</h3><div class="flow-box">'+flowSvg(c,dm)+
 '<div class="flow-legend">'+Object.keys(OWNER_COLORS).map(k=>'<span><i style="background:'+OWNER_COLORS[k]+'"></i>'+esc(t.out.owner[k])+'</span>').join('')+'</div></div></div>';
 /* mode cards */
 html+='<div class="out-sec"><h3>'+esc(t.out.modes)+'</h3><div class="mode-cards">'+MODES.map(m=>{ const f=c.fits[m],co=c.costs[m];
   const fitKey=m===c.recommended?'recommended':f.state;
   const cpvdHtml= co.cpvdState==='ok'? esc(t.out.cpvd)+': <b>'+fmt$(co.cpvd)+'</b>'+tagHtml(co.tag)
     : co.cpvdState==='refusalHuman'? esc(t.out.cpvd)+': '+esc(t.out.cpvdRefusalHuman)
     : co.cpvdState==='nodef'||co.cpvdState==='refusal'? esc(t.out.cpvd)+': '+esc(t.out.cpvdRefusal)
     : esc(t.out.cpvd)+': '+esc(t.out.needInputs);
   return '<button type="button" class="mode-card'+(dm===m?' sel':'')+'" data-mode="'+m+'"><p class="m-name">'+esc(t.out.modeNames[m])+'</p>'+
   '<p class="m-fit fit-'+fitKey+'">'+esc(t.out.fit[fitKey]||f.state)+'</p>'+
   '<p class="m-cost">'+(co.total!=null?fmt$(co.total):'—')+(co.total!=null?'<span style="font-size:11px;color:var(--muted)">'+esc(t.out.perMonth)+'</span>':'')+'</p>'+
   '<p class="m-sub">'+(co.miss.length?esc(t.out.addAssumption)+' ('+co.miss.join(', ')+')':esc(t.out.humanMin(fmtN(co.humanMin))))+'</p>'+
   '<p class="m-cpvd">'+cpvdHtml+'</p></button>'; }).join('')+'</div></div>';
 /* cost table + scenario + cash lines */
 html+='<div class="out-sec"><h3>'+esc(t.out.costs)+'</h3>'+
 '<div style="margin-bottom:10px;font-size:12.5px">'+esc(t.out.scenario)+' '+[0.5,1,2,5].map(f=>'<button type="button" class="unknown-toggle" data-scen="'+f+'" aria-pressed="'+String(state.scenario===f)+'">'+(f===1?t.out.scenCur:'×'+f)+'</button>').join(' ')+'</div>'+
 '<div style="overflow-x:auto"><table class="cost-table"><tr><th>'+esc(t.out.colMode)+'</th><th>'+esc(t.out.colHuman)+'</th><th>'+esc(t.out.colLabor)+'</th><th>'+esc(t.out.colTool)+'</th><th>'+esc(t.out.colTotal)+'</th><th>'+esc(t.out.colSetup)+'</th><th>'+esc(t.out.colCpvd)+'</th></tr>'+
 MODES.map(m=>{ const co=c.costs[m]; return '<tr><td>'+esc(t.out.modeNames[m])+'</td><td>'+fmtN(co.humanMin)+'</td><td>'+fmt$(co.labor)+'</td><td>'+fmt$(co.tool)+'</td><td><b>'+fmt$(co.total)+'</b></td><td>'+(co.setup!=null?fmt$(co.setup):'—')+'</td><td>'+(co.cpvdState==='ok'?fmt$(co.cpvd)+tagHtml(co.tag):'—')+'</td></tr>'; }).join('')+'</table></div>'+
 '<p class="fine-note">'+esc(t.out.forecastNote)+'</p>'+cashLines(c)+'</div>';
 /* gaps */
 html+='<div class="out-sec"><h3>'+esc(t.out.gaps)+'</h3>'+(c.gaps.length?'<ul class="gap-list">'+c.gaps.map(g=>'<li>'+g.h+'</li>').join('')+'</ul>':'<p style="font-size:13px">'+esc(t.out.noGaps)+'</p>')+'</div>';
 /* first test / measurement */
 html+='<div class="out-sec"><h3>'+esc(t.out.test)+'</h3>'+testHtml(c)+'</div>';
 /* stays human */
 html+='<div class="out-sec"><h3>'+esc(t.out.stays)+'</h3><ul class="stay-list">'+staysHtml(c)+'</ul></div>';
 /* products */
 html+='<div class="out-sec"><h3>'+esc(t.out.products)+'</h3>'+productsHtml(c)+'</div>';
 /* utilities */
 html+='<div class="util-row"><button type="button" class="siat-btn primary" id="u-print">'+esc(t.util.print)+'</button>'+
 '<button type="button" class="siat-btn" id="u-json">'+esc(t.util.json)+'</button>'+
 '<button type="button" class="siat-btn" id="u-csv">'+esc(t.util.csv)+'</button>'+
 '<button type="button" class="siat-btn" id="u-share">'+esc(t.util.share)+'</button>'+
 '<label class="siat-btn" style="display:inline-flex;align-items:center;cursor:pointer">'+esc(t.util.import)+'<input type="file" id="u-import" accept="application/json" hidden></label>'+
 '<button type="button" class="siat-btn" id="u-reset">'+esc(t.util.reset)+'</button></div>'+
 '<p><a href="/ai-agent-economics-calculator.html?from=siat" id="u-econ" style="font-size:13px">'+esc(t.util.econ)+'</a></p>'+
 '<p class="fine-note">'+esc(t.fine)+esc(t.tieNote)+'</p></div>';
 host.innerHTML=html;
 /* wire output controls */
 $$('[data-mode]',host).forEach(b=>b.addEventListener('click',()=>{ viewMode=b.dataset.mode; renderOutputs(); }));
 $$('[data-scen]',host).forEach(b=>b.addEventListener('click',()=>{ state.scenario=Number(b.dataset.scen); save(); renderOutputs(); }));
 const lp=$('#u-print'); if(lp)lp.addEventListener('click',()=>{ buildPrint(c); capture('siat_export',{kind:'print'}); window.print(); });
 const lj=$('#u-json'); if(lj)lj.addEventListener('click',()=>{ download('should-i-automate-this.json',JSON.stringify(state,null,2),'application/json'); capture('siat_export',{kind:'json'}); });
 const lc=$('#u-csv'); if(lc)lc.addEventListener('click',()=>{ download('automation-costs.csv',costCsv(c),'text/csv'); capture('siat_export',{kind:'csv'}); });
 const ls=$('#u-share'); if(ls)ls.addEventListener('click',async()=>{ const url=shareUrl(); try{ await navigator.clipboard.writeText(url); ls.textContent=t.util.copied; setTimeout(()=>renderOutputs(),1200);}catch(e){ prompt('Copy this link:',url); } });
 const li=$('#u-import'); if(li)li.addEventListener('change',()=>{ const f=li.files[0]; if(!f)return; f.text().then(txt=>{ try{ const s=JSON.parse(txt); if(s&&s.schema==='siat.v1'){ state=Object.assign(freshState(),s); save(); renderInputs(); renderOutputs(); } }catch(e){} }); });
 const lr=$('#u-reset'); if(lr)lr.addEventListener('click',()=>{ state=freshState(); viewMode=null; completed=false; try{localStorage.removeItem(LS_KEY);}catch(e){} save(); renderInputs(); renderOutputs(); });
 $$('[data-product]',host).forEach(a=>a.addEventListener('click',()=>{ capture('b2b_diagnostic_audit_click',{product:a.dataset.product}); capture('siat_product_click',{product:a.dataset.product,verdict:c.verdict}); }));
 wireLog(host,c);
 buildPrint(c);
}
function cashLines(c){ const t=T(),rec=c.recommended; if(!rec||rec==='HUMAN')return '';
 const h=c.costs.HUMAN,m=c.costs[rec]; if(h.humanMin==null||m.humanMin==null||m.tool==null)return '<p class="fine-note">'+esc(t.cashLines.none)+'</p>';
 const released=h.humanMin-m.humanMin, W=isNum(state.inputs.V3)?state.inputs.V3:null;
 const val=W!=null?fmt$(released/60*W):'—';
 return '<p class="fine-note" style="font-size:12.5px">'+esc(t.cashLines.time(fmtN(released),val))+'<br>'+esc(t.cashLines.cash(fmt$(m.tool)))+'</p>'; }
function staysHtml(c){ const t=T(),i=state.inputs,A=state.assumptions,m=c.cfgMode,out=[];
 const N=isNum(i.V1)?i.V1*state.scenario:null,Tm=isNum(i.V2)?i.V2:null,X=(i.R3&&i.R3!=='unknown')?XMAP[i.R3]:null;
 if(m==='HUMAN')out.push('<li>'+esc(t.stays.humanAll)+'</li>');
 if(m==='RULES'){ if(Tm!=null&&X!=null&&N!=null)out.push('<li>'+t.stays.exceptions(fmtN(Tm*X*N))+'</li>'); out.push('<li>'+t.stays.oversight(fmtN(3*(N||0)+(A.A7r||0)))+'</li>'); }
 if(m==='ASSISTED'){ if(Tm!=null&&N!=null)out.push('<li>'+t.stays.review(fmtN(Tm*(A.A2||0)/100*N))+'</li>'); }
 if(m==='AGENT'){ if(Tm!=null&&N!=null)out.push('<li>'+t.stays.gate(fmtN(Tm*(A.A3||0)/100*N))+'</li>');
   if(Tm!=null&&X!=null&&N!=null)out.push('<li>'+t.stays.exceptions(fmtN(Tm*X*N))+'</li>');
   out.push('<li>'+t.stays.oversight(fmtN(A.A7a||0))+'</li>'); }
 out.push('<li>'+esc(t.stays.accountability)+'</li>'); return out.join(''); }
function testHtml(c){ const t=T(),i=state.inputs;
 if(c.verdict==='measure')return measureCardHtml(c);
 let h='',steps=[];
 if(i.E3==='abandoned'&&(c.verdict==='pilot'||c.verdict==='adopt'))h+='<p style="font-size:13px"><b>'+esc(t.test.abandoned)+'</b></p>';
 if(c.verdict==='pilot'){ h+='<div class="test-card"><h4>'+esc(t.test.pilotH(t.out.modeNames[c.recommended]||''))+'</h4><ol>'+t.test.pilotSteps(10).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>'; }
 else if(c.verdict==='adopt'){ h+='<div class="test-card"><h4>'+esc(t.test.adoptH)+'</h4><ol>'+t.test.adoptSteps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>'; }
 else if(c.verdict==='keep'){ const trig=(isNum(i.V2)&&isNum(i.V3)&&i.V2>0&&i.V3>0)?t.test.trigVolume(Math.max(1,Math.ceil(100/((i.V2/60)*i.V3)))):t.test.trigGeneric;
   h+='<div class="test-card"><h4>'+esc(t.test.keepH)+'</h4><ol>'+t.test.keepSteps(trig).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>'; }
 else if(c.verdict==='redesign'){ h+='<div class="test-card"><h4>'+esc(t.test.redesignH)+'</h4><ol>'+t.test.redesignSteps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>'; }
 else { h+='<div class="test-card"><h4>'+esc(t.test.measureH)+'</h4><ol>'+t.test.measureSteps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>'; }
 return h; }
function measureCardHtml(c){ const t=T(),sum=logSummary(),a=getLog();
 let h='<div class="measure-card"><h4>'+esc(t.test.measureH)+'</h4><ol>'+t.test.measureSteps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'+
 '<h4 style="margin-top:14px">'+esc(t.log.title)+'</h4><p>'+esc(t.log.note)+'</p>'+
 '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:end;margin:10px 0">'+
 '<label style="font-size:12px">'+esc(t.log.work)+'<br><input type="number" id="lg-work" min="0" step="any" style="width:90px;min-height:40px"></label>'+
 '<label style="font-size:12px">'+esc(t.log.review)+'<br><input type="number" id="lg-review" min="0" step="any" style="width:90px;min-height:40px"></label>'+
 '<label style="font-size:12px">'+esc(t.log.rework)+'<br><input type="number" id="lg-rework" min="0" step="any" style="width:90px;min-height:40px"></label>'+
 '<label style="font-size:12px">'+esc(t.log.result)+'<br><select id="lg-ok" style="min-height:40px"><option value="1">'+esc(t.log.ok)+'</option><option value="0">'+esc(t.log.ng)+'</option></select></label>'+
 '<button type="button" class="siat-btn primary" id="lg-add">'+esc(t.log.add)+'</button></div>';
 if(sum){ h+='<p style="font-size:13px"><b>'+esc(t.log.cases(sum.n))+'</b> · '+esc(t.log.avg(sum.avg.toFixed(1),sum.acc))+'</p>'+
  '<div class="util-row"><button type="button" class="siat-btn" id="lg-apply">'+esc(t.log.apply)+'</button>'+
  '<button type="button" class="siat-btn" id="lg-csv">'+esc(t.log.csv)+'</button>'+
  '<button type="button" class="siat-btn" id="lg-expj">'+esc(t.log2.expJson)+'</button>'+
  '<label class="siat-btn" style="display:inline-flex;align-items:center;cursor:pointer">'+esc(t.log2.impJson)+'<input type="file" id="lg-impj" accept="application/json" hidden></label></div>';
 } else h+='<p style="font-size:13px">'+esc(t.log.empty)+'</p>';
 if(a.length){ h+='<div style="overflow-x:auto"><table class="cost-table"><tr><th>#</th><th>'+esc(t.log.work)+'</th><th>'+esc(t.log.review)+'</th><th>'+esc(t.log.rework)+'</th><th>'+esc(t.log.result)+'</th></tr>'+
  a.slice(-8).map((e,ix)=>'<tr><td>'+(a.length-Math.min(8,a.length)+ix+1)+'</td><td>'+e.work+'</td><td>'+e.review+'</td><td>'+e.rework+'</td><td>'+(e.ok?t.log.ok:t.log.ng)+'</td></tr>').join('')+'</table></div>'; }
 h+='<p class="fine-note">'+esc(t.log2.schemaNote)+'</p></div>'; return h; }
function wireLog(host,c){ const add=$('#lg-add',host); if(!add)return;
 add.addEventListener('click',()=>{ const v=id=>{ const el=$('#'+id,host); const n=el?Number(el.value):0; return isFinite(n)&&n>=0?n:0; };
   const a=getLog(); a.push({ts:new Date().toISOString(),work:v('lg-work'),review:v('lg-review'),rework:v('lg-rework'),ok:$('#lg-ok',host)?.value==='1'});
   setLog(a); capture('siat_measure_log',{cases:a.length}); renderOutputs(); });
 const ap=$('#lg-apply',host); if(ap)ap.addEventListener('click',()=>{ const s=logSummary(); if(!s)return;
   state.inputs.V2=Math.round(s.avg*10)/10; state.inputs.E1='recent'; save(); renderInputs(); renderOutputs(); });
 const cv=$('#lg-csv',host); if(cv)cv.addEventListener('click',()=>{ const a=getLog();
   download('baseline-log.csv','ts,work_min,review_min,rework_min,result\n'+a.map(e=>[e.ts,e.work,e.review,e.rework,e.ok?'success':'failure'].join(',')).join('\n'),'text/csv'); capture('siat_export',{kind:'log_csv'}); });
 const ej=$('#lg-expj',host); if(ej)ej.addEventListener('click',()=>{ download('baseline-log.json',JSON.stringify({schema:'siat.measure.v1',taskId:state.measureId,task:state.task,entries:getLog()},null,2),'application/json'); capture('siat_export',{kind:'log_json'}); });
 const ij=$('#lg-impj',host); if(ij)ij.addEventListener('change',()=>{ const f=ij.files[0]; if(!f)return; f.text().then(txt=>{ try{ const o=JSON.parse(txt);
   if(o&&o.schema==='siat.measure.v1'&&Array.isArray(o.entries)){ if(o.taskId)state.measureId=o.taskId; setLog(o.entries); save(); renderOutputs(); } }catch(e){} }); }); }
function productsHtml(c){ const t=T(),i=state.inputs,cards=[];
 const gateFired=c.fits.AGENT.state==='blocked'||c.fits.AGENT.state==='conditional';
 if(gateFired)cards.push('control');
 if(/invoice/i.test((state.task.name||'')+' '+(state.task.deliverableDefinition||'')))cards.push('invoice');
 if(i.C2==='always'||i.C2==='high_value')cards.push('team');
 const allRefused=MODES.every(m=>c.costs[m].cpvdState!=='ok');
 if(c.grade==='D'||allRefused)cards.push('kit');
 const uniq=[...new Set(cards)].slice(0,2);
 if(!uniq.length)return '<div class="no-buy"><b>'+esc(t.out.noBuy)+'</b><br>'+esc(t.out.noBuyNote)+'</div>';
 const links={control:{href:'/agent-control-auditor.html',sample:'/agent-control-auditor.html'},
  kit:{href:'/ai-saas-spend-decision-kit.html',sample:'/ai-saas-spend-decision-kit.html'},
  team:{href:'https://stratumpraxis.gumroad.com/l/team-mini-readiness-audit?utm_source=b2b_simulator&utm_medium=result&utm_campaign=siat',sample:'https://stratumpraxis.gumroad.com/l/team-mini-readiness-audit'},
  invoice:{href:'/kits.html',sample:'/kits.html'}};
 return '<div class="prod-cards">'+uniq.map(k=>{ const p=t.products[k],lk=links[k];
  return '<div class="prod-card"><h4>'+esc(p.name)+'</h4><span class="p-price">'+esc(p.price)+'</span><ul>'+p.inside.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+
  '<p>'+esc(p.delivery)+'</p><a class="p-cta" href="'+lk.href+'" data-product="'+k+'">'+esc(p.cta)+'</a><a class="p-sample" href="'+lk.sample+'" data-product="'+k+'_sample">'+esc(p.sample)+'</a></div>'; }).join('')+'</div>'; }
function costCsv(c){ const t=T(); const rows=[['mode','human_min_per_month','labor_usd','tool_usd','total_usd','setup_usd','cost_per_verified_deliverable','tag']];
 for(const m of MODES){ const co=c.costs[m]; rows.push([m,co.humanMin??'',co.labor??'',co.tool??'',co.total??'',co.setup??'',co.cpvdState==='ok'?co.cpvd:'',co.cpvdState==='ok'?co.tag:'']); }
 return rows.map(r=>r.join(',')).join('\n'); }
function download(name,content,type){ const b=new Blob([content],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); }
function shareUrl(){ const s=JSON.stringify(state); const b=btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return location.origin+location.pathname+'?s='+b; }
function buildPrint(c){ const t=T(),el=$('#print-sheet'); if(!el)return; const i=state.inputs;
 el.innerHTML='<h1>Should I Automate This? — Decision record</h1><p><b>'+esc(state.task.name||'(unnamed task)')+'</b> · '+esc(new Date().toLocaleDateString())+'<br>'+esc(t.vlabel[c.verdict]||'')+(c.recommended?' — '+esc(t.out.modeNames[c.recommended]):'')+' · '+esc(c.grade?t.out.grades[c.grade]:t.out.grades.none)+'</p>'+
 '<p>'+esc(c.headline)+'</p><p>'+esc(t.out.configLabel)+': '+esc(configLine(c))+'</p>'+
 '<h2>'+esc(t.out.costs)+'</h2><table><tr><th>'+esc(t.out.colMode)+'</th><th>'+esc(t.out.colHuman)+'</th><th>'+esc(t.out.colTotal)+'</th><th>'+esc(t.out.colCpvd)+'</th></tr>'+
 MODES.map(m=>{ const co=c.costs[m]; return '<tr><td>'+esc(t.out.modeNames[m])+'</td><td>'+fmtN(co.humanMin)+'</td><td>'+fmt$(co.total)+'</td><td>'+(co.cpvdState==='ok'?fmt$(co.cpvd):'—')+'</td></tr>'; }).join('')+'</table>'+
 '<h2>'+esc(t.out.gaps)+'</h2><ul>'+(c.gaps.length?c.gaps.map(g=>'<li>'+g.h+'</li>').join(''):'<li>'+esc(t.out.noGaps)+'</li>')+'</ul>'+
 '<h2>'+esc(t.out.test)+'</h2><p>'+esc(c.verdict==='measure'?t.test.measureH:(t.verdicts[c.verdict]?.h||''))+'</p>'+
 '<p style="font-size:11px">'+esc(t.fine)+'</p>'; }

/* ---------------- init ---------------- */
function applyStatic(){ const t=T(); $$('[data-d]').forEach(e=>{ const v=t[e.dataset.d]; if(typeof v==='string')e.textContent=v; }); document.documentElement.lang=lang(); }
function loadInitial(){ const q=new URLSearchParams(location.search).get('s');
 if(q){ try{ const s=JSON.parse(decodeURIComponent(escape(atob(q.replace(/-/g,'+').replace(/_/g,'/'))))); if(s&&s.schema==='siat.v1'){ state=Object.assign(freshState(),s); return; } }catch(e){} }
 try{ const raw=localStorage.getItem(LS_KEY); if(raw){ const s=JSON.parse(raw); if(s&&s.schema==='siat.v1')state=Object.assign(freshState(),s); } }catch(e){} }
loadInitial();
applyStatic(); renderInputs(); renderOutputs(); save();
$$('[data-lang]').forEach(b=>b.addEventListener('click',()=>{ try{localStorage.setItem('sp_b2b_locale',b.dataset.lang);}catch(e){}
 setTimeout(()=>{ applyStatic(); renderInputs(); renderOutputs(); },0); }));
let rzT=null; window.addEventListener('resize',()=>{ clearTimeout(rzT); rzT=setTimeout(()=>renderOutputs(),250); });
})();
