"""Inline CSS, JS and fonts into one self-contained HTML file per tone. No CDN, no web fonts."""
import base64
from pathlib import Path
HERE = Path(__file__).resolve().parent
def uri(p): return "data:font/woff2;base64," + base64.b64encode((HERE / "assets" / p).read_bytes()).decode()
css = (HERE / "src/motion.css").read_text().replace("__GEIST__", uri("geist.woff2")).replace("__GEISTMONO__", uri("geist-mono.woff2"))
js = (HERE / "src/motion.js").read_text()
tpl = (HERE / "src/template.html").read_text()
(HERE / "dist").mkdir(exist_ok=True)
for tone, name in (("mid", "autorouting-demo.html"), ("full", "autorouting-demo-full.html"), ("quiet", "autorouting-demo-quiet.html")):
    out = tpl.replace("__TONE__", tone).replace("/*__CSS__*/", css).replace("/*__JS__*/", js)
    (HERE / "dist" / name).write_text(out)
    print(name, len(out) // 1024, "KB")
