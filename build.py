"""Baut die Online-Fassung von Mein Ländle.

Quelle: mein-laendle.html (Vorschau, läuft auch ohne Server).
Ergebnis: site/public/index.html (mit Server-Anbindung) und site/functions/_filter.js
(derselbe Wortfilter wie im Browser, damit niemand ihn umgehen kann).
Aufruf: python -I build.py
"""
import sys, pathlib
ROOT = pathlib.Path(__file__).parent
src = (ROOT / 'mein-laendle.html').read_text(encoding='utf-8')

def cut(s, a, b):
    i = s.index(a); j = s.index(b, i) + len(b); return s[i:j]

# ---------- 1) Filter für den Server
block = cut(src, 'const CONF=', "return CODE_WORDS.some(w=>sq.includes(w.replace(/(.)\\1+/g,'$1')))}")
textcheck = r"""
export function textCheck(title,text){const all=title+' '+text;
 if(EMO.test(all))return 'Diese Emojis sind hier nicht erlaubt.';
 if(codeHit(all))return 'Dein Eintrag enthält verbotene oder hetzerische Begriffe und wurde aussortiert.';
 if(ACCUSE.test(norm(all))&&CRIME.test(norm(all)))return 'Bitte keine Vorwürfe gegen Bewohner oder bestimmte Häuser. Bei Straftaten: Polizei 133.';
 if(/(.)\1{5,}/.test(all)||/[^\w\sÀ-ÿ.,!?:;()\-–„“"'/%€&+*#@°]/u.test(all.replace(/\p{Extended_Pictographic}/gu,'').replace(/[​-‏⁠-⁤﻿]/g,'§')))return 'Bitte normal schreiben, ohne Sonder- oder unsichtbare Zeichen.';
 const sq=squash(all),words=norm(all).split(/[^a-z]+/).map(x=>x.replace(/(.)\1+/g,'$1'));
 if(BADSQ.some(w=>w.length>5?sq.includes(w):words.includes(w)))return 'Dein Eintrag enthält Beleidigungen oder abwertende Wörter und wurde aussortiert. Bitte sachlich bleiben.';
 if(groupHit(all))return 'Bitte beschreib das Problem (Ort, Uhrzeit, was passiert) – ohne Herkunft, Religion oder Gruppen von Menschen zu nennen.';
 for(const p of PATTERNS)if(p.re.test(all))return 'Bitte keine '+p.why+' angeben – sie werden automatisch aussortiert.';
 const letters=all.replace(/[^A-Za-zÄÖÜäöü]/g,'');if(letters.length>12&&letters.replace(/[^A-ZÄÖÜ]/g,'').length/letters.length>.6)return 'Bitte nicht in GROSSBUCHSTABEN schreiben.';
 return null}
"""
(ROOT / 'site/functions/_filter.js').write_text('// automatisch aus mein-laendle.html erzeugt – nicht von Hand ändern\n' + block + '\n' + textcheck, encoding='utf-8')

# ---------- 2) Seite mit Server-Anbindung
s = src
R = []
def r(a, b): R.append((a, b))
r("let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}\nif(!S||!S.items)S={items:[],voted:{},showDemo:true};\nfunction save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}\nfunction all(){return [...SEED,...S.items]}\nfunction votes(o){return (o.v||0)+(S.voted[o.id]?1:0)}",
  r"""let S={items:[],voted:{},reported:{},counts:{}};
function save(){}
function all(){return [...SEED,...S.items]}
function votes(o){return o.src_?(S.counts[o.id]||0):(o.v||0)}
async function api(path,body){const r=await fetch('/api/'+path,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});let d={};try{d=await r.json()}catch(e){}if(!r.ok)throw new Error(d.error||'Verbindung fehlgeschlagen. Bitte später nochmal.');return d}
async function load(){try{const d=await api('items');S.items=d.items;S.counts=d.counts||{};S.voted=Object.fromEntries((d.voted||[]).map(i=>[i,true]));S.reported=Object.fromEntries((d.reported||[]).map(i=>[i,true]));render()}catch(e){toast(e.message)}}
async function voteFor(o){try{const d=await api('vote',{id:o.id});S.voted[o.id]=d.voted;if(o.src_)S.counts[o.id]=d.v;else o.v=d.v;render()}catch(e){toast(e.message)}}
async function reportItem(id){try{await api('report',{id});S.reported[id]=true;map.closePopup();toast('Danke, wurde gemeldet.');load()}catch(e){toast(e.message)}}
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3500)}""")
r("el.querySelector('.vote').onclick=e=>{e.stopPropagation();S.voted[o.id]=!S.voted[o.id];save();render()};",
  "el.querySelector('.vote').onclick=e=>{e.stopPropagation();voteFor(o)};")
r("""${o.src_?'<br><a href="'+o.url+'" target="_blank" rel="noopener" style="font-size:12px">Quelle: '+esc(o.src)+' ↗</a>':''}`);""",
  """${o.src_?'<br><a href="'+o.url+'" target="_blank" rel="noopener" style="font-size:12px">Quelle: '+esc(o.src)+' ↗</a>':(S.reported[o.id]?'<br><span style="font-size:12px;color:#6f6b65">Gemeldet ✓</span>':'<br><a href="#" onclick="reportItem(\\''+o.id+'\\');return false" style="font-size:12px;color:#a12318">Unangemessen? Melden</a>')}`);""")
r(" const day=new Date().toDateString();if(S.items.filter(o=>new Date(o.ts).toDateString()===day).length>=5)return 'Du hast heute schon 5 Anliegen eingetragen. Morgen geht es weiter.';\n", "")
r(" const last=S.items.reduce((m,o)=>Math.max(m,o.ts),0);if(Date.now()-last<30000)return 'Bitte warte kurz vor dem nächsten Eintrag.';\n", "")
r(" const o={id:'u'+Date.now(),t,x:document.getElementById('fText').value.trim(),c:catSel,lat:pending.lat,lng:pending.lng,v:0,ts:Date.now()};S.items.push(o);S.voted[o.id]=true;save();modal.classList.remove('show');document.getElementById('fTitle').value='';document.getElementById('fText').value='';render();map.setView([o.lat,o.lng],17);setTimeout(()=>markers[o.id]&&markers[o.id].openPopup(),200)};",
  r""" const btn=document.getElementById('bSave');btn.disabled=true;btn.textContent='Speichere …';
 api('items',{t,x:document.getElementById('fText').value.trim(),c:catSel,lat:pending.lat,lng:pending.lng,hp:document.getElementById('fWeb').value}).then(d=>{const o=d.item;S.items.unshift(o);S.voted[o.id]=true;modal.classList.remove('show');document.getElementById('fTitle').value='';document.getElementById('fText').value='';render();map.setView([o.lat,o.lng],17);setTimeout(()=>markers[o.id]&&markers[o.id].openPopup(),200);toast('Danke! Dein Anliegen ist jetzt für alle sichtbar.')}).catch(e=>showErr(e.message)).finally(()=>{btn.disabled=false;btn.textContent='Anliegen speichern'})};""")
r("<b>Vorschau-Version.</b> Einträge werden nur auf deinem Gerät gespeichert, nicht übermittelt. Bereits eingetragen: Anliegen, die Lustenauer öffentlich genannt haben – jeweils mit Quelle.",
  "<b>Alle Einträge sind öffentlich sichtbar.</b> Unangemessenes wird automatisch aussortiert und kann gemeldet werden. Mit „Quelle“ markiert: Anliegen, die Vorarlberger bereits öffentlich genannt haben.")
r("<br><b>Vorschau:</b> Dein Eintrag bleibt nur auf deinem Gerät und wird noch nicht übermittelt.", "<br>Dein Eintrag ist sofort für alle sichtbar.")
r("<b>Datenschutz:</b> Vorschau-Version – Einträge bleiben nur auf deinem Gerät und werden nicht übermittelt. Keine Konten, keine Namen, kein Tracking.",
  "<b>Datenschutz:</b> Gespeichert werden nur Anliegen, Ort und Zeitpunkt. Gegen Missbrauch nutzen wir eine anonymisierte Kennung (Hash) – deine IP-Adresse wird nicht gespeichert. Keine Konten, keine Cookies, kein Tracking.")
r('<div class="hint" id="hint">Tippe auf die Karte, wo es ist</div>', '<div class="hint" id="hint">Tippe auf die Karte, wo es ist</div><div class="hint" id="toast" style="top:auto;bottom:24px"></div>')
r("renderChips();render();", "renderChips();render();load();setInterval(()=>{if(!document.hidden&&!modal.classList.contains('show'))load()},60000);")
for a, b in R:
    if s.count(a) != 1: sys.exit('MISS: ' + a[:80])
    s = s.replace(a, b)
(ROOT / 'site/public/index.html').write_text(s, encoding='utf-8')
print('ok')
