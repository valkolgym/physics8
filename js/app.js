(function(){
const KEY='fizyka8', root=document.body.dataset.root||'', T=window.TOPICS, page=window.TOPIC;
const $=(s,e=document)=>e.querySelector(s);
let mem={};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return mem}};
const save=(id,patch)=>{const d=load();d[id]=Object.assign({},d[id],patch);mem=d;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=t=>t.lab?"":`Тема ${T.filter(x=>!x.lab).indexOf(t)+1}. `;
const group=(sec,render)=>T.filter(t=>t.section===sec.id).map(render).join('');
const links=window.SECTIONS.map(s=>`<p><b>${s.title}</b></p>`+(group(s,t=>`<a href="${root+t.file}">${num(t)}${t.title}</a>`)||'<small>Теми ще не додані.</small>')).join('');
$('header').innerHTML=`<a href="${root}index.html">⚛️ Фізика. 8 клас НУШ</a><details class="menu"><summary>Усі теми</summary><div>${links}</div></details>`;

const list=$('#list');
if(list){
 const d=load(), done=T.filter(t=>d[t.id]?.done).length;
 $('#progress').innerHTML=`<p>Опрацьовано тем: <b>${done} із ${T.length}</b></p><progress max="${T.length||1}" value="${done}"></progress>`;
 const card=t=>{const s=d[t.id]||{};return `<article class="card ${s.done?'done':''}"><h3>${num(t)}${t.title}</h3><p>${t.about}</p><p>${s.done?'✅ Опрацьовано':s.visited?'👀 Відвідано':'Ще не відкривали'}${s.last!=null?`<br>Останній тест: ${s.last}% (${s.date})<br>Найкращий: ${s.best}%`:''}</p><a class="btn" href="${t.file}">Відкрити</a></article>`};
 list.className='';
 list.innerHTML=window.SECTIONS.map(sec=>{const all=T.filter(t=>t.section===sec.id),ok=all.filter(t=>d[t.id]?.done).length;
  return `<section><h2>${sec.title}</h2>`+(all.length?`<p>Опрацьовано: ${ok} із ${all.length}</p><div class="grid">${group(sec,card)}</div>`:'<div class="card">Теми цього розділу з’являться згодом.</div>')+'</section>'}).join('');
}
if(!page)return;
save(page.id,{visited:true});
const n=T.findIndex(t=>t.id===page.id);
const btn=(t,text)=>t?`<a class="btn" href="${root+t.file}">${text}</a>`:`<span class="btn off" aria-disabled="true">${text}</span>`;
document.querySelectorAll('.topnav').forEach(e=>e.innerHTML=`<a class="btn" href="${root}index.html">На головну</a>${btn(n>0&&T[n-1],'Попередня тема')}${btn(n>=0&&T[n+1],'Наступна тема')}`);

const mark=$('#mark');
const paint=()=>mark.textContent=load()[page.id]?.done?'✅ Опрацьовано (скасувати)':'Позначити як опрацьовану';
mark.onclick=()=>{save(page.id,{done:!load()[page.id]?.done});paint()};paint();

document.querySelectorAll('.solution').forEach(s=>{
 const steps=[...s.querySelectorAll('li')];steps.forEach(l=>l.hidden=true);
 const b=document.createElement('button');b.textContent='Показати наступний крок';s.append(b);
 b.onclick=()=>{steps.find(l=>l.hidden).hidden=false;b.disabled=steps.every(l=>!l.hidden)};
});

/* Типи запитань: one, many, number, match (пари), order (правильний порядок) */
function quiz(){
 const box=$('#quiz');box.innerHTML='';let answered=0,right=0;const wrong=[];
 shuffle(page.quiz).forEach((q,i)=>{
  const el=document.createElement('div');el.className='q';
  let html=`<p><b>${i+1}. ${q.q}</b></p>`, key;
  if(q.type==='one'||q.type==='many'){
   html+=shuffle(q.options.map((o,k)=>[o,k])).map(([o,k])=>`<label class="opt"><input type="${q.type==='one'?'radio':'checkbox'}" name="q${i}" value="${k}"> ${o}</label>`).join('');
   key=[].concat(q.answer).map(k=>q.options[k]).join('; ');
  }else if(q.type==='number'){
   html+=`<input type="text" inputmode="decimal" aria-label="Ваша відповідь"> ${q.unit||''}`;key=q.answer+' '+(q.unit||'');
  }else{
   const rows=q.type==='match'?q.pairs:q.items.map((x,k)=>[x,String(k+1)]);
   const choices=q.type==='match'?shuffle(rows.map(r=>r[1])):rows.map(r=>r[1]);
   html+=shuffle(rows).map(r=>`<label class="opt">${r[0]} <select data-a="${r[1]}"><option value="">Оберіть</option>${choices.map(c=>`<option>${c}</option>`).join('')}</select></label>`).join('');
   key=rows.map(r=>r[0]+' → '+r[1]).join('; ');
  }
  el.innerHTML=html+'<p><button>Перевірити</button></p><p role="status"></p>';box.append(el);
  const b=$('button',el),out=$('[role=status]',el);
  b.onclick=()=>{
   let ok;
   if(q.type==='one'||q.type==='many'){
    const got=[...el.querySelectorAll('input:checked')].map(x=>+x.value).sort();
    if(!got.length)return out.textContent='Спочатку оберіть відповідь.';
    ok=String(got)===String([].concat(q.answer).sort());
   }else if(q.type==='number'){
    const v=$('input',el).value.trim().replace(',','.');
    if(!v||isNaN(v))return out.textContent='Введіть число.';
    ok=Math.abs(v-q.answer)<=(q.tolerance||1e-9);
   }else{
    const s=[...el.querySelectorAll('select')];
    if(s.some(x=>!x.value))return out.textContent='Заповніть усі поля.';
    ok=s.every(x=>x.value===x.dataset.a);
   }
   el.querySelectorAll('input,select,button').forEach(x=>x.disabled=true);
   out.className=ok?'ok':'bad';out.textContent=ok?'Правильно!':`Неправильно. Правильна відповідь: ${key}. ${q.why}`;
   answered++;if(ok)right++;else wrong.push(q.topic);
   if(answered===page.quiz.length)finish();
  };
 });
 function finish(){
  const pct=Math.round(right/answered*100),old=load()[page.id]?.best||0;
  save(page.id,{last:pct,best:Math.max(old,pct),date:new Date().toLocaleDateString('uk-UA')});
  const r=document.createElement('div');r.className='card';
  r.innerHTML=`<h3>Результат</h3><p>Правильних: ${right}. Неправильних: ${answered-right}. Відсоток: ${pct}%.<br>Оцінка: <b>${Math.max(1,Math.round(pct*12/100))} із 12</b></p><p>${wrong.length?'Повторіть: '+[...new Set(wrong)].join(', ')+'.':'Чудово! Усі відповіді правильні.'}</p><button>Повторити тест</button>`;
  $('button',r).onclick=()=>{quiz();box.scrollIntoView()};box.append(r);
 }
}
quiz();
})();
