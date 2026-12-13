import {specialtyChoices,audiences,official,localRules,matches,plural} from './schedule.js';

const $=id=>document.getElementById(id);
const detail=$('detail');
let rules=[],audience='child', favorites=new Set(), step='home',doctor='',clinic=null, back, tg, toastTimer,returnTo='home';
const scenarios={release:15000,cancellation:35000};
let events=[],elapsed=0,since=null,timer;
function resetTest(rule){
  clearTimeout(timer);
  events=[];elapsed=0;since=null;rules=rule?[rule]:[];
  $('savedRules').hidden=!rule;
  scheduleTest();
}
function pauseTest(){
  clearTimeout(timer);
  if(since!==null){elapsed+=performance.now()-since;since=null;}
}
function scheduleTest(){
  pauseTest();
  if(!rules.length||document.hidden||events.length===2)return;
  since=performance.now();
  const next=Object.keys(scenarios).find(kind=>!events.includes(kind));
  timer=setTimeout(()=>trigger(next),Math.max(0,scenarios[next]-elapsed));
}
function trigger(kind){
  if(!rules.length||events.includes(kind)||document.hidden)return;
  events.unshift(kind);
  if(step==='rules')drawRules();
  if(!detail.open)notify(kind==='release'?'Тест: выпущен условный талон':'Тест: условная запись отменена');
  scheduleTest();
}
document.addEventListener('visibilitychange',scheduleTest);
window.addEventListener('pagehide',pauseTest);
window.addEventListener('pageshow',scheduleTest);
function drawJournal(box){
  if(!rules.length)return;
  const journal=make('section','journal');
  journal.append(make('h3','','Журнал проверки'));
  const alerts=make('div','alerts');alerts.setAttribute('role','status');
  for(const kind of events){
    const event=make('div','testAlert');
    event.append(make('b','',kind==='release'?'Тест · выпуск талонов':'Тест · отмена записи'),
      make('span','',kind==='release'?'Условный талон попал в ваш диапазон.':'Условное время снова стало доступно.'));
    alerts.append(event);
  }
  journal.append(alerts);
  if(events.length<2)journal.append(make('p','hint','Выпуск через 15 секунд, отмена через 35 секунд от начала теста. Время идёт, пока страница открыта на экране. Можно проверить сразу.'));
  else journal.append(make('p','hint','Оба примера показаны. Это не настоящие талоны.'));
  for(const [kind,title] of [['release','Проверить выпуск'],['cancellation','Проверить отмену']]){
    if(events.includes(kind))continue;
    const run=button(title,'probe',()=>trigger(kind));run.dataset.kind=kind;journal.append(run);
  }
  box.append(journal,button('На главную','subtle',()=>go('home')));
}
const steps=['home','person','doctor','clinics','confirm'];
const icons={
  mark:'<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5-7 5Z"/>',
  map:'<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="2.8"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  arrow:'<path d="M6 18 18 6M7 6h11v11"/>'
};
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  svg.innerHTML=icons[name];return svg;
}
function make(tag,cls='',text){
  const el=document.createElement(tag);if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;return el;
}
function button(text,cls,fn){
  const b=make('button',cls,text);b.type='button';b.onclick=fn;return b;
}
function link(text,href,cls=''){
  const a=make('a',cls,text);const url=new URL(href);
  if(url.protocol!=='https:'&&href!==official.phone)throw new Error('Unsupported address');
  a.href=url.href;
  if(url.protocol==='https:'){a.target='_blank';a.rel='noopener noreferrer';a.append(icon('arrow'));}
  return a;
}
function notify(text){
  clearTimeout(toastTimer);
  $('toast').hidden=false;$('toast').textContent=text;
  toastTimer=setTimeout(()=>{$('toast').hidden=true;},2200);
}

const patient=()=>audience==='child'?'Ребёнок':'Взрослый';
function backState(){
  if(back)(detail.open||step!=='home'?back.show():back.hide());
}
function previous(){
  if(detail.open){detail.close();return;}
  if(step==='home')return;
  go(step==='rules'?returnTo:steps[steps.indexOf(step)-1]||'home');
}
function go(next,initial=false){
  step=next;
  for(const id of [...steps,'rules'])$(id).hidden=next!==id;
  const n=steps.indexOf(next);
  $('back').hidden=next==='home';
  $('counter').textContent=n>0?n+' из 4':'';
  $('progress').hidden=n<=0;
  [...$('progress').children].forEach((el,i)=>el.classList.toggle('done',i<n));
  document.body.dataset.step=step;
  if(step==='home')$('savedRules').hidden=!rules.length;
  if(step==='doctor')drawDoctors();
  if(step==='clinics')drawClinics();
  if(step==='confirm')drawSummary();
  if(step==='rules')drawRules();
  backState();window.scrollTo(0,0);
  if(!initial)$(step).querySelector('h1').focus({preventScroll:true});
}
function choose(next){
  audience=next;doctor='';clinic=null;
  const areas=[...new Set(audiences[audience].clinics.map(c=>c.area))].sort((a,b)=>a.localeCompare(b,'ru'));
  $('area').replaceChildren(new Option('Все районы',''),...areas.map(a=>new Option(a,a)));
  $('query').value='';go('doctor');
}
function drawDoctors(){
  $('doctor').querySelector('.crumb').textContent=patient();
  const buttons=specialtyChoices[audience].map(name=>{
    const b=button(name,'pick',()=>{doctor=name;go('clinics');});
    b.dataset.doctor=name;b.append(icon('next'));return b;
  });
  $('specialties').replaceChildren(...buttons);
}
function bookmark(c){
  const selected=favorites.has(c.id);
  const control=button('','bookmark',()=>{
    if(selected)favorites.delete(c.id);else favorites.add(c.id);
    if(step==='confirm'){drawSummary();$('selection').querySelector('.bookmark').focus({preventScroll:true});}
    else drawClinics();
    const focusTarget=[...document.querySelectorAll('.bookmark')].find(b=>b.dataset.id===c.id);
    (focusTarget||document.querySelector('.bookmark')||$('back')).focus({preventScroll:true});
    notify(selected?'Удалено из избранного':'Добавлено до закрытия страницы');
  });
  control.dataset.id=c.id;control.setAttribute('aria-pressed',String(selected));
  control.setAttribute('aria-label',(selected?'Убрать из избранного: ':'Добавить в избранное: ')+c.name);
  control.append(icon('mark'));return control;
}
function address(c){
  const row=make('p','address');row.append(icon('map'),make('span','',c.address));return row;
}
function clinicName(c,tag='h2'){return make(tag,'clinicName',c.name.replaceAll('№ ','№\u00a0'));}

function drawClinics(){
  $('clinics').querySelector('.crumb').textContent=patient()+' · '+doctor;
  const q=$('query').value,area=$('area').value;
  const results=audiences[audience].clinics.filter(c=>matches(c,q,area)).sort((a,b)=>Number(favorites.has(b.id))-Number(favorites.has(a.id)));
  $('reset').hidden=!(q||area);
  $('status').textContent=results.length+' '+plural(results.length);
  $('results').replaceChildren();
  for(const c of results){
    const row=make('article','clinic');
    const select=button('','clinicPick',()=>{clinic=c;go('confirm');});
    select.dataset.clinic=c.id;
    select.append(make('small','',c.area+' район'),make('b','',c.name.replaceAll('№ ','№\u00a0')),make('span','',c.address));
    row.append(select,bookmark(c));$('results').append(row);
  }
  if(!results.length)$('results').append(make('p','empty','Адрес не найден. Проверьте номер или сбросьте поиск.'));
}
function currentRule(){
  return rules.find(r=>r.audience===audience&&r.clinicId===clinic?.id&&r.specialty===doctor);
}
function drawSummary(){
  const card=$('selection');
  const top=make('div','row');top.append(make('b','',doctor+' · '+patient().toLowerCase()),bookmark(clinic));
  card.replaceChildren(top,clinicName(clinic),address(clinic));
  const links=$('otherLinks');links.replaceChildren();
  if(Object.hasOwn(localRules,clinic.id))links.append(link('Как записаться в этой поликлинике',localRules[clinic.id]));
  links.append(link('122 в MAX',official.max),link('Позвонить 122',official.phone),link('Источник адреса',clinic.sourceUrl));
  const filter=currentRule();
  $('watchState').textContent=filter?'Тестовый поиск: '+filter.timeFrom+'–'+filter.timeTo+' МСК. Откройте журнал проверки.':'Проверить на примере. Реальные талоны и сообщения в Telegram не подключены.';
}
function editRule(caller,existing){
  const replacing=!existing&&rules.length>0;
  const group=existing?.audience||audience;
  const selected=existing?audiences[group].clinics.find(c=>c.id===existing.clinicId):clinic;
  const specialty=existing?.specialty||doctor;
  const wrap=$('sheet');
  const head=make('div','row'),x=button('','close',()=>detail.close());
  x.setAttribute('aria-label','Закрыть');x.append(icon('close'));
  const title=make('h2','',existing?'Изменить поиск':'Тестовый поиск');title.id='modalHeading';
  head.append(title,x);
  const form=make('form','watchForm');form.noValidate=true;
  const label=(title,el)=>{const l=make('label','field',title);l.append(el);return l;};
  const time=(id,value)=>{const i=make('input');i.type='time';i.id=id;i.value=value;i.required=true;return i;};
  const start=time('timeFrom',existing?.timeFrom||'08:00'),end=time('timeTo',existing?.timeTo||'20:00');
  const period=make('div','timeFields');period.append(label('С',start),label('До',end));
  const alert=make('p','invalid');alert.setAttribute('role','alert');
  const submit=make('button','primary',replacing?'Заменить текущий поиск':existing?'Обновить поиск':'Запустить тестовый поиск');submit.type='submit';submit.id='saveRule';
  form.append(make('p','specialty',specialty),make('p','sub',selected.name),make('h3','','Удобное время приёма · МСК'),period,
    make('p','disclaimer',(replacing?'Этот поиск заменит предыдущий. ':'')+'Только тест на открытой странице. Талоны условные. Настоящей записи и сообщений в Telegram не будет.'),alert,submit);
  form.oninput=()=>{alert.textContent='';};
  form.onsubmit=e=>{
    e.preventDefault();
    const rule={audience:group,clinicId:selected.id,specialty,timeFrom:start.value,timeTo:end.value};
    if(!start.validity.valid||!end.validity.valid||!start.value||!end.value||start.value>=end.value){alert.textContent='Укажите время окончания позже начала.';end.focus();return;}
    resetTest(rule);detail.close();
    if(step!=='rules')returnTo=step;
    go('rules');
  };
  if(existing){
    const remove=button('Остановить и удалить поиск','remove',()=>{
      resetTest(null);detail.close();go(returnTo);notify('Тестовый поиск удалён');
    });remove.id='deleteRule';form.append(remove);
  }
  wrap.replaceChildren(head,form);
  detail.onclose=()=>{backState();(caller.isConnected?caller:$('back')).focus({preventScroll:true});};
  detail.showModal();detail.scrollTop=0;backState();
}
function drawRules(){
  const box=$('drafts');box.replaceChildren();
  for(const r of rules){
    const c=audiences[r.audience].clinics.find(c=>c.id===r.clinicId);
    const item=button('','pick draft',()=>editRule(item,r));
    const copy=make('span');
    copy.append(make('b','',r.specialty+' · '+r.timeFrom+'–'+r.timeTo),make('small','',c.name));
    item.append(copy,icon('next'));box.append(item);
  }
  drawJournal(box);
}
// Only UI events: no credentials, account lookup or payload from the search.
function connectTelegram(){
  const sdk=window.Telegram?.WebApp;
  if(sdk){
    tg=sdk;
    back=tg.isVersionAtLeast?.('6.1')?tg.BackButton:null;
    back?.onClick(previous);backState();tg.ready?.();tg.expand?.();
    return;
  }
  const proxy=window.TelegramWebviewProxy,embedded=window.parent!==window;
  const origin='https://web.telegram.org';
  if(!proxy?.postEvent&&!window.external?.notify&&!embedded)return;
  function post(eventType,eventData={}){
    try{
      if(proxy?.postEvent)proxy.postEvent(eventType,JSON.stringify(eventData));
      else if(window.external?.notify)window.external.notify(JSON.stringify({eventType,eventData}));
      else window.parent.postMessage(JSON.stringify({eventType,eventData}),origin);
      return true;
    }catch{return false;}
  }
  function receiveEvent(name){if(name==='back_button_pressed')previous();}
  if(embedded){
    window.addEventListener('message',e=>{
      if(e.source!==window.parent||e.origin!==origin)return;
      try{receiveEvent((typeof e.data==='string'?JSON.parse(e.data):e.data)?.eventType);}catch{}
    });
  }else{
    window.Telegram??={};
    window.Telegram.WebView??={receiveEvent};
    window.TelegramGameProxy??={receiveEvent};
    window.TelegramGameProxy_receiveEvent??=receiveEvent;
    tg={isVersionAtLeast:()=>true,openLink:url=>{if(!post('web_app_open_link',{url}))throw new Error('Unsupported');}};
  }
  const show=is_visible=>post('web_app_setup_back_button',{is_visible});
  back={show:()=>show(true),hide:()=>show(false)};
  backState();post('web_app_ready');post('web_app_expand');
}
for(const id of Object.keys(audiences))$(id).onclick=()=>choose(id);
$('start').onclick=()=>go('person');$('back').onclick=previous;
$('savedRules').onclick=()=>{returnTo='home';go('rules');};
$('watch').onclick=()=>{
  if(currentRule()){returnTo='confirm';go('rules');return;}
  editRule($('watch'));
};
$('restart').onclick=()=>go('home');
$('area').onchange=drawClinics;$('query').oninput=drawClinics;
$('reset').onclick=()=>{$('query').value='';$('area').value='';drawClinics();$('query').focus();};
detail.onclick=e=>{if(e.target===detail)detail.close();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!detail.open)previous();});
document.addEventListener('click',event=>{
  const a=event.target.closest('a');
  if(!a||event.defaultPrevented||event.ctrlKey||event.metaKey||!a.href.startsWith('https:'))return;
  if(tg?.openLink&&tg.isVersionAtLeast?.('6.1')){
    try{tg.openLink(a.href);event.preventDefault();}catch{/* Follow the normal href if the bridge is unavailable. */}
  }
});
go('home',true);connectTelegram();
