'use strict';
// Name, color, display radius, lesson, quiz clue.
const worlds = [
 ['Меркурий','#bcaf9d',5,'Күнге ең жақын ғаламшар. Ол Күнді Жердегі 88 тәулікте бір айналып шығады.','Күнге ең жақын ғаламшар қайсы?'],
 ['Шолпан','#f7ba78',8,'Қалың атмосферасы жылуды ұстап қалады. Сондықтан оның беті тіпті Меркурийден де ыстық.','Қай ғаламшардың беті ең ыстық?'],
 ['Жер','#58c9ff',9,'Жер бетінің шамамен 71 пайызын су алып жатыр. Жердің жалғыз табиғи серігі бар. Ол — Ай.','Ай қай ғаламшардың табиғи серігі?'],
 ['Марс','#f47e56',7,'Марс топырағындағы темір тотығы оның бетін қызғылт етіп көрсетеді. Сол себепті оны Қызыл ғаламшар деп атайды.','Қызыл ғаламшар деп қайсын атайды?'],
 ['Юпитер','#eab58e',17,'Күн жүйесіндегі ең үлкен ғаламшар. Оның Үлкен қызыл дағы — бірнеше ғасыр бойы соғып тұрған алып дауыл.','Ең үлкен ғаламшар қайсы?'],
 ['Сатурн','#f7d58b',14,'Сатурнның жалпақ сақиналары негізінен мұз бөлшектерінен тұрады. Басқа алып ғаламшарлардың да сақиналары бар.','Жалпақ, айқын көрінетін мұзды сақиналарымен әйгілі ғаламшар қайсы?'],
 ['Уран','#82ede6',11,'Айналу осі шамамен 98 градусқа еңкейген. Сондықтан Уран Күнді бір қырымен жатқандай айналады.','Қай ғаламшар бір қырымен жатқандай айналады?'],
 ['Нептун','#688bff',11,'Күннен ең алыс ғаламшар. Оның бір жылы Жердегі шамамен 165 жылға созылады.','Күнді бір айналуға шамамен 165 Жер жылы кететін ғаламшар қайсы?']
];
const $ = s => document.querySelector(s);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const tau = 2*Math.PI, nav = $('nav');
let frame, selected=2, angle=0, elapsed=0, last=0, drag=null, points=[];
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let questions=[], round=0, score=0;
const stars=Array.from({length:240},()=>[Math.random()*800-400,Math.random()*650-325,Math.random()+0.3]);
function sphere(x,y,r,color){
  const g=ctx.createRadialGradient(x-r*.36,y-r*.4,0,x,y,r);
  g.addColorStop(0,'#fff5db'); g.addColorStop(.38,color);g.addColorStop(1,'#111828');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
}
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  const s=Math.min(w/800,h/625);
  ctx.setTransform(d*s,0,0,d*s,w*d/2,h*d/2);ctx.clearRect(-w/s,-h/s,2*w/s,2*h/s);
  ctx.fillStyle='#8596b5';for(const [x,y,r] of stars)ctx.fillRect(x,y,r,r);
  // Orthographic projection of circular orbits tilted toward the viewer.
  points=worlds.map((world,i)=>{
    const r=69+38*i,t=i*2.41+angle+elapsed*0.32*Math.pow(69/r,1.5);
    ctx.strokeStyle=i===selected?'#eec27b':'#3c4a65';ctx.lineWidth=i===selected?1.7:1;
    ctx.beginPath();ctx.ellipse(0,0,r,r*.7,0,0,tau);ctx.stroke();
    return {x:r*Math.cos(t),y:r*.7*Math.sin(t),z:r*Math.sin(t),i};
  });
  ctx.shadowColor='#ff8c24';ctx.shadowBlur=42*d*s;sphere(0,0,32,'#ffad32');ctx.shadowBlur=0;
  for(const {x,y,i} of points.sort((a,b)=>a.z-b.z)){
    const [name,color,r]=worlds[i];
    sphere(x,y,r,color);
    if(i===5){ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,24,6,-.3,0,tau);ctx.stroke()}
    if(i===selected){
      ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,r+8,0,tau);ctx.stroke();
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 25px system-ui';
      ctx.fillText(name,Math.max(-337,Math.min(337,x)),y-r-18);
    }
  }
}
function tick(now){
  if(running&&drag===null){elapsed+=Math.min(60,now-last)/1000;draw()}
  last=now;if(running)frame=requestAnimationFrame(tick);
}
function motion(){
  $('#pause').textContent=running?'Ⅱ Тоқтату':'▷ Қозғалту';
  if(running)frame=requestAnimationFrame(tick);
}
$('#pause').onclick=()=>{cancelAnimationFrame(frame);running=!running;motion()};
canvas.onpointerdown=e=>{drag={x:e.clientX,start:angle};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag){angle=drag.start+(e.clientX-drag.x)*5/canvas.clientWidth;draw()}};
canvas.onpointercancel=()=>{drag=null};
canvas.onpointerup=e=>{
  if(drag&&Math.abs(e.clientX-drag.x)<5&&!questions.length){
    const b=canvas.getBoundingClientRect(),s=Math.min(b.width/800,b.height/625);
    const dist=p=>Math.hypot(e.clientX-b.left-b.width/2-p.x*s,e.clientY-b.top-b.height/2-p.y*s);
    const p=[...points].sort((a,b)=>dist(a)-dist(b))[0];
    if(p&&dist(p)<22)lesson(p.i);
  }
  drag=null;
};
function button(parent,text,action){
  const b=document.createElement('button');b.textContent=text;b.onclick=action;parent.append(b);
}
function page(label,title,story,next,action){
  $('#label').textContent=label;$('h1').textContent=title;$('#story').textContent=story;
  $('#feedback').textContent='';$('#answers').replaceChildren();
  $('#next').hidden=!next;$('#next').textContent=next;$('#next').onclick=action;
  [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));draw();
}
function lesson(i){
  selected=i;questions=[];$('#quiz').textContent='Біліміңді сына';
  page('КҮН ЖҮЙЕСІ  /  0'+(i+1)+' — 08',worlds[i][0],worlds[i][3],'Келесі ғаламшар →',()=>lesson((i+1)%8));
}
function shuffle(list){
  for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list;
}
function ask(){
  selected=-1;
  if(round===questions.length){
    page('НӘТИЖЕ',score+' / 8',score===8?'Жарайсың! Барлық жауабың дұрыс.':'Ғаламшарларды қайталап, тағы бір рет байқап көр.','Қайталау',start);
    return;
  }
  const id=questions[round];
  page('СҰРАҚ '+(round+1)+' / 8','Күн жүйесі',worlds[id][4],'',null);
  const choices=shuffle(questions.filter(i=>i!==id)).slice(0,2);
  for(const i of shuffle([...choices,id]))button($('#answers'),worlds[i][0],()=>{
    for(const b of $('#answers').children)b.disabled=true;
    if(i===id)score++;
    $('#feedback').textContent=(i===id?'Дұрыс! ':'Дұрыс жауап — '+worlds[id][0]+'. ')+worlds[id][3];
    selected=id;draw();round++;
    $('#next').hidden=false;$('#next').textContent=round===8?'Нәтиже':'Келесі сұрақ →';$('#next').onclick=ask;
  });
}
function start(){questions=shuffle(worlds.map((_,i)=>i));round=score=0;$('#quiz').textContent='Сабаққа оралу';ask()}
$('#quiz').onclick=()=>questions.length?lesson(Math.max(selected,0)):start();
worlds.forEach(([name],i)=>button(nav,name,()=>lesson(i)));
window.addEventListener('resize',draw);lesson(selected);motion();
