"""Build the dependency-free, offline HTML from editable source files."""
from pathlib import Path

# يُحدَّد مسار المشروع نسبة إلى مكان السكربت، وليس مكان تشغيل الأمر.
root = Path(__file__).resolve().parent
src = root / 'src'
# نقرأ UTF-8 للحفاظ على العربية في النصوص والتعليقات.
read = lambda name: (src / name).read_text(encoding='utf-8')
# نستبدل علامتي القالب بـ CSS، ثم القاموس يليه JavaScript الذي يعتمد عليه.
html = read('shell.html').replace('/* INLINE_CSS */', read('style.css'))
html = html.replace('/* INLINE_JS */', read('copy.js') + '\n' + read('app.js'))
# نكتب ملف التشغيل الواحد؛ لا bundler ولا اتصال إنترنت أثناء البناء أو فتح الملف.
(root / 'Moore-Law-Lab.html').write_text(html, encoding='utf-8', newline='\n')
