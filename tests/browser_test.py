from pathlib import Path
import base64, json, subprocess, tempfile, time, urllib.request
import websocket

# مجلد مؤقت للمتصفح واللقطات. VS Code أو IDE غير مطلوب؛ الاختبار يحتاج Chrome وwebsocket-client فقط.
root=Path(__file__).resolve().parent.parent
screens=Path(tempfile.mkdtemp(prefix="moore-screens-"))
profile=tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
log=(screens / 'chrome.log').open('w')
chrome=subprocess.Popen(['google-chrome','--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-allow-origins=*','--remote-debugging-port=9321',f'--user-data-dir={profile.name}','about:blank'],stdout=log,stderr=log)
ws=None
try:
 # انتظر منفذ Chrome DevTools Protocol، ثم اتصل بالصفحة الأولى.
 for i in range(75):
  try:
   with urllib.request.urlopen('http://localhost:9321/json',timeout=1) as u:
    entries=json.load(u)
   break
  except OSError: time.sleep(.1)
 ws=websocket.create_connection(entries[0]['webSocketDebuggerUrl'],timeout=10)
 seq=0; events=[]
 # يرسل أمر CDP بمعرّف متسلسل؛ الأحداث الواردة قبل الرد تُحفظ لفحص أخطاء JavaScript والطلبات الخارجية.
 def cdp(method,**params):
  global seq
  seq+=1; ws.send(json.dumps(dict(id=seq,method=method,params=params)))
  while True:
   r=json.loads(ws.recv())
   if r.get('id')==seq:
    assert 'error' not in r,r
    return r.get('result',{})
   events.append(r)
 # نفّذ JavaScript في المتصفح وارفع أي خطأ بدل نجاح اختبار زائف.
 def js(expression):
  r=cdp('Runtime.evaluate',expression=expression,returnByValue=True)
  assert 'exceptionDetails' not in r,r
  return r['result'].get('value')
 # انتظر DOM والرسمين قبل فحص القيم، سواء كان الفتح أو إعادة التحميل.
 def wait():
  for i in range(40):
   if js('document.readyState === "complete" && document.querySelectorAll("svg").length === 3'):return
   time.sleep(.1)
  raise RuntimeError(events[-20:])
 # احفظ PNG حقيقي من متصفح الاختبار؛ ليس صورة تخطيطية.
 def shot(path):
  blob=cdp('Page.captureScreenshot',format='png')['data']
  Path(path).write_bytes(base64.b64decode(blob))
 # أدوات قراءة المخرجات وتحرير المدخلات وإطلاق نفس الأحداث التي تتلقاها الواجهة.
 def get(id):return js(f'document.getElementById({id!r}).textContent')
 def setv(id,value,event='input'):
  return js(f'''(()=>{{ const e=document.getElementById({id!r});e.value={json.dumps(value)};e.dispatchEvent(new Event({event!r},{{bubbles:true}}));}})()''')
 # تحقق في وضع offline وقِس RTL ومجموعة الشرائح وحساب الفترات قبل أي تفاعل آخر.
 cdp('Page.enable');cdp('Runtime.enable');cdp('Network.enable')
 cdp('Emulation.setDeviceMetricsOverride',width=1440,height=1100,deviceScaleFactor=1,mobile=False)
 cdp('Network.emulateNetworkConditions',offline=True,latency=0,downloadThroughput=0,uploadThroughput=0)
 cdp('Page.navigate',url=(root/'Moore-Law-Lab.html').as_uri());wait()
 assert js('document.documentElement.dir')=='rtl'
 assert int(js('+$(`year`).max'))==js('new Date().getFullYear()')
 assert js("document.querySelectorAll('.era-card').length")==3
 assert js("document.querySelectorAll('.era-card p')[2].textContent.includes('4')")
 prior=js("document.querySelectorAll('.era-card strong')[2].textContent")
 js("$('exclude-pkg').click()")
 assert js("document.querySelectorAll('.era-card p')[2].textContent.includes('5')")
 assert prior!=js("document.querySelectorAll('.era-card strong')[2].textContent")
 js("$('exclude-pkg').click();$('era-sources').click()")
 assert js("$('dataset').open")
 js("$('dataset').open=false; history.replaceState(null, '', location.pathname)")
 time.sleep(.15)
 js("scrollTo(0,0)")
 time.sleep(.15)
 assert js("scrollY===0")
 assert js("document.querySelectorAll('.plot .data').length")==18
 assert js("document.querySelectorAll('.plot .package').length")==2
 assert '291,000,000' in get('actuals')
 assert '64,000,000,000' in get('calc-out')
 shot(screens / 'Moore-Law-Lab-AR.png')
 js("$('to-en').click()")
 assert js('document.documentElement.dir')=='ltr'
 shot(screens / 'Moore-Law-Lab-EN.png')
 js("$('calc').scrollIntoView()")
 time.sleep(.1)
 shot(screens / 'Moore-Law-Lab-Calculator.png')
 js("$('learn').scrollIntoView()")
 time.sleep(.1)
 shot(screens / 'Moore-Law-Lab-Eras.png')
 js("$('practice').scrollIntoView()")
 time.sleep(.1)
 shot(screens / 'Moore-Law-Lab-Practice.png')
 js('scrollTo(0,0)')
 # جرّب سنتين: 2023 فيها عينتان و2025 بلا عيّنة مختارة؛ ثم التبديل والتنقل.
 setv('year','2023'); assert '25,000,000,000' in get('actuals') and '134,000,000,000' in get('actuals')
 assert js("[...document.querySelectorAll('.package')].every(p=>p.parentElement.querySelector('.halo'))")
 setv('year','2025'); assert 'No sample' in get('actuals')
 js("$('baseline').click()")
 assert js("document.querySelectorAll('.model').length===0 && $('model-read').hidden")
 js("$('baseline').click();$('prev').click()")
 assert get('shown-year')=='2024'
 setv('jump','0','change');assert '2,300' in get('actuals') and get('shown-year')=='1971'
 # تحقق من أوضاع الحاسبة الثلاثة ومن الأرقام العربية والفارسية والأخطاء والحالات الحدّية.
 setv('mode','year','change');assert get('calc-out')=='2024'
 setv('targetCount','48000000000');assert '2023.1699'==get('calc-out') and '2024' in get('calc-work')
 setv('targetCount','100');assert 'already reached' in get('calc-work')
 setv('mode','start','change');setv('targetCount','٦٤٬٠٠٠٬٠٠٠٬٠٠٠');assert get('calc-out')=='16,000,000,000'
 setv('period','0');assert js("$('calc-out').classList.contains('error')")
 setv('period','۲');assert get('calc-out')=='16,000,000,000'
 setv('mode','count','change');setv('targetYear','2019');assert 'cannot be before' in get('calc-out')
 setv('targetYear','2024');assert get('calc-out')=='64,000,000,000'
 # كل تمرين يمر بأشكال الإدخال الخاطئ وغير العددي والصحيح، من دون تثبيت نتيجة المحاولة القديمة.
 for i,a in enumerate(['٢٣٠٠','۱۶','2','8e6','2026']):
  setv(f'q-{i}','garbage');js(f"$('q-{i}').form.requestSubmit()");assert get(f'feedback-{i}')=='Enter a number first.'
  setv(f'q-{i}','10');js(f"$('q-{i}').form.requestSubmit()");assert get(f'feedback-{i}')=='Not quite.'
  setv(f'q-{i}',a);js(f"$('q-{i}').form.requestSubmit()");assert get(f'feedback-{i}')=='Correct.'
 # تحقق أن اختيار اللغة الافتراضية يبقى بعد إعادة التحميل.
 setv('default-lang','en','change');cdp('Page.reload');wait();assert js('document.documentElement.lang')=='en'
 setv('default-lang','ar','change');cdp('Page.reload');wait();assert js('document.documentElement.lang')=='ar'
 # تأكد أن العرض لا يفيض أفقيًا على 390px أو 320px، وأن الصفحة لم تستدعِ موقعًا.
 cdp('Emulation.setDeviceMetricsOverride',width=390,height=1120,deviceScaleFactor=1,mobile=True)
 js('scrollTo(0,0)')
 assert js('document.documentElement.scrollWidth===innerWidth')
 shot(screens / 'Moore-Law-Lab-mobile-AR.png')
 cdp('Emulation.setDeviceMetricsOverride',width=320,height=1000,deviceScaleFactor=1,mobile=True)
 assert js('document.documentElement.scrollWidth===innerWidth')
 js("$('to-en').click()")
 assert js('document.documentElement.scrollWidth===innerWidth')
 assert not [e for e in events if e.get('method')=='Runtime.exceptionThrown'],events
 assert not [e for e in events if e.get('method')=='Network.requestWillBeSent' and e['params']['request']['url'].startswith('http')],events
 print(f'Screenshots: {screens}')
 print('PASS: offline Chromium desktop + mobile; data, same-year marks, empty years, toggle and navigation, 3 calc modes, error/threshold cases, 5 exercises, era filter, RTL/LTR, saved default, no JS errors or HTTP requests.')
# أوقف العملية وأزل ملفات الملف الشخصي المؤقت حتى بعد فشل أي تحقق.
finally:
 if ws:ws.close()
 chrome.terminate();chrome.wait(timeout=8);log.close();profile.cleanup()
