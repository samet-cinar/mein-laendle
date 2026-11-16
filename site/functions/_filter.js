// automatisch aus mein-laendle.html erzeugt – nicht von Hand ändern
const CONF={'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','і':'i','ј':'j','к':'k','м':'m','т':'t','н':'h','в':'b','α':'a','ε':'e','ο':'o','ρ':'p','τ':'t','κ':'k','ι':'i','ν':'v','υ':'u','ѕ':'s','ԁ':'d','ɡ':'g','ӏ':'l','|':'i','€':'e','(':'c','+':'t','¡':'i','ł':'l','ø':'o','ß':'ss'};
const pre=t=>t.normalize('NFKC').replace(/[\u200B-\u200F\u2060-\u2064\uFEFF\u00AD\u034F\u180E]/g,'').replace(/[\u{1F3FB}-\u{1F3FF}\uFE0F]/gu,'').split('').map(c=>CONF[c]??CONF[c.toLowerCase()]??c).join('');
const norm=t=>pre(t).normalize('NFD').replace(/[\u0300-\u036f]/g,m=>m==='\u0308'?'e':'').toLowerCase().replace(/[0@4]/g,m=>({'0':'o','@':'a','4':'a'}[m])).replace(/1|!/g,'i').replace(/3/g,'e').replace(/5|\$/g,'s').replace(/7/g,'t').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const squash=t=>norm(t).replace(/[^a-z]/g,'').replace(/(.)\1+/g,'$1');
const BAD=['neger','nigger','nigga','kanake','kanacke','kameltreiber','ziegenficker','schlitzauge','zigeuner','judensau','saujud','untermensch','scheissauslaender','auslaenderraus','abschaum','gesindel','hurensohn','hurenson','wichser','fotze','missgeburt','spast','schwuchtel','tschusch','tschuschen','bimbo','vergasen','vergast','siegheil','heilhitler','hitler','arschloch','ficken','scheisse','vollidiot','schlampe','bastard','krepier','verreck','umbringen','totschlagen','abstechen','aufhaengen','pack','affe','affen','idiot','idioten','penner','hure','huren','nazi','fick','fickt'];
const BADSQ=BAD.map(w=>w.replace(/(.)\1+/g,'$1'));
const GPRE=['auslaender','tuerke','tuerkin','araber','afghan','syrer','tschetschen','kurde','albaner','serbe','kroate','bosnier','jugo','rumaene','bulgare','russe','ukrainer','afrikaner','nordafrika','marokkan','algerier','tunesier','somali','eritre','nigerian','fluechtling','asylant','asylwerber','migrant','muslim','moslem','islam','zugereist','zuwanderer','kopftuch','ausserirdisch'];
const GEXACT=['roma','sinti','jude','juden','polen','pole','christen','tuerken','kurden','serben','russen','tuerk'];
function groupHit(t){return norm(t).split(/[^a-z]+/).some(w=>w&&(GEXACT.includes(w)||GPRE.some(p=>w.startsWith(p))))}
const PATTERNS=[
 {re:/(\+?\d[\d\s\/\-().]{6,}\d)/,why:'Telefonnummern'},
 {re:/[\w.+-]+@[\w-]+\.[\w.]+/,why:'E-Mail-Adressen'},
 {re:/(https?:\/\/|www\.|\.(at|com|de|ch|net|org|io)\b)/i,why:'Links'},
 {re:/\b[A-Z]{1,2}[\s-]\d{1,5}[\s-]?[A-Z]{1,3}(?![A-Za-zÄÖÜäöüß])/,why:'Autokennzeichen'},
 {re:/\b([Hh]err|[Ff]rau|[Ff]amilie|[Ff]am\.|[Hh]r\.|[Ff]r\.)\s+[A-ZÄÖÜ][a-zäöüß]+/,why:'Namen von Personen'},
 {re:/@\w{3,}/,why:'Profilnamen'}
];
const CODE_WORDS=['remigration','umvolkung','bevoelkerungsaustausch','volksaustausch','kulturbereicher','goldstueck','messermann','messermaenner','messermigrant','invasor','musel','kopftuchmaedchen','asylbetrueger','asyltourist','sozialschmarotzer','volksverraeter','neger','rapefugee','siegheil','heilhitler','whitepower','whitelivesmatter','vierzehnworte','fourteenwords','reichsflagge','reichsbuerger','herrenrasse','rassenmischung'];
const EMO=/(⚡\s*⚡|🐒|🐵|🦍|🍌|🐷.*(muslim|jude)|✋🏻|👌🏻)/u;
const ACCUSE=/(wohn|haus|nachbar|hausnummer|nr\.?\s*\d)/i, CRIME=/(dealer|drogen|kriminell|verbrecher|dieb|einbrecher|schlaeger|pervers|paedo|vergewaltig|terror)/i;
function codeHit(t){const n=pre(t).toLowerCase(),w=norm(t),sq=squash(t);
 if(/(^|\D)14\s*[\/\-.]?\s*88(\D|$)/.test(n)||/(^|\D)1488(\D|$)/.test(n))return true;
 if(/(^|\D)(88|18|28)(\D|$)/.test(n)&&/(heil|hh|sieg|weiss|white|reich|fuehrer|ah\b)/.test(n))return true;
 if(/(^|[^a-z])(hh|ss|sa)([^a-z]|$)/.test(n)&&/(heil|sieg|fuehrer|reich)/.test(w))return true;
 return CODE_WORDS.some(w=>sq.includes(w.replace(/(.)\1+/g,'$1')))}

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
