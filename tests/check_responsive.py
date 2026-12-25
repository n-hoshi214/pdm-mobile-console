#!/usr/bin/env python3
"""Offline Chromium layout regression: no live API, credentials or network."""
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
css = (ROOT / "style.css").read_text()
markup = (ROOT / "index.html").read_text()
markup = re.sub(r'<link rel="stylesheet"[^>]*>', "", markup)
markup = re.sub(r'<script src="/app.js[^>]*></script>', "", markup)
app = (ROOT / "app.js").read_text()
english = json.loads(re.search(r"const EN = Object.freeze\((\{.*?\})\);", app, re.S).group(1))
sizes = [(320,568), (360,640), (375,667), (393,852), (414,896),
         (480,800), (540,960), (667,375), (844,390), (932,430),
         (1024,500)]
html_source = markup.replace("</head>", "<style>" + css + "</style></head>")
script = r"""
const source=SOURCE, dictionary=ENGLISH, sizes=SIZES;
const failures=[], checks=[];
function check(ok, context){checks.push(context);if(!ok)failures.push(context)}
function visible(e){return e.getClientRects().length && getComputedStyle(e).visibility!=='hidden'}
function fits(e){
  const box=e.getBoundingClientRect();
  const walker=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    if(!walker.currentNode.textContent.trim())continue;
    const r=e.ownerDocument.createRange();r.selectNodeContents(walker.currentNode);
    for(const rect of r.getClientRects()){
      if(rect.width && (rect.left<box.left-1 || rect.right>box.right+1 || rect.top<box.top-1 || rect.bottom>box.bottom+1))return false;
    }
  }
  return e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1;
}
async function run(w,h,lang){
  const frame=document.createElement('iframe');frame.style.cssText='border:0;width:'+w+'px;height:'+h+'px';
  const ready=new Promise(resolve=>frame.onload=resolve);
  frame.srcdoc=source;document.body.append(frame);await ready;
  const d=frame.contentDocument,$=id=>d.getElementById(id),win=frame.contentWindow;
  function result(ok,name){check(ok,w+'x'+h+' '+lang+' '+name)}
  if(lang==='en'){
    const walker=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){const n=walker.currentNode,k=n.nodeValue.trim();if(dictionary[k])n.nodeValue=dictionary[k]}
  }
  const label=s=>lang==='en'?(dictionary[s]||s):s;
  function controls(sel,kind){
    for(const e of d.querySelectorAll(sel)){
      if(!e.getClientRects().length)continue;
      result(fits(e),kind+' label '+e.textContent.trim());
      result(e.getBoundingClientRect().height>=44,kind+' touch height '+e.textContent.trim());
    }
  }
  result(win.innerWidth===w && win.innerHeight===h,'exact viewport');
  result(d.documentElement.scrollWidth<=w+1,'login page width');
  controls('#login .primary,#theme','login');
  d.body.classList.add('logged-in');$('login').hidden=true;$('console').hidden=false;
  $('quickbar').hidden=false;$('quick-target').append(new Option('Example long resource / VM 101'));
  $('connection').textContent=label('PDM 接続中');
  result(d.documentElement.scrollWidth<=w+1,'console page width');
  controls('#nav button,#quickbar button','navigation');
  const nav=$('nav').getBoundingClientRect(),quick=$('quickbar').getBoundingClientRect();
  result(nav.bottom<=h+1 && quick.bottom<=nav.top+1,'bottom controls do not overlap');
  $('mobile-menu').querySelector('[data-pdm-link]').hidden=false;$('mobile-menu').showModal();controls('#mobile-menu button,#mobile-menu a','menu');$('mobile-menu').close();
  $('resource-sheet-body').innerHTML='<div class="card"><div class="actions"></div></div>';
  for(const s of ['詳細','VMシリアルコンソール','VM画面 (noVNC)','スナップショット作成','シャットダウン','操作設定']){
    const b=d.createElement('button');b.textContent=label(s);$('resource-sheet-body').querySelector('.actions').append(b);
  }
  $('resource-sheet').showModal();controls('#resource-sheet button','resource');$('resource-sheet').close();
  $('confirm').showModal();controls('#confirm button','confirm');$('confirm').close();
  // Expose the production-only controls using fake labels; never load the native viewer.
  for(const id of ['terminal-login','terminal-reconnect','terminal-external'])$(id).hidden=false;
  $('terminal-hint').textContent=label('公式PDMへログインが必要な場合は、下のボタンでPMC内にログイン画面を表示できます。権限は公式PDMに従います。');
  $('terminal-dialog').showModal();controls('.terminal-buttons button,.terminal-buttons a','terminal');
  result($('terminal-body').getBoundingClientRect().height>=80,'terminal viewer room');
  $('terminal-dialog').dataset.mode='login';$('terminal-login').hidden=true;
  $('terminal-reconnect').textContent=label('ターミナルに戻る');
  $('terminal-hint').textContent=label('公式PDMのログインが完了したら、下の「ターミナルに戻る」を押してください。');
  controls('.terminal-buttons button,.terminal-buttons a','native login');
  $('terminal-dialog').dataset.mode='workspace';
  $('terminal-reconnect').textContent=label('再読み込み');$('terminal-close').textContent=label('PMCへ戻る');
  $('terminal-hint').textContent=label('この画面は公式PDMです。PMC内で認証・権限・リモート登録などの管理を続けられます。必要に応じて公式PDMにログインしてください。');
  controls('.terminal-buttons button,.terminal-buttons a','workspace');
  result($('terminal-body').getBoundingClientRect().height>=80,'workspace viewer room');
  $('terminal-dialog').close();frame.remove();
}
(async()=>{for(const [w,h] of sizes)for(const lang of ['ja','en'])await run(w,h,lang);
  const result=document.createElement('pre');result.id='result';
  result.textContent=JSON.stringify({checks:checks.length,failures});document.body.append(result);
})().catch(e=>{const p=document.createElement('pre');p.id='result';p.textContent=JSON.stringify({error:String(e)});document.body.append(p)});
""".replace("SOURCE", json.dumps(html_source)).replace("ENGLISH", json.dumps(english)).replace("SIZES", json.dumps(sizes))
browser = next((shutil.which(name) for name in ("chromium", "chromium-browser", "google-chrome") if shutil.which(name)), None)
if not browser:
    raise SystemExit("Install Chromium or Chrome to run this offline layout check.")
with tempfile.TemporaryDirectory() as temp:
    fixture = Path(temp) / "fixture.html"
    fixture.write_text("<!doctype html><meta charset=utf-8><body><script>" + script.replace("</script", r"<\/script") + "</script>")
    process = subprocess.run([browser, "--headless=new", "--disable-gpu", "--disable-background-networking",
                              "--no-first-run", "--no-default-browser-check",
                              "--user-data-dir=" + temp + "/profile", "--virtual-time-budget=15000",
                              "--dump-dom", fixture.as_uri()], capture_output=True, text=True, timeout=90)
    match = re.search(r'<pre id="result">(.*?)</pre>', process.stdout, re.S)
    if not match:
        raise SystemExit("Browser did not return layout results: " + process.stderr[-1500:])
    result = json.loads(html.unescape(match.group(1)))
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if result.get("error") or result.get("failures"):
        raise SystemExit(1)
