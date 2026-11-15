"""Erzeugt mein-laendle.html aus der Lustenau-Fassung (einmalig) – danach ist mein-laendle.html die Quelle."""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).parent
s = (ROOT.parent / 'LUSTENAU' / 'mein-lustenau.html').read_text(encoding='utf-8')
GEM = json.loads((ROOT / 'gemeinden.json').read_text(encoding='utf-8'))
R = []
def r(a, b, n=1): R.append((a, b, n))
r('<title>Mein Lustenau</title>', '<title>Mein Ländle</title>')
r('<i>L</i>Mein Lustenau</div>', '<i>L</i>Mein Ländle</div>')
r('Prototyp eines unabhängigen Bürgerprojekts – kein offizielles Angebot der Marktgemeinde Lustenau.', 'Unabhängiges Bürgerprojekt – kein offizielles Angebot des Landes Vorarlberg oder einer Gemeinde.')
r('<h1>Was soll in Lustenau besser werden?</h1>', '<h1>Was soll im Ländle besser werden?</h1>')
r("{id:'idee',n:'Idee für Lustenau',c:'#14161a'}", "{id:'wohnen',n:'Wohnen & Leben',c:'#c2185b'},\n {id:'gesund',n:'Gesundheit',c:'#00897b'},\n {id:'idee',n:'Idee fürs Ländle',c:'#14161a'}")
r("setView([47.4268,9.6595],14)", "setView([47.27,9.86],innerWidth<820?8.6:9.4)")
r("const map=L.map('map',{zoomControl:true})", "const map=L.map('map',{zoomControl:true,zoomSnap:.2})")
# Gemeinden
r("let filter=null,", "const GEM=" + json.dumps(GEM, ensure_ascii=False) + ";\nfunction gemOf(lat,lng){let b=null,bd=1e9;for(const [n,a,o] of GEM){const d=(a-lat)**2+((o-lng)*.68)**2;if(d<bd){bd=d;b=n}}return b}\nlet gem=null,filter=null,")
r("const items=all().filter(o=>!filter||o.c===filter)", "const items=all().filter(o=>(!filter||o.c===filter)&&(!gem||(o.g||gemOf(o.lat,o.lng))===gem))")
r('<div class="sort"><span id="count"></span>', '<div class="sort"><span id="count"></span><select id="gemSel"><option value="">Alle Gemeinden</option></select>')
r("document.getElementById('sortSel').onchange=e=>{sortBy=e.target.value;render()};",
  "document.getElementById('sortSel').onchange=e=>{sortBy=e.target.value;render()};\nconst gs=document.getElementById('gemSel');GEM.forEach(([n])=>{const o=document.createElement('option');o.value=n;o.textContent=n;gs.appendChild(o)});gs.onchange=e=>{gem=e.target.value||null;const g=GEM.find(x=>x[0]===gem);if(g)map.setView([g[1],g[2]],13.4);else map.setView([47.27,9.86],innerWidth<820?8.6:9.4);render()};")
r("<span class=\"cat\"><b style=\"background:${c.c}\"></b>${c.n}</span><span>${o.src_?", "<span class=\"cat\"><b style=\"background:${c.c}\"></b>${c.n}</span><span>${esc(o.g||gemOf(o.lat,o.lng))}</span><span>${o.src_?")
# Übersicht nach Gemeinden
m = re.search(r"const hot=ZONES\.map\(.*?\.sort\(\(a,b\)=>b\.v-a\.v\);", s)
if not m: sys.exit('MISS hot')
r(m.group(0), "const byG={};it.forEach(o=>{const g=o.g||gemOf(o.lat,o.lng);const z=byG[g]=byG[g]||{n:g,n2:0,v:0,sicher:0};z.n2++;z.v+=1+votes(o);if(o.c==='sicher')z.sicher++});const hot=Object.values(byG).sort((a,b)=>b.v-a.v).slice(0,10);")
r('Was Lustenau gerade bewegt', 'Was das Ländle gerade bewegt')
r('Orte mit den meisten Meldungen', 'Gemeinden mit den meisten Meldungen')
r("[['Titel','Kategorie',", "[['Titel','Kategorie','Gemeinde',")
r("it.map(o=>[o.t,C[o.c].n,", "it.map(o=>[o.t,C[o.c].n,o.g||gemOf(o.lat,o.lng),")
r('Noch keine Anliegen. Sei die oder der Erste', 'Hier noch keine Anliegen. Sei die oder der Erste')
r('.sort select{font:inherit;border:0;background:none;color:var(--ink);font-weight:600}', '.sort select{font:inherit;border:0;background:none;color:var(--ink);font-weight:600;max-width:46%}\n.sort{gap:8px;align-items:center}')
for a, b, n in R:
    if s.count(a) != n: sys.exit('MISS: ' + a[:90] + f' ({s.count(a)})')
    s = s.replace(a, b)
(ROOT / 'mein-laendle.html').write_text(s, encoding='utf-8')
print('ok', len(s))
