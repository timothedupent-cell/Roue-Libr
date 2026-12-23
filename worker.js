// Roue Libre : serveur Cloudflare Worker (page + connexion Strava + messagerie)
// Réglages du Worker : variables STRAVA_CLIENT_ID (texte) et STRAVA_CLIENT_SECRET (secret),
// et une base D1 liée sous le nom DB (les tables se créent toutes seules).
const PAGE = "<!DOCTYPE html>\n<html lang=\"fr\">\n<head>\n<meta charset=\"utf-8\">\n<title>Roue Libre</title>\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<style>\n:root{--bg:#fff;--side:#f2f3f5;--ink:#2e3338;--mut:#5c6670;--line:#e1e3e6;--acc:#5865f2;--or:#fc5200;\nbox-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--bg:#313338;--side:#2b2d31;--ink:#f2f3f5;--mut:#b5bac1;--line:#3f4147;color-scheme:dark}}\n:root[data-theme=\"dark\"]{--bg:#313338;--side:#2b2d31;--ink:#f2f3f5;--mut:#b5bac1;--line:#3f4147;color-scheme:dark}\n*{box-sizing:border-box}\nbody{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.45 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif}\na,button,input{font:inherit}\na:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--acc);outline-offset:2px}\n.wrap{max-width:480px;margin:0 auto;padding:32px 20px 96px}\n.wrap.t{padding:0 16px}\n.c{text-align:center}\n.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}\n.pp{width:112px;height:112px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 14px}\n.ini{display:grid;place-items:center;background:var(--acc);color:#fff;font-weight:800}\n.pp.ini{font-size:46px}\nh1{font-size:28px;font-weight:800;letter-spacing:-.5px;margin:6px 0 2px}\n.top h1{margin:0}\n.logo{font-size:56px;line-height:1;letter-spacing:-2px;margin-bottom:10px}\n.mut{color:var(--mut);margin:0}\n.strava{display:block;width:100%;background:var(--or);color:#fff;font-weight:700;padding:15px;border-radius:8px;font-size:17px;margin-top:28px;text-align:center;text-decoration:none}\n.stats{display:flex;margin:24px 0 8px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}\n.stats div{flex:1;padding:14px 4px;border-left:1px solid var(--line)}.stats div:first-child{border:0}\n.stats b{display:block;font-size:26px;font-weight:800}.stats small{color:var(--mut)}\n.row{display:flex;justify-content:space-between;padding:13px 2px;border-bottom:1px solid var(--line)}\n.row span:first-child{color:var(--mut)}.row b{font-weight:700}\n.btn{display:inline-block;padding:11px 18px;border-radius:8px;background:var(--side);color:var(--ink);font-weight:600;border:0;cursor:pointer;text-decoration:none;min-height:44px}\n.btn.pri{background:var(--acc);color:#fff}\n.gap{display:flex;gap:8px;justify-content:center;margin-top:22px;flex-wrap:wrap}\n.err{margin:16px 0;padding:14px;border-radius:8px;background:var(--side);border-left:4px solid var(--or)}\n.in{width:100%;padding:12px;border-radius:8px;border:0;background:var(--side);color:inherit}\n.av{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none}\n.av.ini{display:grid;place-items:center;background:var(--acc);color:#fff;font-weight:800}\n.cv{display:flex;gap:12px;align-items:center;width:100%;padding:12px 2px;border:0;border-bottom:1px solid var(--line);background:none;color:inherit;text-align:left;cursor:pointer;min-height:64px}\n.cb{flex:1;min-width:0;display:flex;flex-direction:column}\n.cb small{color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.ct{display:flex;flex-direction:column;align-items:flex-end;gap:4px;color:var(--mut);font-size:12px}\n.bd{background:var(--acc);color:#fff;border-radius:999px;padding:1px 7px;font-style:normal;font-weight:700;font-size:12px;min-width:20px;text-align:center}\nnav{position:fixed;left:0;right:0;bottom:0;background:var(--bg);border-top:1px solid var(--line);display:flex;padding-bottom:env(safe-area-inset-bottom,0px)}\nnav[hidden]{display:none}\nnav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;min-height:60px;background:none;border:0;color:var(--mut);font-weight:600;position:relative;cursor:pointer}\nnav button span{font-size:22px;line-height:1}\nnav button.on{color:var(--acc)}\nnav .bd{position:absolute;top:4px;left:calc(50% + 8px)}\n.th{position:sticky;top:env(safe-area-inset-top,0px);background:var(--bg);display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);z-index:2}\n.ml{display:flex;flex-direction:column;gap:8px;padding:14px 0;min-height:60vh}\n.b{max-width:80%;padding:9px 12px;border-radius:14px 14px 14px 4px;background:var(--side);align-self:flex-start}\n.b.me{align-self:flex-end;background:var(--acc);color:#fff;border-radius:14px 14px 4px 14px}\n.b p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.b small{opacity:.7;font-size:11px}\n.cmp{position:sticky;bottom:0;background:var(--bg);display:flex;gap:8px;padding:10px 0 calc(10px + env(safe-area-inset-bottom,0px))}\n.sheet{position:fixed;inset:0;background:var(--bg);z-index:10;padding:calc(20px + env(safe-area-inset-top,0px)) 20px 20px;overflow:auto;max-width:480px;margin:0 auto}\n.sheet[hidden]{display:none}\n#res{margin-top:12px}\n</style>\n</head>\n<body>\n<main id=\"app\" class=\"wrap\"></main>\n<nav id=\"nav\" hidden><button data-t=\"profile\"><span>\ud83d\udc64</span>Profil</button><button data-t=\"msgs\"><span>\ud83d\udcac</span>Messages<i id=\"bdg\" class=\"bd\" hidden></i></button></nav>\n<script>\nconst $=id=>document.getElementById(id);\nconst esc=s=>String(s==null?\"\":s).replace(/[&<>\"]/g,c=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\"}[c]));\nconst ERR={denied:\"Tu as refus\u00e9 l\u2019acc\u00e8s sur Strava.\",state:\"La connexion a expir\u00e9 ou ne correspond pas \u00e0 ta demande. R\u00e9essaie.\",oauth:\"Strava a refus\u00e9 la connexion. V\u00e9rifie la configuration de l\u2019application Strava.\",expired:\"Ta session Strava a expir\u00e9. Reconnecte-toi.\",server:\"Le serveur n\u2019a pas pu joindre Strava. R\u00e9essaie dans un instant.\",offline:\"Impossible de joindre le serveur. Cette page doit \u00eatre ouverte depuis l\u2019adresse de ton Worker.\"};\nconst S={tab:\"profile\",me:null,data:null,err:\"\",conv:[],unread:0,peer:null,msgs:[],last:0,nodb:false};\nasync function call(p,body){try{const r=await fetch(p,body?{method:\"POST\",credentials:\"same-origin\",headers:{\"content-type\":\"application/json\"},body:JSON.stringify(body)}:{credentials:\"same-origin\"});let j=null;try{j=await r.json()}catch(x){}return {ok:r.ok,status:r.status,j}}catch(x){return {ok:false,status:0,j:null}}}\nconst num=n=>n==null?\"\u2013\":Number(n).toLocaleString(\"fr-FR\");\nconst km=o=>o&&o.distance!=null?Math.round(o.distance/1000).toLocaleString(\"fr-FR\")+\" km\":\"\u2013\";\nconst hm=ts=>{const d=new Date(ts);return d.toDateString()===new Date().toDateString()?d.toLocaleTimeString(\"fr-FR\",{hour:\"2-digit\",minute:\"2-digit\"}):d.toLocaleDateString(\"fr-FR\",{day:\"numeric\",month:\"short\"})};\nconst ini1=n=>esc(((n||\"?\")[0]||\"?\").toUpperCase());\nconst av=(n,pic)=>/^https?:\\/\\//.test(pic||\"\")?`<img class=\"av\" src=\"${esc(pic)}\" alt=\"\" data-ini=\"${ini1(n)}\" referrerpolicy=\"no-referrer\">`:`<div class=\"av ini\" aria-hidden=\"true\">${ini1(n)}</div>`;\ndocument.addEventListener(\"error\",e=>{const t=e.target;if(t.tagName===\"IMG\"&&t.dataset.ini){const d=document.createElement(\"div\");d.className=t.classList.contains(\"pp\")?\"pp ini\":\"av ini\";d.textContent=t.dataset.ini;t.replaceWith(d)}},true);\nfunction login(e){$(\"app\").innerHTML=`<div class=\"c\"><h1 class=\"logo\">Roue Libre</h1><p class=\"mut\">Connecte ton compte Strava pour continuer.</p></div>${e?`<div class=\"err\" role=\"alert\">${esc(ERR[e]||\"Erreur inconnue.\")}</div>`:\"\"}<a class=\"strava\" href=\"/auth/login\">Se connecter avec Strava</a>`}\nfunction profile(d){const m=d.me,T=d.stats||{},tot=d.stats?[\"all_ride_totals\",\"all_run_totals\",\"all_swim_totals\"].reduce((n,k)=>n+(T[k]?T[k].count:0),0):null;\nconst pic=/^https?:\\/\\//.test(m.profile||\"\")?`<img class=\"pp\" src=\"${esc(m.profile)}\" alt=\"Photo de profil\" data-ini=\"${ini1(m.firstname)}\" referrerpolicy=\"no-referrer\">`:`<div class=\"pp ini\" aria-hidden=\"true\">${ini1(m.firstname)}</div>`;\n$(\"app\").innerHTML=`<div class=\"c\">${pic}<h1>${esc((m.firstname||\"\")+\" \"+(m.lastname||\"\"))}</h1><p class=\"mut\">${esc([m.city,m.country].filter(Boolean).join(\", \"))}</p></div>\n<div class=\"stats c\"><div><b>${num(m.friend_count)}</b><small>Abonnements</small></div><div><b>${num(m.follower_count)}</b><small>Abonn\u00e9s</small></div><div><b>${num(tot)}</b><small>Sorties</small></div></div>\n${m.follower_count==null?`<p class=\"mut c\">Les abonn\u00e9s demandent l\u2019autorisation \u00ab profil complet \u00bb pendant la connexion.</p>`:\"\"}\n${d.stats?`<div class=\"row\"><span>V\u00e9lo, total</span><b>${km(T.all_ride_totals)}</b></div><div class=\"row\"><span>V\u00e9lo, cette ann\u00e9e</span><b>${km(T.ytd_ride_totals)}</b></div><div class=\"row\"><span>D\u00e9nivel\u00e9 v\u00e9lo, total</span><b>${T.all_ride_totals?num(Math.round(T.all_ride_totals.elevation_gain))+\" m\":\"\u2013\"}</b></div><div class=\"row\"><span>Course \u00e0 pied, total</span><b>${km(T.all_run_totals)}</b></div>`:\"\"}\n<div class=\"gap\"><a class=\"btn\" href=\"/\">Actualiser</a><a class=\"btn\" href=\"/auth/logout\">Se d\u00e9connecter</a></div>`}\nfunction msgsView(){$(\"app\").innerHTML=`<div class=\"top\"><h1>Messages</h1><button class=\"btn pri\" data-a=\"new\">Nouveau</button></div><div id=\"cl\"></div>\n<div id=\"sr\" class=\"sheet\" hidden><div class=\"top\"><h1>Nouveau message</h1><button class=\"btn\" data-a=\"close\">Fermer</button></div><input id=\"q\" class=\"in\" placeholder=\"Chercher un membre\" aria-label=\"Chercher un membre\" autocomplete=\"off\"><div id=\"res\"></div></div>`;paintConv()}\nfunction paintConv(){const l=$(\"cl\");if(!l)return;\nif(S.nodb){l.innerHTML='<div class=\"err\" role=\"alert\">La messagerie n\u2019est pas encore activ\u00e9e : lie une base D1 nomm\u00e9e DB \u00e0 ton Worker.</div>';return}\nl.innerHTML=S.conv.map(c=>`<button class=\"cv\" data-a=\"open\" data-id=\"${c.peer}\" data-name=\"${esc(c.name||\"Membre\")}\" data-pic=\"${esc(c.pic||\"\")}\">${av(c.name,c.pic)}<span class=\"cb\"><b>${esc(c.name||\"Membre\")}</b><small>${c.sender===S.me.id?\"Toi : \":\"\"}${esc(c.body)}</small></span><span class=\"ct\">${hm(c.ts)}${c.unread?`<i class=\"bd\">${c.unread}</i>`:\"\"}</span></button>`).join(\"\")||'<p class=\"mut\">Aucune conversation. Appuie sur \u00ab Nouveau \u00bb pour \u00e9crire \u00e0 un membre.</p>'}\nfunction threadView(){const P=S.peer,a=$(\"app\");a.className=\"wrap t\";\na.innerHTML=`<div class=\"th\"><button class=\"btn\" data-a=\"back\" aria-label=\"Retour\">\u2190</button>${av(P.name,P.pic)}<b>${esc(P.name)}</b></div><div id=\"ml\" class=\"ml\" aria-live=\"polite\"></div><p id=\"er\" class=\"mut c\" role=\"alert\"></p><form id=\"cmp\" class=\"cmp\"><input id=\"mi\" class=\"in\" maxlength=\"2000\" placeholder=\"\u00c9crire un message\" autocomplete=\"off\" aria-label=\"Message\"><button class=\"btn pri\">Envoyer</button></form>`;paintMsgs(true)}\nfunction paintMsgs(force){const l=$(\"ml\");if(!l)return;const near=force||innerHeight+scrollY>=document.body.scrollHeight-120;\nl.innerHTML=S.msgs.length?S.msgs.map(m=>`<div class=\"b ${m.sender===S.me.id?\"me\":\"\"}\"><p>${esc(m.body)}</p><small>${hm(m.ts)}</small></div>`).join(\"\"):'<p class=\"mut c\">Aucun message. \u00c9cris le premier.</p>';\nif(near)scrollTo(0,document.body.scrollHeight)}\nfunction paintNav(){const n=$(\"nav\");n.hidden=!(S.me&&!S.peer);n.querySelectorAll(\"button\").forEach(b=>b.classList.toggle(\"on\",b.dataset.t===S.tab));const b=$(\"bdg\");b.textContent=S.unread>99?\"99+\":S.unread;b.hidden=!S.unread}\nfunction render(){$(\"app\").className=\"wrap\";\nif(!S.me)login(S.err);else if(S.tab===\"profile\")profile(S.data);else if(S.peer)threadView();else msgsView();\npaintNav()}\nasync function loadConv(){const r=await call(\"/api/conversations\");\nif(r.status===503)S.nodb=true;else if(r.ok){S.nodb=false;S.conv=r.j.conversations;S.unread=S.conv.reduce((n,c)=>n+c.unread,0)}\npaintNav();if(S.tab===\"msgs\"&&!S.peer)paintConv()}\nasync function openThread(p){S.tab=\"msgs\";S.peer=p;S.msgs=[];S.last=0;render();\nconst r=await call(\"/api/messages?peer=\"+p.id+\"&after=0\");\nif(r.ok){S.msgs=r.j.messages;S.last=S.msgs.reduce((m,x)=>Math.max(m,x.id),0);paintMsgs(true)}loadConv()}\nlet tq=0;\nasync function search(q){const r=await call(\"/api/users?q=\"+encodeURIComponent(q)),b=$(\"res\");if(!b)return;\nif(!r.ok){b.innerHTML=`<p class=\"mut\">${r.status===503?\"La messagerie n\u2019est pas activ\u00e9e.\":\"Recherche impossible.\"}</p>`;return}\nb.innerHTML=r.j.users.map(u=>`<button class=\"cv\" data-a=\"open\" data-id=\"${u.id}\" data-name=\"${esc(u.name)}\" data-pic=\"${esc(u.pic||\"\")}\">${av(u.name,u.pic)}<span class=\"cb\"><b>${esc(u.name)}</b></span></button>`).join(\"\")||'<p class=\"mut\">Aucun membre trouv\u00e9. Les autres membres apparaissent ici apr\u00e8s leur premi\u00e8re connexion.</p>'}\nasync function tick(){if(document.hidden||!S.me)return;\nif(S.peer){const r=await call(\"/api/messages?peer=\"+S.peer.id+\"&after=\"+S.last);\nif(r.ok&&r.j.messages.length){S.msgs.push(...r.j.messages);S.last=S.msgs.reduce((m,x)=>Math.max(m,x.id),0);paintMsgs(false)}}\nloadConv()}\ndocument.addEventListener(\"click\",e=>{const b=e.target.closest(\"[data-a],[data-t]\");if(!b)return;const D=b.dataset;\nif(D.t){S.tab=D.t;S.peer=null;render();if(D.t===\"msgs\")loadConv();return}\nif(D.a===\"new\"){$(\"sr\").hidden=false;$(\"q\").value=\"\";search(\"\");$(\"q\").focus()}\nelse if(D.a===\"close\")$(\"sr\").hidden=true;\nelse if(D.a===\"open\")openThread({id:+D.id,name:D.name,pic:D.pic});\nelse if(D.a===\"back\"){S.peer=null;render();loadConv()}});\ndocument.addEventListener(\"input\",e=>{if(e.target.id===\"q\"){clearTimeout(tq);const v=e.target.value.trim();tq=setTimeout(()=>search(v),250)}});\ndocument.addEventListener(\"submit\",async e=>{e.preventDefault();if(e.target.id!==\"cmp\"||!S.peer)return;\nconst i=$(\"mi\"),t=i.value.trim();if(!t)return;i.value=\"\";$(\"er\").textContent=\"\";\nconst r=await call(\"/api/messages\",{peer:S.peer.id,body:t});\nif(r.ok){S.msgs.push(r.j.message);S.last=Math.max(S.last,r.j.message.id);paintMsgs(true)}\nelse{i.value=t;$(\"er\").textContent=\"Message non envoy\u00e9. R\u00e9essaie.\"}});\ndocument.addEventListener(\"visibilitychange\",()=>{if(!document.hidden)tick()});\nasync function boot(){const e=new URLSearchParams(location.search).get(\"e\");if(e)history.replaceState(null,\"\",location.pathname);\n$(\"app\").innerHTML='<p class=\"mut c\">Chargement\u2026</p>';\nconst r=await call(\"/api/me\");\nif(r.status===0){S.err=\"offline\";render();return}\nif(r.status===401){S.err=e||(r.j&&r.j.error===\"expired\"?\"expired\":\"\");render();return}\nif(!r.ok){S.err=\"server\";render();return}\nS.data=r.j;S.me={id:r.j.me.id};render();loadConv();setInterval(tick,5000)}\nboot();\n</script>\n</body>\n</html>\n";
const API = "https://www.strava.com/api/v3";
const TOKEN = "https://www.strava.com/oauth/token";
const SCOPE = "read,profile:read_all,activity:read";
const SESSION = 15552000; // 180 jours
const enc = new TextEncoder();

const cookie = (n, v, age) => n + "=" + v + "; Path=/; Max-Age=" + age + "; HttpOnly; Secure; SameSite=Lax";
const getCookie = (req, n) => {
  const m = (req.headers.get("Cookie") || "").match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
  return m ? m[1] : "";
};
const json = (o, status = 200, cookies = []) => {
  const h = new Headers({ "content-type": "application/json;charset=utf-8", "cache-control": "no-store" });
  cookies.forEach((c) => h.append("Set-Cookie", c));
  return new Response(JSON.stringify(o), { status, headers: h });
};
const go = (loc, cookies = []) => {
  const h = new Headers({ Location: loc });
  cookies.forEach((c) => h.append("Set-Cookie", c));
  return new Response(null, { status: 302, headers: h });
};
const b64 = (s) => btoa(String.fromCharCode(...enc.encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
async function hmac(env, data) {
  const k = await crypto.subtle.importKey("raw", enc.encode("rl:" + env.STRAVA_CLIENT_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, enc.encode(data));
  return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function token(env, params) {
  const r = await fetch(TOKEN, {
    method: "POST",
    body: new URLSearchParams({ client_id: env.STRAVA_CLIENT_ID, client_secret: env.STRAVA_CLIENT_SECRET, ...params }),
  });
  return r.ok ? r.json() : null;
}
const totals = (t) => t && { count: t.count, distance: t.distance, elevation_gain: t.elevation_gain };

let ready = false;
async function init(env) {
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, pic TEXT, seen INTEGER)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, lo INTEGER NOT NULL, hi INTEGER NOT NULL, sender INTEGER NOT NULL, body TEXT NOT NULL, ts INTEGER NOT NULL)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_conv ON messages (lo, hi, id)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS reads (uid INTEGER NOT NULL, peer INTEGER NOT NULL, last_id INTEGER NOT NULL, PRIMARY KEY (uid, peer))"),
  ]);
  ready = true;
}
// Enregistre le membre et renvoie le cookie signé qui prouve son identité à la messagerie.
async function ident(env, a) {
  if (!a || !a.id) return null;
  const name = ((a.firstname || "") + " " + (a.lastname || "")).trim() || "Membre";
  if (env.DB) {
    try {
      await init(env);
      await env.DB.prepare("INSERT INTO users (id, name, pic, seen) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(id) DO UPDATE SET name = ?2, pic = ?3, seen = ?4")
        .bind(a.id, name, a.profile || "", Date.now()).run();
    } catch (e) {}
  }
  const d = b64(JSON.stringify({ id: a.id, n: name }));
  return cookie("rl_user", d + "." + (await hmac(env, d)), SESSION);
}
async function who(req, env) {
  const v = getCookie(req, "rl_user");
  const i = v.lastIndexOf(".");
  if (i < 1) return null;
  const d = v.slice(0, i);
  if ((await hmac(env, d)) !== v.slice(i + 1)) return null;
  try { return JSON.parse(unb64(d)); } catch (e) { return null; }
}

async function chat(req, env, u, p) {
  const me = await who(req, env);
  if (!me) return json({ error: "noauth" }, 401);
  if (!env.DB) return json({ error: "nodb" }, 503);
  await init(env);
  const post = req.method === "POST";
  if (post && req.headers.get("Origin") !== u.origin) return json({ error: "origin" }, 403);

  if (p === "/api/users") {
    const q = (u.searchParams.get("q") || "").slice(0, 50).replace(/[%_\\]/g, "\\$&");
    const r = await env.DB.prepare("SELECT id, name, pic FROM users WHERE id != ?1 AND name LIKE ?2 ESCAPE '\\' ORDER BY name LIMIT 20").bind(me.id, "%" + q + "%").all();
    return json({ users: r.results });
  }
  if (p === "/api/conversations") {
    const r = await env.DB.prepare(
      "SELECT m.id, m.sender, m.body, m.ts, CASE WHEN m.lo = ?1 THEN m.hi ELSE m.lo END AS peer, u.name, u.pic, " +
      "(SELECT COUNT(*) FROM messages x WHERE x.lo = m.lo AND x.hi = m.hi AND x.sender != ?1 AND x.id > COALESCE((SELECT last_id FROM reads r WHERE r.uid = ?1 AND r.peer = CASE WHEN m.lo = ?1 THEN m.hi ELSE m.lo END), 0)) AS unread " +
      "FROM messages m LEFT JOIN users u ON u.id = CASE WHEN m.lo = ?1 THEN m.hi ELSE m.lo END " +
      "WHERE m.id IN (SELECT MAX(id) FROM messages WHERE lo = ?1 OR hi = ?1 GROUP BY lo, hi) ORDER BY m.id DESC LIMIT 50"
    ).bind(me.id).all();
    return json({ conversations: r.results });
  }
  if (p === "/api/messages" && !post) {
    const peer = +u.searchParams.get("peer");
    const after = +u.searchParams.get("after") || 0;
    if (!Number.isInteger(peer) || peer < 1 || peer === me.id) return json({ error: "peer" }, 400);
    const lo = Math.min(me.id, peer), hi = Math.max(me.id, peer);
    const rows = (await env.DB.prepare("SELECT id, sender, body, ts FROM messages WHERE lo = ?1 AND hi = ?2 AND id > ?3 ORDER BY id DESC LIMIT 100").bind(lo, hi, after).all()).results.reverse();
    if (rows.length) {
      await env.DB.prepare("INSERT INTO reads (uid, peer, last_id) VALUES (?1, ?2, ?3) ON CONFLICT(uid, peer) DO UPDATE SET last_id = MAX(last_id, excluded.last_id)").bind(me.id, peer, rows[rows.length - 1].id).run();
    }
    const info = await env.DB.prepare("SELECT id, name, pic FROM users WHERE id = ?1").bind(peer).first();
    return json({ messages: rows, peer: info });
  }
  if (p === "/api/messages" && post) {
    let b;
    try { b = await req.json(); } catch (e) { return json({ error: "json" }, 400); }
    const peer = +b.peer;
    const body = String(b.body == null ? "" : b.body).trim().slice(0, 2000);
    if (!Number.isInteger(peer) || peer < 1 || peer === me.id || !body) return json({ error: "bad" }, 400);
    if (!(await env.DB.prepare("SELECT id FROM users WHERE id = ?1").bind(peer).first())) return json({ error: "peer" }, 404);
    const ts = Date.now();
    const r = await env.DB.prepare("INSERT INTO messages (lo, hi, sender, body, ts) VALUES (?1, ?2, ?3, ?4, ?5)").bind(Math.min(me.id, peer), Math.max(me.id, peer), me.id, body, ts).run();
    return json({ message: { id: r.meta.last_row_id, sender: me.id, body, ts } });
  }
  return json({ error: "method" }, 405);
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    const p = u.pathname;
    if (!env.STRAVA_CLIENT_ID || !env.STRAVA_CLIENT_SECRET) {
      return new Response("Ajoute STRAVA_CLIENT_ID et STRAVA_CLIENT_SECRET dans les variables du Worker.", { status: 500 });
    }
    if (p === "/" || p === "/index.html") {
      return new Response(PAGE, { headers: { "content-type": "text/html;charset=utf-8", "cache-control": "no-store" } });
    }
    if (p === "/auth/login") {
      const state = crypto.randomUUID();
      const loc = "https://www.strava.com/oauth/authorize?" + new URLSearchParams({
        client_id: env.STRAVA_CLIENT_ID,
        redirect_uri: u.origin + "/auth/callback",
        response_type: "code",
        approval_prompt: "auto",
        scope: SCOPE,
        state,
      });
      return go(loc, [cookie("rl_state", state, 600)]);
    }
    if (p === "/auth/callback") {
      const clear = cookie("rl_state", "", 0);
      if (u.searchParams.get("error")) return go("/?e=denied", [clear]);
      const code = u.searchParams.get("code");
      const state = u.searchParams.get("state");
      if (!code || !state || state !== getCookie(req, "rl_state")) return go("/?e=state", [clear]);
      const t = await token(env, { code, grant_type: "authorization_code" });
      if (!t || !t.refresh_token) return go("/?e=oauth", [clear]);
      const who1 = await ident(env, t.athlete);
      return go("/", [clear, cookie("rl_session", t.refresh_token, SESSION), ...(who1 ? [who1] : [])]);
    }
    if (p === "/api/me") {
      const rt = getCookie(req, "rl_session");
      if (!rt) return json({ error: "noauth" }, 401);
      const t = await token(env, { grant_type: "refresh_token", refresh_token: rt });
      if (!t) return json({ error: "expired" }, 401, [cookie("rl_session", "", 0), cookie("rl_user", "", 0)]);
      const ck = [cookie("rl_session", t.refresh_token || rt, SESSION)];
      const H = { Authorization: "Bearer " + t.access_token };
      const mr = await fetch(API + "/athlete", { headers: H });
      if (!mr.ok) return json({ error: "server" }, 502, ck);
      const m = await mr.json();
      const who2 = await ident(env, m);
      if (who2) ck.push(who2);
      const sr = await fetch(API + "/athletes/" + m.id + "/stats", { headers: H });
      const s = sr.ok ? await sr.json() : null;
      return json({
        me: { id: m.id, firstname: m.firstname, lastname: m.lastname, city: m.city, country: m.country, profile: m.profile, follower_count: m.follower_count, friend_count: m.friend_count },
        stats: s && { all_ride_totals: totals(s.all_ride_totals), ytd_ride_totals: totals(s.ytd_ride_totals), all_run_totals: totals(s.all_run_totals), all_swim_totals: totals(s.all_swim_totals) },
      }, 200, ck);
    }
    if (p === "/api/users" || p === "/api/conversations" || p === "/api/messages") return chat(req, env, u, p);
    if (p === "/auth/logout") return go("/", [cookie("rl_session", "", 0), cookie("rl_user", "", 0)]);
    return new Response("Introuvable", { status: 404 });
  },
};
