'use strict';
// اختصار للبحث عن عنصر بمعرّفه في HTML. العناصر الثابتة معرّفة في shell.html.
const $ = id => document.getElementById(id);
// مفتاح localStorage خاص بهذا المعمل وإصداره الأول حتى لا يتداخل مع إعدادات ملفات أخرى.
const languageKey = 'moore-lab.default-language.v1';
// نهاية المحور هي سنة جهاز الطالب، لكن لا نقصّ آخر عيّنة إذا كانت ساعة الجهاز متأخرة.
const TODAY = Math.max(new Date().getFullYear(), chips.at(-1).year);
// بداية المحور تُستمد من أول شريحة. نبدأ العرض عند Core 2 Duo كمثال يظهر الفرق بين المقياسين.
const START = chips[0].year;
const DEFAULT_YEAR = 2006;
// نزيل السنوات المكررة لترجع أزرار التنقّل إلى السنوات ذات البيانات، حتى لو فيها أكثر من شريحة.
const uniqueYears = [...new Set(chips.map(c=>c.year))];
// العربية هي الافتراضية. قراءة التفضيل داخل try لأن بعض المتصفحات تمنع تخزين ملفات file://.
let lang = 'ar';
try { if (localStorage.getItem(languageKey)==='en') lang='en'; } catch {}
// حالة العرض: السنة، الشريحة المختارة داخل سنة مشتركة، وإظهار التوقّع. لا تُحفظ على خادم.
let year=DEFAULT_YEAR, chosen='', model=true;
// نخزّن الإجابة وحالة التلميح والحل في الذاكرة كي لا تضيع عند تبديل لغة الواجهة.
const practiceState=questions.map(()=>({answer:'',grade:'',hint:false,solution:false}));
// t يقرأ النص من قاموس الواجهة؛ phrase يختار English أو العربية من زوج مرتّب بهذا الترتيب.
const t = key => phrase(words[key]);
const phrase = pair => pair[lang==='en'?0:1];
// تنسيق الأعداد بفواصل واضحة؛ السنوات تُعرض بلا فاصل آلاف. web UI ثابت على الأرقام 0–9.
const number = (n,max=0) => new Intl.NumberFormat('en-US',{maximumFractionDigits:max}).format(n);
const calendarYear = y => new Intl.NumberFormat('en-US',{useGrouping:false,maximumFractionDigits:4}).format(y);
// نعزل الأرقام وأسماء الشرائح والتعابير الرياضية من اتجاه RTL حتى تُقرأ من اليسار لليمين.
const bdi = txt => `<bdi dir="ltr">${txt}</bdi>`;
// يبني رابط المصدر من القاموس الموثق. لا اتصال أثناء تشغيل المعمل؛ الرابط فقط يفتح صفحة خارجية عند الضغط.
const ref = k => `<a href="${refs[k].url}" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">${refs[k].label}</bdi></a>`;
// الصيغة العلمية تمنع تضخّم الأعداد الكبيرة جدًا أو ظهور الصغير الموجب كأنه صفر.
const exactDisplay = (n,max=0) => (n>=1e15 || n>0 && n<1e-4) ? n.toExponential(4) : number(n,max);
// عدد من جدول بيانات الشرائح، مع «حوالي» إذا كانت دقة الرقم محدودة بما نشره المصنع.
const chipCount = c => [c.approx?t('approx'):'',bdi(number(c.count))].filter(Boolean).join(' ');
// اختصار تدريج المحور الخطي: K = ألف، M = مليون، B = مليار. العدد الكامل يظهر في لوحة السنة.
const compact = n => n>=1e9?`${number(n/1e9,1)}B`:n>=1e6?`${number(n/1e6,1)}M`:n>=1e3?`${number(n/1e3,1)}K`:number(n);
// قبول الأرقام العربية والفارسية، والفواصل المنتظمة، والصيغة العلمية مثل 8e6. نتحقق من شكل المدخل قبل Number.
const parseNumber = s => {
 // تحويل الأرقام المحلية إلى 0–9 وتوحيد الفاصل العشري وإشارة السالب قبل التحقق.
 const clean=s.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/[،٬]/g,',').replace(/٫/g,'.').replace(/\u2212/g,'-');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\d{1,3}(?:,\d{3})+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(clean)) return NaN;
 return Number(clean.replaceAll(',',''));
};
// N(t)=N₀×2^((t−t₀)/d): قسمة الزمن المنقضي على d تعطي عدد مرات التضاعف، وقد تكون كسرًا.
const estimate = (start,elapsed,period) => start * 2 ** (elapsed/period);
// نموذج الخط المتقطع يبدأ عند Intel 4004 المنشور. 2 هنا عدد السنوات لكل تضاعف، وليس عدد ترانزستورات جديدًا.
const baseCount = y => estimate(chips[0].count,y-START,2);
// إعادة رسم لوحتي SVG من نفس البيانات والسنة. لا نرسم خطًا بين العينات الفعلية حتى لا نخترع قياسات وسطية.
function renderCharts(){
 // إطار SVG: W/H عرض وارتفاع بوحدات viewBox، وL/R/T/B حدود منطقة الرسم. المتصفح يغيّر المقاس دون تغيير الحسابات.
 const W=550,H=225,L=57,R=18,T=15,B=179;
 // أعلى المقياسين واحد: قوة للعدد 2 تكفي أكبر عيّنة وأعلى توقّع، مقرّبة لأعلى إلى مجموعة من خمس درجات لوغاريتمية.
 const chartEnd=Math.max(1, Math.ceil(Math.log2(Math.max(baseCount(TODAY),...chips.map(c=>c.count)))));
 const maxLog=Math.ceil(chartEnd/5)*5, max=2**maxLog;
 // للمقياس الخطي نختار خطوة مستديرة من 1، 2، 2.5، 5، 10 مضروبة في قوة عشرة كي لا تزدحم التدريجات.
 const linearStep=10**Math.floor(Math.log10(max/4));
 const nice=[1,2,2.5,5,10].map(v=>v*linearStep).find(v=>v>=max/6);
 // تدريجات زمنية مختارة لتسهيل القراءة؛ موضع x يوزّع السنوات خطيًا من بداية المحور إلى نهايته في الرسمين.
 const tickYears=[START,1985,2000,2015,TODAY].filter((v,i,a)=>v<=TODAY && a.indexOf(v)===i);
 const x=v=>L+(W-L-R)*(v-START)/(TODAY-START);
 // نبني الشكلين في حلقة واحدة كي لا تختلف مجموعة النقاط أو سنة التركيز بينهما.
 for(const [id,isLog] of [['logchart',true],['linearchart',false]]){
  // SVG يبدأ العدّ الرأسي من الأعلى، لذلك نطرح ارتفاع القيمة من B. خطيًا النسبة v/max؛ لوغاريتميًا نستخدم log₂(v). أقل تدريج لوغاريتمي 2^10، لا صفر لأن log₂(0) غير معرّف.
  const y=v=>B-(B-T)*(isLog?(Math.log2(v)-10)/(maxLog-10):v/max);
  // الخطي يضيف نفس العدد لكل خطوة؛ اللوغاريتمي يضيف 5 إلى الأس في كل تدريج واضح، أي يضرب العدد في 2^5. كل تضاعف بمفرده يضيف 1 إلى الأس.
  const ticks=isLog?Array.from({length:(maxLog-10)/5+1},(_,i)=>10+5*i):Array.from({length:Math.floor(max/nice)+1},(_,i)=>i*nice);
  // لكل تدريج نرسم خط شبكة وملصقًا: عدد مختصر في الخطي وقوة للعدد 2 في اللوغاريتمي.
  const grid=ticks.map(a=>{
   const coord=y(isLog?2**a:a);
   const n=isLog?`2<tspan baseline-shift="super" font-size="9">${a}</tspan>`:compact(a);
   return `<line class="gridline" x1="${L}" x2="${W-R}" y1="${coord}" y2="${coord}"/><text class="axis" x="${L-8}" y="${coord+4}" text-anchor="end">${n}</text>`;
  }).join('');
  // نخفي التدريج العادي إذا اصطدم بملصق السنة المختارة؛ 29 وحدة من viewBox مسافة احتياطية للملصق.
  const xs=tickYears.filter(v=>v!==year && Math.abs(x(v)-x(year))>29).map(v=>`<line class="gridline" x1="${x(v)}" x2="${x(v)}" y1="${T}" y2="${B}"/><text class="axis" x="${x(v)}" y="${B+23}" text-anchor="middle">${v}</text>`).join('');
  // نقيّم النموذج لكل سنة ونرسم خطًا برتقاليًا متقطعًا، مع نقطة نموذج للسنة المختارة. هذه القيم حسابية، ليست من جدول المصنّعين.
  const modelPts=model?`<polyline class="model" points="${Array.from({length:TODAY-START+1},(_,i)=>`${x(START+i)},${y(baseCount(START+i))}`).join(' ')}"/><circle class="model-point" cx="${x(year)}" cy="${y(baseCount(year))}" r="4.5"/>`:'';
  // الدائرة لقالب واحد، والمعيّن لحزمة من قالبين. هالة لكل عيّنة في سنة التركيز، ودائرة شفافة أكبر لتسهيل الضغط.
  const marks=chips.map((c,i)=>{
   const cx=x(c.year),cy=y(c.count),active=c.year===year;
   const symbol=c.pkg?`<path class="package" d="M ${cx} ${cy-6} L ${cx+6} ${cy} L ${cx} ${cy+6} L ${cx-6} ${cy} Z"/>`:`<circle class="data" cx="${cx}" cy="${cy}" r="${active?5.7:4.7}"/>`;
   return `<g class="clickable" data-chip="${i}"><title>${c.name} • ${c.year} • ${c.approx?t('approx')+' ':''}${number(c.count)}</title><circle fill="transparent" cx="${cx}" cy="${cy}" r="11"/>${active?`<circle class="halo" cx="${cx}" cy="${cy}" r="9"/>`:''}${symbol}</g>`;
  }).join('');
  // تركيب SVG من نصوص الواجهة والسجل الثابت والأعداد الناتجة. لا نضع مدخلات نصية من المستخدم داخل HTML الرسم.
  $(id).innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${isLog?t('logTitle'):t('linearTitle')}"><title>${isLog?t('logTitle'):t('linearTitle')}, ${START}–${TODAY}</title>${grid}${xs}<line class="axisline" x1="${L}" x2="${W-R}" y1="${B}" y2="${B}"/><line class="axisline" x1="${L}" x2="${L}" y1="${T}" y2="${B}"/><line class="cursor" x1="${x(year)}" x2="${x(year)}" y1="${T}" y2="${B}"/><rect class="tick-current-bg" x="${x(year)-20}" y="${B+9}" width="40" height="19" rx="5"/><text class="axis x-current" x="${x(year)}" y="${B+23}" text-anchor="middle">${year}</text><text class="axis" x="${(W+L-R)/2}" y="${H-2}" text-anchor="middle" direction="${lang==='ar'?'rtl':'ltr'}">${t('yearAxis')}</text>${modelPts}${marks}</svg>`;
  // الضغط على رمز يحدد الشريحة وسنتها في الشكلين. قائمة المعالجات والأزرار بديل للتنقّل بلوحة المفاتيح.
  $(id).querySelectorAll('[data-chip]').forEach(n=>n.addEventListener('click',()=>pick(chips[+n.dataset.chip].year,String(n.dataset.chip))));
 }
}
// الممرّ الواحد لتغيير السنة، سواء جاءت من المنزلق أو الأزرار أو قائمة الشرائح.
function pick(newYear,id=''){
 year=Number(newYear); chosen=id;
 // نحتفظ بفهرس كل شريحة في السنة حتى نستطيع إظهار الشريحتين معًا في 2023 وتحديد اختيار المستخدم إن وجد.
 const rows = chips.reduce((arr,c,i)=>c.year===year?[...arr,[c,i]]:arr,[]);
 $('year').value=String(year);
 $('shown-year').textContent=String(year);
 // لا يوجد عدد تاريخي لسنة بلا عيّنة. لكل عيّنة نعرض الاسم والعدد وعلامتها ورابط المصدر.
 $('actuals').innerHTML=rows.length?rows.map(([c,i])=>`<div class="actual-row${String(i)===chosen?' picked':''}"><bdi class="chip-name" dir="ltr">${c.name}</bdi><strong>${chipCount(c)}</strong><span class="soft">${c.pkg?'◇':'●'}</span>${ref(c.ref)}</div>`).join(''):`<span class="soft">${t('noData')}</span>`;
 // تعطيل التنقّل عندما لا توجد سنة شريحة قبل السنة المختارة أو بعدها، ثم تحديث القائمة والنموذج والرسمين.
 $('prev').disabled=year<=uniqueYears[0];
 $('next').disabled=year>=uniqueYears.at(-1);
 $('jump').value=chosen || (rows.length===1 ? String(rows[0][1]) : '');
 $('shown-model').textContent=exactDisplay(Math.round(baseCount(year)));
 $('model-read').hidden=!model; $('model-legend').hidden=!model;
 renderCharts();
}
// حاسبة واحدة بثلاثة أوضاع، تعمل فور تغيّر المدخلات وتعرض النتيجة كتوقع فقط.
function runCalc(){
 // نظهر المدخلات اللازمة للوضع الحالي، ولا نجعل قيمة قديمة في خانة مخفية تمنع الحساب.
 const m=$('mode').value;
 $('startCount-wrap').hidden=m==='start'; $('targetYear-wrap').hidden=m==='year'; $('targetCount-wrap').hidden=m==='count';
 const yr=parseNumber($('startYear').value), d=parseNumber($('period').value), n=parseNumber($('startCount').value), g=parseNumber($('targetYear').value), x=parseNumber($('targetCount').value);
 // fail يعرض الخطأ ويزيل تفاصيل النتيجة القديمة؛ good يعزل عدد النتيجة داخل bdi ويعرض خطوات الحساب.
 const out=$('calc-out'), work=$('calc-work');
 const fail=k=>{out.textContent=t(k);out.classList.add('error');work.textContent='';};
 const good=(value,detail)=>{out.innerHTML=bdi(value);out.classList.remove('error');work.innerHTML=detail;};
 // أعداد منتهية فقط؛ العدد والزمن لكل تضاعف موجبان. حدود 1–9999 للسنوات تحمي من النتائج الخارجة عن العرض.
 if(![yr,d,m==='start'?x:n,m==='year'?x:g].every(Number.isFinite) || d<=0 || (m!=='count' && x<=0) || (m!=='start'&&n<=0)) return fail('fieldsError');
 if (yr<1 || yr>9999 || (m!=='year' && (g<yr || g>9999))) return fail('yearError');
 // حلّ X=N₀×2^((t−t₀)/d): عدد التضاعفات هو log₂(X)−log₂(N₀)، وفرق اللوغاريتمين يتفادى قسمة عددين شديدَي التفاوت.
 if(m==='year'){
  if(x<=n) return good(calendarYear(yr),t('byStart'));
  const doublings=Math.log2(x)-Math.log2(n), y=yr+d*doublings;
  if(!Number.isFinite(y) || y>9999) return fail('rangeError');
  // نعرض السنة العشرية ونجمع السنين الكاملة لأعلى. هامش 10^−9 يمنع خطأ التقريب الثنائي قرب سنة صحيحة.
  const near=Math.round(y), full=Math.abs(y-near)<1e-9 ? near : Math.ceil(y);
  return good(calendarYear(y),`${t('wholeYear')} ${bdi(calendarYear(full))}. ${bdi(number(doublings,4))} ${t('doublings')}.`);
 }
 // الإسقاط: نضرب البداية في 2^عدد التضاعفات. العكس: نرجع من الهدف إلى البداية بأس سالب، أي نقسم على نفس العامل.
 const doublings=(g-yr)/d;
 const count=m==='count'?estimate(n,g-yr,d):estimate(x,yr-g,d);
 if(!Number.isFinite(count)|| count<=0) return fail('rangeError');
 // نكتب إشارة الأس في خطوات الحل حتى يُرى الفرق بين الإسقاط الأمامي والرجوع من العدد النهائي.
 const sign=m==='count'?'+':'−';
 return good(exactDisplay(count,4),`${bdi(number(doublings,4))} ${t('doublings')} · ${bdi(`${exactDisplay(m==='count'?n:x,4)} × 2^(${sign}${number(doublings,4)})`)}`);
}
// نحفظ نوع نتيجة التدريب دون النص كي يُترجم فور تبديل اللغة دون إعادة التصحيح.
function gradeText(grade){return !grade?'':t(grade==='ok'?'correct':grade==='bad'?'incorrect':'enterNumber');}
// Fit each era by ordinary least squares in log2 space, matching the lesson notebook.
// نحسب تقديرًا ميلُه بالـ Ordinary Least Squares؛ 2 نقطة على الأقل لازمتان، ويجب أن تتغير السنة وأن يكون الاتجاه صاعدًا.
function eraFit(points){
 if(points.length<2) return NaN;
 // نطرح متوسطات السنوات وlog₂ العدد. Sxx مجموع مربعات فرق السنين، وSxy مجموع حاصل ضرب فروق السنين وفروق اللوغاريتم.
 const center=points.reduce((sum,p)=>sum+p.year,0)/points.length;
 const mean=points.reduce((sum,p)=>sum+Math.log2(p.count),0)/points.length;
 const sxx=points.reduce((sum,p)=>sum+(p.year-center)**2,0);
 const sxy=points.reduce((sum,p)=>sum+(p.year-center)*(Math.log2(p.count)-mean),0);
 // الميل = Sxy/Sxx بوحدة «تضاعفات في السنة». الفترة = 1/الميل = Sxx/Sxy بوحدة «سنوات لكل تضاعف».
 return sxy>0 && sxx>0 ? sxx/sxy : NaN;
}
// تجميع عينات كل فترة وعرض الفترة المقدّرة وحجم العيّنة ومقارنة برقم الدرس المرجعي، سنتين.
function renderEras(){
 // الاستبعاد هو الافتراضي لأن رقم M2 Ultra يجمع قالبين. خلطه مع القالب الواحد لا يعني أن الكثافة تضاعفت، ويغيّر ميل آخر فترة.
 const points=chips.filter(c=>!$('exclude-pkg').checked || !c.pkg);
 // الفترات تشمل الطرفين وتتشارك سنتَي 1993 و2020 عند الحدود. هي فترات من العيّنة التعليمية وليست تقسيمًا رسميًا لتاريخ الصناعة.
 const intervals=[[1971,1993],[1993,2020],[2020,2024]];
 const fits=intervals.map(([lo,hi])=>{
  const subset=points.filter(c=>c.year>=lo&&c.year<=hi);
  return {lo,hi,num:subset.length,period:eraFit(subset)};
 });
 // حد عرض واحد عبر البطاقات، لا يقل عن 5 سنوات، لقراءة الأطوال كمقارنة. علامة السنتين تقع عند 2/upper من العرض.
 const upper=Math.max(5, Math.ceil(Math.max(0,...fits.map(o=>Number.isFinite(o.period)?o.period:0))));
 $('era-results').innerHTML=fits.map(o=>`<article class="mini era-card"><span class="kicker" dir="ltr">${o.lo}–${o.hi}</span><strong>${Number.isFinite(o.period)?`${bdi(o.period.toFixed(2))} <span>${t('fitYears')}</span>`:t('fitNone')}</strong><p>${bdi(o.num)} ${t('fitSamples')}</p><div class="fit-track" dir="ltr" aria-hidden="true"><div class="fit-bar" style="width:${Number.isFinite(o.period)?100*o.period/upper:0}%"></div><i style="left:${200/upper}%"></i></div><small>${t('baselineKey')}</small></article>`).join('');
}
// نبني بطاقات تفسير الفيزياء والهندسة مع روابط المراجع، ونحتفظ بالأجزاء المفتوحة عند تغيير اللغة.
function renderLessons(){
 const open=[...$('lessons').querySelectorAll('details')].map(el=>el.open);
 $('lessons').innerHTML=lessons.map((o,i)=>`<article class="mini"><span class="kicker">${phrase(o.tag)}</span><h3>${phrase(o.title)}</h3><p>${phrase(o.body)}</p><div class="sources">${o.refs.map(ref).join('')}</div><details ${open[i]?'open':''}><summary>${t('checkIdea')}</summary><p>${phrase(o.think)}</p></details></article>`).join('');
}
// ننشئ تمرينًا قابلًا للإعادة لكل عنصر: إدخال، تحقق فوري، تلميح، وحل مفصل. لا درجات أو إرسال للإجابات.
function renderPractice(){
 $('questions').innerHTML=questions.map((q,i)=>`<article class="mini"><span class="kicker">${String(i+1).padStart(2,'0')} / ${t(q.math?'working':'reading')}</span><h3 id="q-label-${i}">${phrase(q.q)}</h3><form class="q-form" data-q="${i}"><label class="sr" for="q-${i}">${t('answer')} ${i+1}</label><input id="q-${i}" type="text" inputmode="decimal" dir="ltr" aria-describedby="q-label-${i}"><button type="submit">${t('check')}</button></form><p class="feedback" id="feedback-${i}" role="status"></p><details data-kind="hint" ${practiceState[i].hint?'open':''}><summary>${t('hint')}</summary><p>${phrase(q.h)}</p></details><details data-kind="solution" ${practiceState[i].solution?'open':''}><summary>${t('solution')}</summary><p>${phrase(q.a)}</p></details></article>`).join('');
 // لكل تمرين معالج مستقل يربط الحالة والحقل بناتج التصحيح.
 $('questions').querySelectorAll('form').forEach(form=>{
  const i=Number(form.dataset.q),input=form.querySelector('input'),f=$(`feedback-${i}`),state=practiceState[i];
  // تحديث رسالة الحالة المقروءة لقارئ الشاشة، مع لون خطأ إن كانت الإجابة ناقصة أو غير صحيحة.
  function feedback(){f.textContent=gradeText(state.grade);f.classList.toggle('error',state.grade==='bad'||state.grade==='empty');}
  input.value=state.answer; feedback();
  // التعديل يمحو نتيجة المحاولة الماضية؛ الإرسال يطابق القيمة العددية المطلوبة، فلا تهم طريقة كتابة 8,000,000 أو 8e6.
  input.addEventListener('input',()=>{state.answer=input.value;state.grade='';feedback();});
  form.addEventListener('submit',event=>{event.preventDefault();const n=parseNumber(input.value);state.grade=Number.isFinite(n)?(n===questions[i].n?'ok':'bad'):'empty';feedback();});
  // تظل حالة التلميح والحل مفتوحة أو مغلقة بعد إعادة إنشاء البطاقات عند تبديل اللغة.
  form.parentElement.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>state[el.dataset.kind]=el.open));
 });
}
// تغيير اللغة يحدّث HTML lang وdir والعناوين وإشارات الإتاحة، ثم يعيد العرض دون إعادة اختيار السنة أو تغيير المدخلات.
function renderLanguage(){
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.title=t('title');
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
 document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.a)));
 ['ar','en'].forEach(l=>$(`to-${l}`).setAttribute('aria-pressed',String(lang===l)));
 // بناء قائمة الشرائح وسجل الأعداد والمصادر من نفس مصفوفة chips حتى تظل الخيارات والقيم متطابقة.
 $('jump').innerHTML=`<option value="">${t('jumpNone')}</option>${chips.map((c,i)=>`<option value="${i}">${c.year} · ${c.name}</option>`).join('')}`;
 $('data-rows').innerHTML=chips.map((c,i)=>`<article class="data-row"><button type="button" data-i-chip="${i}"><bdi dir="ltr">${c.year} · ${c.name}</bdi></button><span>${t('published')}: ${chipCount(c)}</span><span>${t(c.pkg?'pkg':'dies')}</span>${ref(c.ref)}</article>`).join('');
 // اختيار صف من السجل يحدد سنته ويعيد التركيز إلى منزلق السنة كي يرى الطالب نتيجة الاختيار.
 $('data-rows').querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{const i=btn.dataset.iChip;pick(chips[+i].year,i);$('year').focus();}));
 pick(year,chosen);runCalc();renderEras();renderLessons();renderPractice();
}
// ربط أحداث الواجهة خارج الدوال لكي تُسجّل مرة واحدة. المنزلق يتحرك بالسنة والأزرار تنتقل بين السنوات التي تحتوي على بيانات.
$('year').max=String(TODAY); $('end-year').textContent=String(TODAY);
$('year').addEventListener('input',event=>pick(event.target.value));
$('baseline').addEventListener('change',event=>{model=event.target.checked;pick(year,chosen);});
$('jump').addEventListener('change',event=>{const id=event.target.value;if(id!=='')pick(chips[+id].year,id);});
$('prev').addEventListener('click',()=>{const y=uniqueYears.filter(v=>v<year).at(-1);if(y)pick(y);});
$('next').addEventListener('click',()=>{const y=uniqueYears.find(v=>v>year);if(y)pick(y);});
// أي تغيير في الحاسبة يشغّلها فورًا. تغيير اللغة الآن لا يكتب التفضيل إلا عبر القائمة المخصصة.
for(const id of ['mode','startYear','startCount','period','targetYear','targetCount']) $(id).addEventListener(id==='mode'?'change':'input',runCalc);
$('to-ar').addEventListener('click',()=>{lang='ar';renderLanguage();});
$('to-en').addEventListener('click',()=>{lang='en';renderLanguage();});
// مربع الاستبعاد يحدّث بطاقات الفترات فقط. رابط المصادر يفتح تفاصيل الجدول قبل الانتقال إليها.
$('exclude-pkg').addEventListener('change',renderEras);
$('era-sources').addEventListener('click',()=>{$('dataset').open=true;});
// القائمة السفلى تحفظ الاختيار على هذا المتصفح، مع تنبيه مفهوم إذا منعت سياسة المتصفح التخزين المحلي.
$('default-lang').value=lang;
$('default-lang').addEventListener('change',event=>{
 lang=event.target.value;
 try { localStorage.setItem(languageKey,lang);$('storage-msg').hidden=true; } catch { $('storage-msg').hidden=false; }
 renderLanguage();
});
renderLanguage();
