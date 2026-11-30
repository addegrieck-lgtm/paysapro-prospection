// Rendu HTML autonome (un seul fichier) du site démo. Aucune dépendance : le fichier s'ouvre tel quel,
// se dépose sur n'importe quel hébergement, ou s'envoie au prospect.
// Toute valeur venant de la fiche est échappée (esc) avant d'entrer dans le HTML.

import type { DemoSiteInput, IconKey } from './demoSite';

export function esc(s: string | number | null | undefined): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** URL d'image sûre pour un attribut ou un url() CSS : http(s), chemin relatif ou image embarquée. */
export function safeImg(u: string): string {
  const v = u.trim();
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(v)) return v;
  if (/^https?:\/\/[^\s"'()<>]+$/i.test(v) || /^[\w./-]+$/.test(v)) return esc(v);
  return '';
}

const safeColor = (c: string, fallback: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : fallback);
const digits = (p: string | null) => (p ?? '').replace(/[^\d+]/g, '');
const fmtPhone = (p: string | null) => {
  const d = (p ?? '').replace(/\D/g, '');
  return d.length === 10 ? d.replace(/(\d{2})(?=\d)/g, '$1 ') : (p ?? '');
};

const ICONS: Record<IconKey, string> = {
  leaf: 'M12 21V11M12 14c-4 0-6-2-6-6 4 0 6 2 6 6zm0 2c3 0 5-2 5-5-3 0-5 2-5 5zM5 21h14',
  mower: 'M3 17h13l3-6h2M7 17a2 2 0 1 0 0 .1M15 17a2 2 0 1 0 0 .1M5 13h9l1-4H6z',
  shears: 'M6 3l12 12M6 15L18 3M5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm14 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  tree: 'M12 22v-6M12 16c-4 0-7-2.5-7-6a7 7 0 0 1 14 0c0 3.5-3 6-7 6zM9 22h6',
  paving: 'M3 7h18M3 12h18M3 17h18M8 7v5M16 12v5M12 17v4M12 3v4',
  fence: 'M4 21V6l2-3 2 3v15M10 21V6l2-3 2 3v15M16 21V6l2-3 2 3v15M2 10h20M2 16h20',
  water: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  shovel: 'M14 4l6 6M17 7l-8 8M6 14l4 4-3 3-4-4z',
  brick: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v5M15 10v5M9 15v4',
  pipe: 'M3 8h7v8h11M10 8V5M21 13v6M6 8V5',
  flame: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 6-6 9-1-1-2-2-2-4-2 2-1 5-1 7 0 4 3 7 7 7z',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  door: 'M6 21V3h12v18M3 21h18M14 12h.01',
  key: 'M14 10a4 4 0 1 0-4 4l-7 7M7 18l2 2M10 15l2 2',
  roof: 'M2 12l10-8 10 8M5 10v10h14V10M10 20v-6h4v6',
  beam: 'M3 20L12 4l9 16M7 13h10M12 4v16',
  brush: 'M18 3l3 3-9 9-3-3zM9 12l-4 4a3 3 0 0 0 3 5c2 0 4-2 4-4',
  wall: 'M3 4h18v16H3zM3 9h18M3 14h18M8 4v5M14 9v5M8 14v6',
  tile: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  insulation: 'M3 6c3-3 6 3 9 0s6 3 9 0M3 12c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0',
  hammer: 'M14 6l4 4M3 21l9-9M12 4l6 6-3 3-6-6z',
  house: 'M3 11l9-7 9 7M5 9v11h14V9M9 20v-6h6v6',
  truck: 'M2 7h11v9H2zM13 10h4l3 3v3h-7M6 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  snow: 'M12 2v20M4 6l16 12M20 6L4 18M9 3l3 3 3-3M9 21l3-3 3 3',
  plug: 'M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4',
};
const icon = (k: IconKey, extra = '') =>
  `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}><path d="${ICONS[k] ?? ICONS.house}"/></svg>`;
const ICO = {
  phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  mail: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  pin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg>',
  star: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.3 4.6 1.7 7.3L12 17.8 5.6 21.5l1.7-7.3L2 9.6 9 9z"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

const STEPS = [
  ['Premier contact', 'Vous nous expliquez votre besoin par téléphone ou via le formulaire.'],
  ['Visite sur place', 'Nous venons voir votre projet et prenons les mesures.'],
  ['Devis détaillé', 'Un chiffrage clair, poste par poste.'],
  ['Réalisation', 'Intervention à la date convenue, chantier laissé propre.'],
];

interface Ctx {
  d: DemoSiteInput;
  name: string;
  phone: string;
  tel: string;
  email: string;
  where: string;
  acc: string;
  year: number;
}

function ctxOf(d: DemoSiteInput, fallbackAccent: string): Ctx {
  return {
    d,
    name: esc(d.name || 'Votre entreprise'),
    phone: esc(fmtPhone(d.phone)),
    tel: esc(digits(d.phone)),
    email: esc(d.email),
    where: esc([d.postalCode, d.city].filter(Boolean).join(' ')),
    acc: safeColor(d.accent, fallbackAccent),
    year: new Date().getFullYear(),
  };
}

function head(c: Ctx, fonts: string, css: string): string {
  const { d } = c;
  const desc = `${d.name}, ${d.metier}${d.city ? ` à ${d.city}` : ''}. ${d.intro}`;
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.name} – ${esc(d.metier.charAt(0).toUpperCase() + d.metier.slice(1))}${d.city ? ` à ${esc(d.city)}` : ''}</title>
<meta name="description" content="${esc(desc.slice(0, 160))}">
${d.demo ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<style>${css}</style>
</head>
<body>
${d.demo ? `<div class="demo-bar">Aperçu réalisé par ${esc(d.agency)} pour ${c.name} – site non publié</div>` : ''}`;
}

function formScript(c: Ctx): string {
  const msg = c.d.demo
    ? 'Merci ! (Aperçu : le formulaire sera relié à votre boîte e-mail à la mise en ligne.)'
    : 'Merci, votre demande a bien été préparée.';
  return `<script>
document.querySelectorAll('form[data-contact]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var o=f.querySelector('.form-ok');if(o){o.textContent=${JSON.stringify(msg)};o.hidden=false;}});});
var nb=document.querySelector('.nav-toggle');if(nb){nb.addEventListener('click',function(){var n=document.querySelector('.nav');var open=n.classList.toggle('open');nb.setAttribute('aria-expanded',open?'true':'false');});}
</script>`;
}

function contactForm(services: string[]): string {
  return `<form data-contact>
<label>Nom<input name="nom" autocomplete="name" required></label>
<label>Téléphone<input name="tel" type="tel" autocomplete="tel" required></label>
<label>Commune<input name="commune"></label>
<label>Votre besoin<select name="besoin">${services.map((s) => `<option>${esc(s)}</option>`).join('')}<option>Autre</option></select></label>
<label class="full">Votre projet<textarea name="message" rows="4"></textarea></label>
<button type="submit" class="btn btn-acc full">Envoyer ma demande</button>
<p class="form-ok full" role="status" hidden></p>
</form>`;
}

function reviews(c: Ctx, cls: string): string {
  const { d } = c;
  if (d.googleRating === null || !d.googleReviews) return '';
  const link = d.googleUrl && /^https?:\/\//.test(d.googleUrl) ? esc(d.googleUrl) : null;
  return `<section class="${cls}"><div class="wrap rev">
<div class="stars" aria-hidden="true">${ICO.star.repeat(5)}</div>
<p class="rev-note"><strong>${esc(d.googleRating.toFixed(1).replace('.', ','))}/5</strong> sur Google · ${esc(d.googleReviews)} avis</p>
${link ? `<a class="btn btn-line" href="${link}" target="_blank" rel="noopener">Lire les avis ${ICO.arrow}</a>` : ''}
</div></section>`;
}

const navLinks = '<a href="#services">Services</a><a href="#realisations">Réalisations</a><a href="#apropos">À propos</a><a href="#zone">Zone</a><a href="#contact">Contact</a>';

function footer(c: Ctx, cls: string): string {
  const { d } = c;
  return `<footer class="${cls}"><div class="wrap foot">
<div><div class="foot-name">${c.name}</div><p>${esc(d.metier.charAt(0).toUpperCase() + d.metier.slice(1))}${d.city ? ` à ${esc(d.city)}` : ''}.</p></div>
<nav aria-label="Pied de page">${navLinks}<a href="#mentions">Mentions légales</a></nav>
</div><div class="wrap foot-bottom"><span>© ${c.year} ${c.name}</span><span>Site réalisé par ${esc(d.agency)}${d.photos.stock ? ' · Photos d’illustration' : ''}</span></div></footer>`;
}

// ───────────────────────── Modèle « jardin » ─────────────────────────

function jardin(c: Ctx): string {
  const { d, acc } = c;
  const css = `
:root{--g:#1d3a2a;--g2:#2c5a3f;--cream:#f6f1e6;--ink:#17261d;--mut:#55665b;--acc:${acc}}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:90px}
body{margin:0;font:17px/1.65 Inter,system-ui,sans-serif;color:var(--ink);background:#fff;overflow-x:hidden}
img{max-width:100%;display:block}a{color:inherit;text-decoration:none}
h1,h2,h3{font-family:'DM Serif Display',Georgia,serif;font-weight:400;line-height:1.08;margin:0;letter-spacing:-.01em}
h2{font-size:clamp(32px,4vw,50px)}h3{font-size:24px}
.script{font-family:Caveat,cursive;font-size:30px;color:var(--acc);line-height:1;display:block;margin-bottom:10px}
.wrap{max-width:1220px;margin:0 auto;padding:0 max(5vw,18px)}
section{padding:clamp(64px,8vw,112px) 0}
.demo-bar{background:#111;color:#fff;font-size:13px;text-align:center;padding:7px 12px}
.top{background:var(--g);color:#d6e4da;font-size:14px}.top .wrap{display:flex;flex-wrap:wrap;gap:6px 26px;justify-content:space-between;padding-top:9px;padding-bottom:9px}
.top a{color:#fff;font-weight:600}
header{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.97);box-shadow:0 1px 0 #e7ece8}
header .wrap{display:flex;align-items:center;gap:20px;min-height:80px}
.logo{display:flex;align-items:center;gap:12px;font-family:'DM Serif Display',serif;font-size:24px;margin-right:auto}
.logo i{width:44px;height:44px;border-radius:50% 50% 50% 8px;background:var(--g);display:grid;place-items:center;color:var(--acc)}
.nav{display:flex;gap:30px;font-weight:500;font-size:15px}.nav a:hover{color:var(--g2)}
.nav-toggle{display:none;background:none;border:1px solid #d5ddd8;border-radius:10px;width:46px;height:46px;font-size:20px}
.btn{display:inline-flex;align-items:center;gap:10px;font-weight:600;border-radius:999px;padding:15px 28px;border:0;cursor:pointer;font-size:16px;transition:transform .2s,background .2s}
.btn:hover{transform:translateY(-2px)}.btn-acc{background:var(--acc);color:#1b1b12}.btn-g{background:var(--g);color:#fff}
.btn-line{border:1.5px solid currentColor;padding:14px 26px}
.hero{position:relative;color:#fff;padding:0;min-height:min(86vh,780px);display:flex;align-items:center;background:var(--g) center/cover no-repeat}
.hero::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,32,22,.88) 0%,rgba(14,32,22,.6) 50%,rgba(14,32,22,.15) 100%)}
.hero .wrap{position:relative;width:100%;padding-top:90px;padding-bottom:150px}
.hero h1{font-size:clamp(42px,6vw,78px);max-width:760px}
.hero p{font-size:19px;max-width:560px;color:#e2ece5;margin:22px 0 34px}
.hero .ctas{display:flex;flex-wrap:wrap;gap:14px}
.hero .trust{display:flex;flex-wrap:wrap;gap:12px 30px;margin-top:40px;font-size:15px;color:#d6e4da}.trust span{display:flex;gap:8px;align-items:center}.trust svg{color:var(--acc)}
.wave{position:absolute;left:0;right:0;bottom:-1px;height:90px;width:100%}
.about .wrap{display:grid;grid-template-columns:1fr 1fr;gap:clamp(36px,6vw,90px);align-items:center}
.about .pic{position:relative}.about .pic img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:200px 200px 24px 24px}
.badge{position:absolute;right:-14px;bottom:40px;background:var(--acc);color:#1b1b12;border-radius:20px;padding:18px 22px;font-weight:600;box-shadow:0 20px 40px rgba(0,0,0,.15);max-width:220px}
.badge b{display:block;font-family:'DM Serif Display',serif;font-size:26px;font-weight:400}
.about p{color:var(--mut)}.checks{list-style:none;padding:0;margin:26px 0 34px;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.checks li{display:flex;gap:10px;align-items:flex-start;font-weight:500}.checks svg{color:var(--g2);flex:none;margin-top:3px}
.services{background:var(--cream)}.head{text-align:center;max-width:680px;margin:0 auto 52px}.head p{color:var(--mut)}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.card{background:#fff;border-radius:24px;padding:34px;transition:transform .3s,box-shadow .3s}
.card:hover{transform:translateY(-6px);box-shadow:0 24px 50px rgba(29,58,42,.12)}
.card .ic{width:64px;height:64px;border-radius:50%;background:#e8f0ea;color:var(--g);display:grid;place-items:center;margin-bottom:22px}
.card h3{margin-bottom:10px}.card p{margin:0;color:var(--mut);font-size:16px}
.gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:230px;gap:16px}
.gallery figure{margin:0;position:relative;border-radius:20px;overflow:hidden}
.gallery figure:nth-child(1){grid-column:span 2;grid-row:span 2}
.gallery img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.gallery figure:hover img{transform:scale(1.06)}
.gallery figcaption{position:absolute;left:14px;bottom:14px;background:rgba(255,255,255,.95);border-radius:999px;padding:7px 16px;font-size:14px;font-weight:600}
.steps{background:var(--g);color:#fff}.steps .head p{color:#c8d9cd}
.steps ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px;counter-reset:s}
.steps li{counter-increment:s;border-top:2px dashed rgba(255,255,255,.25);padding-top:26px}
.steps li::before{content:counter(s);display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--acc);color:#1b1b12;font-family:'DM Serif Display',serif;font-size:24px;margin:-53px 0 18px}
.steps h3{font-size:22px;margin-bottom:8px}.steps p{margin:0;color:#c8d9cd;font-size:16px}
.rev-sec{background:var(--cream);padding:56px 0}.rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px 28px;text-align:center}
.stars{color:var(--acc);display:flex;gap:2px}.rev-note{margin:0;font-size:20px}
.zone .wrap{display:grid;grid-template-columns:1.1fr .9fr;gap:50px;align-items:center}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}.chips span{background:#e8f0ea;color:var(--g);border-radius:999px;padding:9px 18px;font-weight:500;font-size:15px}
.zone .map{background:var(--cream);border-radius:28px;aspect-ratio:1;display:grid;place-items:center;position:relative;overflow:hidden}
.cta{position:relative;color:#fff;text-align:center;background:var(--g) center/cover no-repeat}
.cta::before{content:"";position:absolute;inset:0;background:rgba(14,32,22,.78)}.cta .wrap{position:relative}
.cta h2{max-width:700px;margin:0 auto 14px}.cta p{color:#d6e4da;margin:0 0 30px}
.cta .big{font-family:'DM Serif Display',serif;font-size:clamp(34px,5vw,56px);color:var(--acc);display:inline-block;margin-bottom:24px}
.contact .wrap{display:grid;grid-template-columns:.85fr 1.15fr;gap:50px}
.coords{display:grid;gap:20px;margin-top:30px}.coords div{display:flex;gap:14px;align-items:center}
.coords i{width:50px;height:50px;border-radius:14px;background:var(--g);color:#fff;display:grid;place-items:center;flex:none}
.coords small{display:block;color:var(--mut);font-size:14px}.coords b{font-weight:600}
form{background:var(--cream);border-radius:28px;padding:clamp(24px,3vw,42px);display:grid;grid-template-columns:1fr 1fr;gap:18px}
label{display:grid;gap:6px;font-weight:600;font-size:14px}.full{grid-column:1/-1}
input,select,textarea{font:16px Inter,sans-serif;padding:14px 16px;border:1px solid #d5ddd8;border-radius:12px;background:#fff;width:100%}
input:focus,select:focus,textarea:focus,a:focus-visible,button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.form-ok{margin:0;background:#e8f0ea;color:var(--g);padding:12px 16px;border-radius:12px;font-weight:600}
footer{background:#13261b;color:#b8cbbe;font-size:15px;padding:56px 0 28px}
.foot{display:flex;flex-wrap:wrap;gap:30px;justify-content:space-between}.foot nav{display:flex;flex-wrap:wrap;gap:10px 26px}.foot a{color:#e1ebe4}
.foot-name{font-family:'DM Serif Display',serif;font-size:26px;color:#fff}.foot p{margin:6px 0 0}
.foot-bottom{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;border-top:1px solid rgba(255,255,255,.12);margin-top:34px;padding-top:22px;font-size:14px}
@media(max-width:960px){.grid3{grid-template-columns:1fr 1fr}.steps ol{grid-template-columns:1fr 1fr;row-gap:50px}.gallery{grid-template-columns:1fr 1fr}}
@media(max-width:820px){.nav{display:none;position:absolute;top:80px;left:0;right:0;background:#fff;flex-direction:column;gap:0;padding:8px max(5vw,18px) 18px;box-shadow:0 12px 24px rgba(0,0,0,.08)}.nav.open{display:flex}.nav a{padding:12px 0}.nav-toggle{display:block}header .btn{display:none}
.about .wrap,.zone .wrap,.contact .wrap{grid-template-columns:1fr}.badge{right:10px}}
@media(max-width:600px){.grid3,.checks,form{grid-template-columns:1fr}.steps ol{grid-template-columns:1fr}.gallery{grid-auto-rows:180px}.gallery figure:nth-child(1){grid-column:span 2;grid-row:span 1}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}`;
  const g = d.photos.gallery.map(safeImg).filter(Boolean);
  const hero = safeImg(d.photos.hero);
  const about = safeImg(d.photos.about);
  return `${head(c, 'family=DM+Serif+Display&family=Caveat:wght@600&family=Inter:wght@400;500;600', css)}
<div class="top"><div class="wrap"><span>${d.towns.length ? `Intervention à ${esc(d.towns.slice(0, 3).join(', '))} et alentours` : `${esc(d.metier)} ${c.where ? `– ${c.where}` : ''}`}</span><span>${c.phone ? `<a href="tel:${c.tel}">${c.phone}</a>` : ''}${c.email ? ` &nbsp;·&nbsp; <a href="mailto:${c.email}">${c.email}</a>` : ''}</span></div></div>
<header><div class="wrap">
<a href="#" class="logo"><i>${icon('leaf', ' width="24" height="24"')}</i>${c.name}</a>
<nav class="nav" aria-label="Navigation principale">${navLinks}</nav>
<a href="#contact" class="btn btn-g">Devis gratuit</a>
<button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
</div></header>
<section class="hero" style="${hero ? `background-image:url('${hero}')` : ''}"><div class="wrap">
<span class="script">${esc(d.metier.charAt(0).toUpperCase() + d.metier.slice(1))}${d.city ? ` à ${esc(d.city)}` : ''}</span>
<h1>${esc(d.headline)}</h1>
<p>${esc(d.intro)}</p>
<div class="ctas"><a href="#contact" class="btn btn-acc">Demander un devis ${ICO.arrow}</a><a href="#realisations" class="btn btn-line">Nos réalisations</a></div>
<div class="trust"><span>${ICO.check}Devis gratuit</span><span>${ICO.check}Visite sur place</span><span>${ICO.check}Particuliers et professionnels</span></div>
</div><svg class="wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 C240 100 480 0 720 40 C960 80 1200 20 1440 50 V90 H0Z" fill="#fff"/></svg></section>
<section class="about" id="apropos"><div class="wrap">
<div class="pic">${about ? `<img src="${about}" alt="${esc(d.metier)} au travail" loading="lazy">` : ''}<div class="badge"><b>${esc(d.city ?? 'Près de chez vous')}</b>votre ${esc(d.metier)} de proximité</div></div>
<div><span class="script">Qui sommes-nous</span><h2>${c.name}, des extérieurs qui vous ressemblent</h2>
<p>${esc(d.intro)} Chaque projet commence par une écoute attentive de vos envies, de votre terrain et de votre budget.</p>
<ul class="checks"><li>${ICO.check}Devis clair et détaillé</li><li>${ICO.check}Conseils adaptés à votre terrain</li><li>${ICO.check}Chantier laissé propre</li><li>${ICO.check}Un interlocuteur unique</li></ul>
<a href="#contact" class="btn btn-g">Parlons de votre projet</a></div>
</div></section>
<section class="services" id="services"><div class="wrap">
<div class="head"><span class="script">Nos services</span><h2>Tout votre extérieur, un seul interlocuteur</h2></div>
<div class="grid3">${d.services.map((s) => `<article class="card"><div class="ic">${icon(s.icon)}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('')}</div>
</div></section>
${g.length ? `<section id="realisations"><div class="wrap">
<div class="head"><span class="script">Réalisations</span><h2>Quelques chantiers récents</h2></div>
<div class="gallery">${g.slice(0, 5).map((src, i) => `<figure><img src="${src}" alt="${esc(d.services[i % d.services.length]?.title ?? 'Réalisation')}" loading="lazy"><figcaption>${esc(d.services[i % d.services.length]?.title ?? '')}</figcaption></figure>`).join('')}</div>
</div></section>` : ''}
<section class="steps"><div class="wrap">
<div class="head"><span class="script">Notre méthode</span><h2>Un projet simple, du premier appel à la livraison</h2></div>
<ol>${STEPS.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol>
</div></section>
${reviews(c, 'rev-sec')}
<section class="zone" id="zone"><div class="wrap">
<div><span class="script">Zone d'intervention</span><h2>Votre ${esc(d.metier)} ${d.city ? `autour de ${esc(d.city)}` : 'de proximité'}</h2>
<p style="color:var(--mut)">Nous intervenons chez les particuliers et les professionnels dans les communes suivantes et leurs alentours.</p>
<div class="chips">${(d.towns.length ? d.towns : [d.city ?? 'Votre commune']).map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>
<div class="map" aria-hidden="true"><svg viewBox="0 0 300 300" width="100%" height="100%"><path d="M0 70 Q80 40 150 80 T300 60M0 230 Q100 190 170 240 T300 220M70 0 Q100 150 50 300M240 0 Q200 150 260 300" stroke="#d9d0bd" stroke-width="2" fill="none"/><circle cx="150" cy="150" r="96" fill="rgba(44,90,63,.1)" stroke="#2c5a3f" stroke-dasharray="6 6"/><circle cx="150" cy="150" r="10" fill="${acc}"/><circle cx="150" cy="150" r="22" fill="none" stroke="${acc}" stroke-width="2"/></svg></div>
</div></section>
<section class="cta" style="${g[1] ? `background-image:url('${g[1]}')` : ''}"><div class="wrap">
<span class="script">Un projet ?</span><h2>Parlons de votre jardin dès aujourd'hui</h2><p>Appelez-nous ou laissez-nous un message, nous vous répondons rapidement.</p>
${c.phone ? `<a class="big" href="tel:${c.tel}">${c.phone}</a><br>` : ''}<a href="#contact" class="btn btn-acc">Demander un devis gratuit</a>
</div></section>
<section class="contact" id="contact"><div class="wrap">
<div><span class="script">Contact</span><h2>Demandez votre devis</h2><p style="color:var(--mut)">Décrivez votre projet en quelques mots, nous revenons vers vous pour fixer une visite.</p>
<div class="coords">${c.phone ? `<div><i>${ICO.phone}</i><span><small>Téléphone</small><b>${c.phone}</b></span></div>` : ''}${c.email ? `<div><i>${ICO.mail}</i><span><small>E-mail</small><b>${c.email}</b></span></div>` : ''}${c.where ? `<div><i>${ICO.pin}</i><span><small>Adresse</small><b>${esc(d.address ?? '')} ${c.where}</b></span></div>` : ''}</div></div>
${contactForm(d.services.map((s) => s.title))}
</div></section>
${footer(c, '')}
${formScript(c)}
</body></html>`;
}

// ───────────────────────── Modèle « chantier » ─────────────────────────

function chantier(c: Ctx): string {
  const { d, acc } = c;
  const css = `
:root{--ink:#141619;--steel:#1f2328;--lite:#f2f3f4;--mut:#5b6168;--acc:${acc}}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:96px}
body{margin:0;font:17px/1.65 Barlow,system-ui,sans-serif;color:var(--ink);background:#fff;overflow-x:hidden}
img{max-width:100%;display:block}a{color:inherit;text-decoration:none}
h1,h2,h3{font-family:'Barlow Condensed',Impact,sans-serif;font-weight:700;text-transform:uppercase;line-height:1;margin:0;letter-spacing:.005em}
h2{font-size:clamp(36px,4.6vw,58px)}h3{font-size:26px}
.kick{display:inline-flex;align-items:center;gap:12px;font-weight:700;font-size:15px;color:var(--mut);margin-bottom:14px}
.kick::before{content:"";width:34px;height:4px;background:var(--acc)}
.wrap{max-width:1240px;margin:0 auto;padding:0 max(5vw,18px)}
section{padding:clamp(64px,8vw,112px) 0}
.demo-bar{background:var(--acc);color:#111;font-size:13px;font-weight:600;text-align:center;padding:7px 12px}
.top{background:var(--ink);color:#b9bfc6;font-size:14px}.top .wrap{display:flex;flex-wrap:wrap;gap:6px 26px;justify-content:space-between;padding-top:9px;padding-bottom:9px}.top b{color:#fff}
header{position:sticky;top:0;z-index:20;background:#fff;box-shadow:0 2px 20px rgba(0,0,0,.06)}
header .wrap{display:flex;align-items:center;gap:24px;min-height:86px}
.logo{display:flex;align-items:center;gap:12px;margin-right:auto;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:26px;text-transform:uppercase;line-height:1}
.logo i{width:46px;height:46px;background:var(--acc);color:var(--ink);display:grid;place-items:center;clip-path:polygon(0 0,100% 0,100% 75%,75% 100%,0 100%)}
.nav{display:flex;gap:26px;font-weight:600;font-size:15px;text-transform:uppercase;letter-spacing:.03em}.nav a,.call b,.btn{white-space:nowrap}.nav a:hover{color:#8a6a00}
.call{display:flex;align-items:center;gap:12px}.call i{width:46px;height:46px;border-radius:50%;background:var(--lite);display:grid;place-items:center}
.call small{display:block;color:var(--mut);font-size:13px;line-height:1.2}.call b{font-family:'Barlow Condensed',sans-serif;font-size:22px;line-height:1.1}
.nav-toggle{display:none;background:none;border:1px solid #d4d7db;width:46px;height:46px;font-size:20px}
.btn{display:inline-flex;align-items:center;gap:10px;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:18px;text-transform:uppercase;letter-spacing:.04em;padding:16px 30px;border:0;cursor:pointer;transition:background .2s,color .2s,transform .2s}
.btn:hover{transform:translateY(-2px)}.btn-acc{background:var(--acc);color:var(--ink)}.btn-dark{background:var(--ink);color:#fff}.btn-line{border:2px solid currentColor;padding:14px 28px}
.hero{position:relative;color:#fff;padding:0;background:var(--steel) center/cover no-repeat}
.hero::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(14,16,19,.94) 0%,rgba(14,16,19,.72) 55%,rgba(14,16,19,.35) 100%)}
.hero .wrap{position:relative;padding-top:clamp(80px,10vw,140px);padding-bottom:clamp(140px,14vw,190px)}
.hero .kick{color:#fff}.hero h1{font-size:clamp(48px,7vw,96px);max-width:820px}
.hero h1 em{font-style:normal;color:var(--acc)}
.hero p{font-size:19px;color:#d3d7dc;max-width:560px;margin:24px 0 36px}.ctas{display:flex;flex-wrap:wrap;gap:14px}
.strip{position:relative;z-index:2;margin-top:-90px}.strip .wrap{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.strip div{background:#fff;padding:28px;display:flex;gap:16px;align-items:flex-start;box-shadow:0 20px 50px rgba(0,0,0,.08);border-bottom:4px solid transparent;transition:border-color .2s}
.strip div:first-child{background:var(--acc)}.strip div:hover{border-color:var(--acc)}.strip div:first-child:hover{border-color:var(--ink)}
.strip b{display:block;font-family:'Barlow Condensed',sans-serif;font-size:21px;text-transform:uppercase;line-height:1.1;margin-bottom:4px}.strip span{font-size:15px;color:var(--mut)}.strip div:first-child span{color:#3a3000}
.about .wrap{display:grid;grid-template-columns:1fr 1fr;gap:clamp(40px,6vw,90px);align-items:center}
.about .pic{position:relative;padding:0 26px 26px 0}.about .pic::before{content:"";position:absolute;right:0;bottom:0;width:70%;height:70%;background:var(--acc)}
.about .pic img{position:relative;width:100%;aspect-ratio:5/4;object-fit:cover}
.about .tag{position:absolute;left:-14px;top:30px;background:var(--ink);color:#fff;padding:18px 22px;font-family:'Barlow Condensed',sans-serif;text-transform:uppercase;font-size:20px;line-height:1.1}.about .tag em{font-style:normal;color:var(--acc);display:block;font-size:30px}
.about p{color:var(--mut)}.checks{list-style:none;padding:0;margin:24px 0 34px;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.checks li{display:flex;gap:10px;font-weight:600}.checks svg{flex:none;background:var(--acc);color:var(--ink);padding:3px;width:24px;height:24px;margin-top:2px}
.services{background:var(--ink);color:#fff;clip-path:polygon(0 4vw,100% 0,100% calc(100% - 4vw),0 100%);padding:clamp(100px,12vw,160px) 0}
.head{display:flex;flex-wrap:wrap;gap:16px 40px;justify-content:space-between;align-items:flex-end;margin-bottom:50px}.head p{max-width:440px;margin:0;color:var(--mut)}
.services .head p{color:#a9b0b8}.services .kick{color:#a9b0b8}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;background:rgba(255,255,255,.08)}
.card{background:var(--ink);padding:40px 34px;position:relative;transition:background .3s,color .3s}
.card .n{position:absolute;right:28px;top:24px;font-family:'Barlow Condensed',sans-serif;font-size:56px;font-weight:700;color:rgba(255,255,255,.07);transition:color .3s}
.card .ic{color:var(--acc);margin-bottom:22px;transition:color .3s}.card h3{margin-bottom:12px}.card p{margin:0;color:#a9b0b8;font-size:16px;transition:color .3s}
.card:hover{background:var(--acc);color:var(--ink)}.card:hover .ic,.card:hover p{color:var(--ink)}.card:hover .n{color:rgba(0,0,0,.12)}
.projects{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.projects figure{margin:0;position:relative;overflow:hidden;aspect-ratio:4/3;background:var(--lite)}
.projects img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.projects figure:hover img{transform:scale(1.07)}
.projects figcaption{position:absolute;left:0;bottom:0;background:var(--acc);color:var(--ink);padding:12px 20px;font-family:'Barlow Condensed',sans-serif;font-weight:700;text-transform:uppercase;font-size:19px}
.process{background:var(--lite)}.process ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;counter-reset:s}
.process li{counter-increment:s;background:#fff;padding:34px 28px;border-top:4px solid var(--acc)}
.process li::before{content:"0" counter(s);font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:44px;color:var(--acc);display:block;line-height:1;margin-bottom:14px}
.process h3{font-size:24px;margin-bottom:8px}.process p{margin:0;color:var(--mut);font-size:16px}
.rev-sec{background:var(--ink);color:#fff;padding:54px 0}.rev{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px 30px}.stars{color:var(--acc);display:flex;gap:2px}.rev-note{margin:0;font-size:21px}
.zone .wrap{display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}.chips span{border:2px solid var(--ink);padding:8px 16px;font-weight:600;font-size:15px}
.zone .map{background:var(--ink);aspect-ratio:4/3;display:grid;place-items:center}
.cta{background:var(--acc);clip-path:polygon(0 0,100% 3vw,100% 100%,0 100%);padding:clamp(80px,9vw,120px) 0}
.cta .wrap{display:flex;flex-wrap:wrap;gap:28px;justify-content:space-between;align-items:center}.cta h2{max-width:640px}
.cta .tel{font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:clamp(36px,4.6vw,56px);display:flex;align-items:center;gap:14px}
.contact .wrap{display:grid;grid-template-columns:.85fr 1.15fr;gap:50px}
.coords{display:grid;gap:22px;margin-top:30px}.coords div{display:flex;gap:16px;align-items:center}.coords i{width:52px;height:52px;background:var(--acc);display:grid;place-items:center;flex:none}
.coords small{display:block;color:var(--mut);font-size:14px}.coords b{font-size:18px}
form{background:var(--lite);padding:clamp(24px,3vw,44px);display:grid;grid-template-columns:1fr 1fr;gap:18px;border-top:5px solid var(--acc)}
label{display:grid;gap:6px;font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:.03em}.full{grid-column:1/-1}
input,select,textarea{font:16px Barlow,sans-serif;padding:14px 16px;border:1px solid #cfd3d8;background:#fff;width:100%;text-transform:none;letter-spacing:0}
input:focus,select:focus,textarea:focus,a:focus-visible,button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.form-ok{margin:0;background:#fff;border-left:4px solid var(--acc);padding:12px 16px;font-weight:600;text-transform:none}
footer{background:var(--ink);color:#a9b0b8;font-size:15px;padding:60px 0 28px}
.foot{display:flex;flex-wrap:wrap;gap:30px;justify-content:space-between}.foot nav{display:flex;flex-wrap:wrap;gap:10px 26px}.foot a{color:#e3e6e9}.foot a:hover{color:var(--acc)}
.foot-name{font-family:'Barlow Condensed',sans-serif;font-weight:700;text-transform:uppercase;font-size:28px;color:#fff}.foot p{margin:6px 0 0}
.foot-bottom{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;border-top:1px solid rgba(255,255,255,.1);margin-top:34px;padding-top:22px;font-size:14px}
@media(max-width:1240px){.call{display:none}}
@media(max-width:960px){.grid3,.projects{grid-template-columns:1fr 1fr}.strip .wrap,.process ol{grid-template-columns:1fr 1fr}}
@media(max-width:820px){.nav{display:none;position:absolute;top:86px;left:0;right:0;background:#fff;flex-direction:column;gap:0;padding:8px max(5vw,18px) 18px;box-shadow:0 12px 24px rgba(0,0,0,.08)}.nav.open{display:flex}.nav a{padding:12px 0}.nav-toggle{display:block}header .btn{display:none}
.about .wrap,.zone .wrap,.contact .wrap{grid-template-columns:1fr}}
@media(max-width:600px){.grid3,.projects,.strip .wrap,.process ol,.checks,form{grid-template-columns:1fr}.strip{margin-top:-60px}.about .tag{left:0}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}`;
  const g = d.photos.gallery.map(safeImg).filter(Boolean);
  const hero = safeImg(d.photos.hero);
  const about = safeImg(d.photos.about);
  const words = d.headline.split(' ');
  const h1 = words.length > 2 ? `${esc(words.slice(0, -1).join(' '))} <em>${esc(words[words.length - 1])}</em>` : esc(d.headline);
  const M = esc(d.metier.charAt(0).toUpperCase() + d.metier.slice(1));
  return `${head(c, 'family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600;700', css)}
<div class="top"><div class="wrap"><span>${d.towns.length ? `Intervention : ${esc(d.towns.slice(0, 4).join(' · '))}` : c.where}</span><span>Du lundi au vendredi${c.email ? ` &nbsp;·&nbsp; <b>${c.email}</b>` : ''}</span></div></div>
<header><div class="wrap">
<a href="#" class="logo"><i>${icon(d.services[0]?.icon ?? 'house', ' width="24" height="24"')}</i>${c.name}</a>
<nav class="nav" aria-label="Navigation principale">${navLinks}</nav>
${c.phone ? `<a class="call" href="tel:${c.tel}"><i>${ICO.phone}</i><span><small>Appelez-nous</small><b>${c.phone}</b></span></a>` : ''}
<a href="#contact" class="btn btn-acc">Devis gratuit</a>
<button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
</div></header>
<section class="hero" style="${hero ? `background-image:url('${hero}')` : ''}"><div class="wrap">
<span class="kick">${M}${d.city ? ` · ${esc(d.city)}` : ''}</span>
<h1>${h1}</h1>
<p>${esc(d.intro)}</p>
<div class="ctas"><a href="#contact" class="btn btn-acc">Demander un devis ${ICO.arrow}</a>${c.phone ? `<a href="tel:${c.tel}" class="btn btn-line">${ICO.phone} ${c.phone}</a>` : ''}</div>
</div></section>
<div class="strip"><div class="wrap">
<div>${icon('clock')}<p style="margin:0"><b>Réponse rapide</b><span>Rappel sous 48 h</span></p></div>
<div>${icon('ruler')}<p style="margin:0"><b>Devis gratuit</b><span>Clair et détaillé</span></p></div>
<div>${icon('shield')}<p style="margin:0"><b>Travail soigné</b><span>Dans les règles de l’art</span></p></div>
<div>${icon('house')}<p style="margin:0"><b>Artisan local</b><span>${esc(d.city ?? 'Près de chez vous')}</span></p></div>
</div></div>
<section class="about" id="apropos"><div class="wrap">
<div class="pic">${about ? `<img src="${about}" alt="${esc(d.metier)} sur un chantier" loading="lazy">` : ''}<div class="tag">Votre<em>${esc(d.metier)}</em>de proximité</div></div>
<div><span class="kick">À propos</span><h2>${c.name}</h2>
<p style="font-size:19px;color:var(--ink);font-weight:500;margin:18px 0 10px">${esc(d.headline)}.</p>
<p>${esc(d.intro)} Nous vous accompagnons de la visite jusqu’à la fin du chantier, avec un seul interlocuteur.</p>
<ul class="checks"><li>${ICO.check}Devis gratuit et détaillé</li><li>${ICO.check}Respect des délais annoncés</li><li>${ICO.check}Chantier propre</li><li>${ICO.check}Conseils personnalisés</li></ul>
<a href="#contact" class="btn btn-dark">Parlons de votre projet</a></div>
</div></section>
<section class="services" id="services"><div class="wrap">
<div class="head"><div><span class="kick">Nos prestations</span><h2>Ce que nous faisons</h2></div><p>Des interventions pour les particuliers comme pour les professionnels, du dépannage aux chantiers complets.</p></div>
<div class="grid3">${d.services.map((s, i) => `<article class="card"><span class="n">${String(i + 1).padStart(2, '0')}</span><div class="ic">${icon(s.icon, ' width="40" height="40"')}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join('')}</div>
</div></section>
${g.length ? `<section id="realisations"><div class="wrap">
<div class="head"><div><span class="kick">Réalisations</span><h2>Nos derniers chantiers</h2></div><p>Un aperçu de notre travail${d.city ? ` à ${esc(d.city)} et dans les environs` : ''}.</p></div>
<div class="projects">${g.slice(0, 6).map((src, i) => `<figure><img src="${src}" alt="${esc(d.services[i % d.services.length]?.title ?? 'Chantier')}" loading="lazy"><figcaption>${esc(d.services[i % d.services.length]?.title ?? '')}</figcaption></figure>`).join('')}</div>
</div></section>` : ''}
<section class="process"><div class="wrap">
<div class="head"><div><span class="kick">Méthode</span><h2>Comment ça se passe</h2></div></div>
<ol>${STEPS.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol>
</div></section>
${reviews(c, 'rev-sec')}
<section class="zone" id="zone"><div class="wrap">
<div><span class="kick">Zone d'intervention</span><h2>Nous intervenons ${d.city ? `autour de ${esc(d.city)}` : 'près de chez vous'}</h2>
<div class="chips">${(d.towns.length ? d.towns : [d.city ?? 'Votre commune']).map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>
<div class="map" aria-hidden="true"><svg viewBox="0 0 400 300" width="100%" height="100%"><path d="M0 60 Q80 40 160 70 T400 50M0 230 Q120 190 220 240 T400 210M60 0 Q90 150 50 300M320 0 Q280 150 350 300" stroke="#2c3138" stroke-width="2" fill="none"/><circle cx="200" cy="150" r="100" fill="none" stroke="${acc}" stroke-width="2" stroke-dasharray="8 8"/><circle cx="200" cy="150" r="12" fill="${acc}"/></svg></div>
</div></section>
<section class="cta"><div class="wrap"><h2>Un projet, une urgence ? Contactez-nous</h2>${c.phone ? `<a class="tel" href="tel:${c.tel}">${ICO.phone}${c.phone}</a>` : `<a href="#contact" class="btn btn-dark">Demander un devis</a>`}</div></section>
<section class="contact" id="contact"><div class="wrap">
<div><span class="kick">Contact</span><h2>Demandez votre devis</h2><p style="color:var(--mut)">Décrivez votre besoin, nous vous rappelons pour convenir d’une visite.</p>
<div class="coords">${c.phone ? `<div><i>${ICO.phone}</i><span><small>Téléphone</small><b>${c.phone}</b></span></div>` : ''}${c.email ? `<div><i>${ICO.mail}</i><span><small>E-mail</small><b>${c.email}</b></span></div>` : ''}${c.where ? `<div><i>${ICO.pin}</i><span><small>Adresse</small><b>${esc(d.address ?? '')} ${c.where}</b></span></div>` : ''}</div></div>
${contactForm(d.services.map((s) => s.title))}
</div></section>
${footer(c, '')}
${formScript(c)}
</body></html>`;
}

/** Le site complet, en un seul fichier HTML. */
export function renderDemoSite(d: DemoSiteInput): string {
  return d.family === 'jardin' ? jardin(ctxOf(d, '#e0a43a')) : chantier(ctxOf(d, '#f5b800'));
}
