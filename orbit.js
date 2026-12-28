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
const nav=$('nav'), canvas=$('canvas');
const maps=['mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune'];
const days=['88 тәулік','225 тәулік','365,25 тәулік','687 тәулік','11,86 жыл','29,45 жыл','84 жыл','165 жыл'];
const distance=['57,9','108,2','149,6','227,9','778,5','1 434','2 871','4 495'];
let selected=2, questions=[],round=0,score=0,mode='lesson';
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function motion(){
  const b=$('#pause');
  b.textContent=running?'Ⅱ':'▶';
  b.title=running?'Тоқтату':'Қозғалту';
  b.setAttribute('aria-label',b.title);
}
$('#pause').onclick=()=>{running=!running;motion()};
function page(label,title,story,next,action){
  document.body.classList.toggle('compact',mode==='quiz');
  $('#quiz').innerHTML=questions.length?'Сабаққа оралу':'Біліміңді сына <span>↗</span>';
  $('#label').textContent=label;$('h1').textContent=title;$('#story').textContent=story;
  $('#feedback').textContent='';$('#answers').replaceChildren();
  $('#next').hidden=!next;$('#next').textContent=next;$('#next').onclick=action;
  $('#stats').innerHTML=mode==='lesson'?'<div><small>Күнге дейінгі қашықтық</small><b>'+distance[selected]+' млн км</b></div><div><small>Жыл ұзақтығы</small><b>'+days[selected]+'</b></div>':'';
  [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  showWorld(selected);
}
function lesson(i){
  mode='lesson';selected=i;questions=[];
  page('ҒАЛАМШАР  0'+(i+1)+' / 08',worlds[i][0],worlds[i][3],'Келесі ғаламшар',()=>{lesson((i+1)%8);window.scrollTo(0,0)});
  $('#next').innerHTML+=' <span>→</span>';
}
function systemView(){
  selected=-1;questions=[];mode='system';
  page('08 ҒАЛАМШАР','Күн жүйесі','Көріністі бұру үшін сүйре. Ғаламшарды жақыннан көру үшін оны немесе төмендегі атауын бас.','Жерге оралу',()=>lesson(2));
}
$('#system').onclick=systemView;
$('#system').setAttribute('aria-label','Күн жүйесі');
function button(parent,text,action){
  const b=document.createElement('button');b.textContent=text;b.onclick=action;parent.append(b);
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
    selected=id;showWorld(id);round++;
    $('#next').hidden=false;$('#next').textContent=round===8?'Нәтиже':'Келесі сұрақ →';$('#next').onclick=ask;
  });
}
function start(){mode="quiz";questions=shuffle(worlds.map((_,i)=>i));round=score=0;$('#quiz').textContent='Сабаққа оралу';ask()}
$('#quiz').onclick=()=>questions.length?lesson(Math.max(selected,0)):start();
worlds.forEach(([name],i)=>{
  button(nav,name,()=>{lesson(i);window.scrollTo(0,0)});
  const b=nav.lastChild;
  b.innerHTML='<em><i></i></em>'+name;
  b.style.setProperty('--map','url(maps/'+maps[i]+'.jpg)');
  b.style.setProperty('--size',[26,34,37,30,48,42,36,34][i]+'px');
});
