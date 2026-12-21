const publicOrigin = 'https://popmotor.no-humans.ru'
const number = new Intl.NumberFormat('ru-RU')
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

function escape(value) {
  return String(value).replace(/[&<>"']/g, char => entities[char])
}

const styles = `
*{box-sizing:border-box}
:root{color:#f1f7ff;background:#071c34;font:16px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums}
body{margin:0;background:radial-gradient(ellipse at 50% 20%,#1a4b7f,#071c34 72%);min-height:100vh}
main{width:min(100%,1080px);margin:auto;padding:clamp(0px,3vw,26px) 0 32px}
.hero{position:relative;overflow:hidden;border-radius:26px 26px 0 0;background:#102b4b}
.hero picture,.hero picture img{display:block;width:100%}
.hero-brand{position:absolute;z-index:1;top:clamp(12px,2.4vw,25px);left:clamp(14px,2.4vw,25px);padding:clamp(10px,1.3vw,15px) clamp(13px,1.7vw,22px);background:#f7fbff;border:1px solid #9bc7efd0;border-radius:12px;box-shadow:0 6px 20px #04152e99}
.hero-brand img{display:block;width:clamp(136px,24vw,216px);height:auto}
.hero picture img{height:clamp(240px,42vw,455px);object-fit:cover;object-position:center 45%}
.hero::after{content:'';position:absolute;inset:30% 0 0;background:linear-gradient(transparent,#0b2340 96%);pointer-events:none}
.leaderboard-page .hero{background:transparent}
.leaderboard-page .hero::after{display:none}
.leaderboard-page .hero picture{
  filter:brightness(.92);
  -webkit-mask-image:linear-gradient(to bottom,#000 40%,#000c 64%,#0006 84%,transparent 100%);
  mask-image:linear-gradient(to bottom,#000 40%,#000c 64%,#0006 84%,transparent 100%)
}
.content{position:relative;width:min(calc(100% - 28px),680px);margin:-48px auto 0;border:1px solid #80bbf16a;border-radius:24px;padding:clamp(18px,4vw,36px);text-align:center;background:linear-gradient(150deg,#1c4268,#0c2948 66%);box-shadow:0 12px 45px #021021a3}
h1{font-size:clamp(24px,5vw,36px);letter-spacing:-.03em;line-height:1.13;margin:0 0 .45em}
p{margin:.65em 0}
.name{color:#c1e7ff;font-size:1.12em;font-weight:650;overflow-wrap:anywhere}
.score{display:block;color:#b4dfff;font-size:clamp(50px,11vw,86px);font-weight:850;line-height:.98}
.unit,.muted,dt{color:#c5daef}
.stats{display:flex;justify-content:center;gap:14px;margin:20px auto}
.stats div{flex:1;max-width:185px;background:#ffffff0b;border-radius:14px;padding:9px}
dt{font-size:.84em}dd{margin:2px 0 0;font-size:1.26em;font-weight:800}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;margin-top:18px}
a{color:#bde5ff}
nav a,nav button{font:inherit;font-weight:750;text-decoration:none;padding:10px 16px;border:1px solid #9acaff55;border-radius:999px}
nav a:first-of-type,nav button{color:#fff;background:#1768b6}
nav button{cursor:pointer;min-height:44px}
nav button:hover{background:#1b74c8}
nav button.secondary{background:#214b76;color:#e1f1ff}
nav button.secondary:hover{background:#2a5b89}
nav button:disabled{opacity:.65}
.copy-status{color:#bddfff;margin:10px 0 0}
.copy-status:empty{margin:0}
.copy-field{width:min(100%,440px);padding:8px;margin-top:8px;border-radius:8px;border:1px solid #9acaff55;background:#0c2947;color:#f1f7ff;font:inherit}
table{width:100%;border-collapse:collapse;text-align:left;margin:16px 0}
th,td{border-bottom:1px solid #ffffff24;padding:9px 5px}
th{font-size:.77em;color:#cddff1}
td:first-child{width:2.5ch;color:#adcffa;font-weight:800}
td:nth-child(2){overflow-wrap:anywhere}
th:nth-child(n+3),td:nth-child(n+3){text-align:right;padding-left:9px;white-space:nowrap}
tbody tr:nth-child(-n+3) a{font-weight:800}
tr.own-rank{background:#1f76d130}
tr.own-rank td:first-child{box-shadow:inset 3px 0 #72bcff;padding-left:9px}
.rank-you{display:inline-block;font-size:.73em;font-weight:800;white-space:nowrap;margin-left:.25em;padding:1px 5px;border-radius:8px;color:#e5f4ff;background:#1a5d9c}
.rank-you[hidden]{display:none}
.rank-you span{color:#ffd47e}
@media(max-width:600px){main{padding-top:0}.hero{border-radius:0}.hero picture img{height:clamp(238px,74vw,375px);object-position:center 53%}.content{margin-top:-41px}.stats{gap:8px}th,td{padding:9px 3px}}
`

function page({ title, description, body, pageClass = '' }) {
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title>
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${publicOrigin}/lobby.webp?v=kinoplan-wood-counter">
<style>${styles}</style></head>
<body class="${pageClass}"><main><div class="hero"><div class="hero-brand"><img src="/kinoplan-logo.svg?v=kinoplan-blue" alt="Киноплан" width="140" height="18"></div><picture><source media="(max-width:600px)" srcset="/lobby-mobile.webp?v=kinoplan-wood-counter"><img src="/lobby.webp?v=kinoplan-wood-counter" alt=""></picture></div>
<section class="content">${body}</section></main></body></html>`
}

export function card(record) {
  if (!record) return page({
    title: 'Результат не найден',
    description: 'Сыграй свою смену в кинобаре.',
    body: '<h1>Результат не найден</h1><nav><a href="/">Играть</a><a href="/leaderboard">Топ игроков</a></nav>'
  })
  const title = 'Новогодняя смена · ' + number.format(record.score) + ' очков'
  const description = 'Заказов выдано — ' + record.count + '. Лучшая серия — ' + record.best + '.'
  const label = record.name ? '<p class="name">' + escape(record.name) + '</p>' : ''
  return page({ title, description, body: `
    <h1>Новогодняя смена</h1>${label}
    <strong class="score">${number.format(record.score)}</strong><span class="unit">очков</span>
    <dl class="stats"><div><dt>Выдано заказов</dt><dd>${record.count}</dd></div><div><dt>Лучшая серия</dt><dd>${record.best}</dd></div></dl>
    <nav><button id="copy-result" type="button" hidden>Поделиться с друзьями</button>
    <button id="download-postcard" type="button" class="secondary" hidden data-score="${record.score}" data-count="${record.count}" data-name="${escape(record.name||'')}">Скачать карточку с результатом</button>
    <a href="/">Побьёшь мой рекорд?</a><a href="/leaderboard">Топ игроков</a></nav>
    <p id="download-status" class="copy-status" role="status"></p>
    <p id="copy-status" class="copy-status" role="status"></p>
    <input id="copy-link" class="copy-field" type="url" aria-label="Ссылка на результат" readonly hidden>
    <script src="/postcard.js"></script>
    <script>
    const downloadButton=document.getElementById('download-postcard')
    const downloadStatus=document.getElementById('download-status')
    const copyButton=document.getElementById('copy-result')
    const artwork=new Image()
    async function enableOwnerActions(){
      try{
        const id=localStorage.getItem('kinobarPlayerId')
        if(!id)return
        const url=new URL(location.pathname+'/postcard',location.origin)
        const response=await fetch(url,{headers:{'X-Player-Id':id}})
        if(!response.ok)return
        copyButton.hidden=false
        const blobUrl=URL.createObjectURL(await response.blob())
        try{
          artwork.src=blobUrl
          await artwork.decode()
          downloadButton.hidden=false
        }finally{
          URL.revokeObjectURL(blobUrl)
        }
      }catch{}
    }
    enableOwnerActions()
    downloadButton.addEventListener('click',()=>{
      downloadStatus.textContent=''
      try{
        const {score,count,name}=downloadButton.dataset
        downloadPostcard({artwork,score:Number(score),count:Number(count),name})
      }catch{
        downloadStatus.textContent='Не удалось скачать карточку. Попробуйте ещё раз.'
      }
    })
    const copyStatus=document.getElementById('copy-status')
    const copyLink=document.getElementById('copy-link')
    copyButton.addEventListener('click',async()=>{
      const url=new URL(location.pathname,location.origin).href
      try{
        await navigator.clipboard.writeText(url)
        copyLink.hidden=true
        copyStatus.textContent='Ссылка скопирована'
      }catch{
        copyLink.value=url
        copyLink.hidden=false
        copyLink.focus()
        copyLink.select()
        copyStatus.textContent='Скопируйте ссылку из поля ниже.'
      }
    })
    </script>` })
}

export function rankedResults(records) {
  const bestByName = new Map()
  const compare = (a, b) => b.score - a.score || b.best - a.best || b.count - a.count ||
    a.savedAt.localeCompare(b.savedAt) || a.id.localeCompare(b.id)
  for (const record of records) {
    if (!record.name || record.score <= 0) continue
    const nameKey = record.name.toLocaleLowerCase('ru-RU')
    const previous = bestByName.get(nameKey)
    if (!previous || compare(record, previous) < 0) bestByName.set(nameKey, record)
  }
  return [...bestByName.values()].sort(compare).slice(0, 20)
}

export function leaderboard(top) {
  const rows = top.map((record, i) => `<tr><td>${i + 1}</td>
    <td><a href="/result/${escape(record.id)}">${escape(record.name)}</a> <span class="rank-you" hidden><span aria-hidden="true">★</span> Вы</span></td>
    <td>${number.format(record.score)}</td><td>${record.count}</td><td>${record.best}</td></tr>`).join('')
  const table = top.length
    ? `<table aria-label="Лучшие результаты"><thead><tr><th scope="col">№</th><th scope="col">Игрок</th><th scope="col">Очки</th><th scope="col">Заказы</th><th scope="col">Серия</th></tr></thead><tbody>${rows}</tbody></table>`
    : '<p class="muted">У таблицы пока нет участников. Сыграй смену и опубликуй результат с именем.</p>'
  const highlight = top.length ? `<script>
    async function highlightOwnRank(){
      try{
        const id=localStorage.getItem('kinobarPlayerId')
        if(!id)return
        const response=await fetch('/leaderboard/me',{headers:{'X-Player-Id':id}})
        if(!response.ok)return
        const {resultId}=await response.json()
        if(!resultId)return
        const link=[...document.querySelectorAll('tbody a')].find(a=>a.pathname==='/result/'+resultId)
        if(!link)return
        const row=link.closest('tr')
        row.classList.add('own-rank')
        row.querySelector('.rank-you').hidden=false
      }catch{}
    }
    highlightOwnRank()
    </script>` : ''
  return page({
    pageClass: 'leaderboard-page',
    title: 'Топ игроков · Новогодняя смена',
    description: 'Лучшие опубликованные результаты игроков.',
    body: '<h1>Топ игроков</h1>' + table + '<nav><a href="/">Начать смену</a></nav>' + highlight
  })
}
