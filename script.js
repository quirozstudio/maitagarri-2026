const navigationEntry=performance.getEntriesByType('navigation')[0];
const isReload=navigationEntry?.type==='reload';
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(isReload){if(location.hash)history.replaceState(null,'',location.pathname+location.search);addEventListener('pageshow',()=>setTimeout(()=>scrollTo(0,0),0),{once:true});setTimeout(()=>scrollTo(0,0),0)}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const intro = document.querySelector('.intro');
const body = document.body;
const introSeen=(()=>{try{return sessionStorage.getItem('maitagarri-intro-seen')==='1'}catch{return false}})();
function finishIntro(){intro?.classList.add('done');body.classList.remove('intro-active');try{sessionStorage.setItem('maitagarri-intro-seen','1')}catch{}}
if(!reduced&&intro&&!introSeen){body.classList.add('intro-active');setTimeout(finishIntro,1500)}else if(intro){finishIntro()}
document.querySelector('.intro-skip')?.addEventListener('click',finishIntro);
document.addEventListener('keydown',e=>{if(e.key==='Escape')finishIntro()});
if(!reduced){const field=document.querySelector('.intro-sparks');for(let i=0;i<18;i++){const spark=document.createElement('i');spark.style.setProperty('--x',`${10+Math.random()*80}%`);spark.style.setProperty('--delay',`${.03+Math.random()*.7}s`);spark.style.setProperty('--drift',`${-70+Math.random()*140}px`);spark.style.setProperty('--size',`${2.4+Math.random()*3.4}px`);spark.style.setProperty('--speed',`${1.1+Math.random()*.7}s`);field?.appendChild(spark)}}
const header=document.querySelector('.site-header');addEventListener('scroll',()=>header.classList.toggle('scrolled',scrollY>40),{passive:true});
const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#nav');toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});nav?.addEventListener('click',()=>{toggle?.setAttribute('aria-expanded','false');nav.classList.remove('open')});
// Las fotografías se muestran limpias para que el producto sea el protagonista.
function decoratePhotos(){}

const reservationForm=document.querySelector('.reservation-form');
const reservationDate=document.querySelector('#reservation-date');
const reservationTime=document.querySelector('#reservation-time');
const reservationDatePicker=document.querySelector('[data-date-picker]');
const reservationDateTrigger=document.querySelector('#reservation-date-trigger');
const reservationDateCalendar=document.querySelector('#reservation-date-calendar');
const reservationDateMonth=document.querySelector('[data-date-month]');
const reservationDateGrid=document.querySelector('[data-date-grid]');
const christmasEveDate='2026-12-24';
const blockedReservationDates=new Set([christmasEveDate]);
const todayDate=new Date();
todayDate.setHours(0,0,0,0);
let reservationVisibleMonth=new Date(todayDate.getFullYear(),todayDate.getMonth(),1);
if(reservationDate){const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());reservationDate.min=today.toISOString().split('T')[0]}
const dateToValue=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const valueToDate=value=>{const [year,month,day]=value.split('-').map(Number);return new Date(year,month-1,day)};
const formatReservationDate=value=>new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'long',year:'numeric'}).format(valueToDate(value));
function renderReservationDatePicker(){
  if(!reservationDateGrid||!reservationDateMonth)return;
  const year=reservationVisibleMonth.getFullYear();
  const month=reservationVisibleMonth.getMonth();
  const firstDayOffset=(new Date(year,month,1).getDay()+6)%7;
  const daysInMonth=new Date(year,month+1,0).getDate();
  reservationDateMonth.textContent=new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric'}).format(reservationVisibleMonth);
  reservationDateGrid.innerHTML='';
  for(let i=0;i<firstDayOffset;i++)reservationDateGrid.appendChild(document.createElement('span'));
  for(let day=1;day<=daysInMonth;day++){
    const date=new Date(year,month,day);
    const value=dateToValue(date);
    const button=document.createElement('button');
    button.type='button';
    button.className='date-picker-day';
    button.textContent=String(day);
    button.setAttribute('role','gridcell');
    const isBlocked=blockedReservationDates.has(value);
    const isPast=date<todayDate;
    if(isBlocked||isPast){
      button.disabled=true;
      button.classList.toggle('is-blocked',isBlocked);
      button.setAttribute('aria-label',`${day}, ${isBlocked?'sin servicio':'fecha no disponible'}`);
    }else{
      button.addEventListener('click',()=>selectReservationDate(value));
    }
    if(value===reservationDate?.value){button.classList.add('is-selected');button.setAttribute('aria-current','date')}
    reservationDateGrid.appendChild(button);
  }
  const previousButton=reservationDateCalendar?.querySelector('[data-date-action="previous"]');
  if(previousButton)previousButton.disabled=reservationVisibleMonth<=new Date(todayDate.getFullYear(),todayDate.getMonth(),1);
}
function setReservationDateTrigger(value){
  if(!reservationDateTrigger)return;
  reservationDateTrigger.textContent=value?formatReservationDate(value):'Seleccionar fecha';
  reservationDateTrigger.classList.toggle('has-value',Boolean(value));
}
function selectReservationDate(value){
  if(blockedReservationDates.has(value))return;
  reservationDate.value=value;
  setReservationDateTrigger(value);
  updateReservationAvailability();
  closeReservationDatePicker();
  renderReservationDatePicker();
}
function openReservationDatePicker(){
  if(reservationDate?.value)reservationVisibleMonth=new Date(valueToDate(reservationDate.value).getFullYear(),valueToDate(reservationDate.value).getMonth(),1);
  renderReservationDatePicker();
  reservationDateCalendar?.removeAttribute('hidden');
  reservationDateTrigger?.setAttribute('aria-expanded','true');
}
function closeReservationDatePicker(){
  reservationDateCalendar?.setAttribute('hidden','');
  reservationDateTrigger?.setAttribute('aria-expanded','false');
}
reservationDateTrigger?.addEventListener('click',()=>reservationDateCalendar?.hasAttribute('hidden')?openReservationDatePicker():closeReservationDatePicker());
reservationDateCalendar?.addEventListener('click',event=>{
  const action=event.target.closest('[data-date-action]')?.dataset.dateAction;
  if(!action)return;
  reservationVisibleMonth=new Date(reservationVisibleMonth.getFullYear(),reservationVisibleMonth.getMonth()+(action==='next'?1:-1),1);
  renderReservationDatePicker();
});
document.addEventListener('click',event=>{if(reservationDatePicker&&!reservationDatePicker.contains(event.target))closeReservationDatePicker()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&reservationDateCalendar&&!reservationDateCalendar.hasAttribute('hidden')){closeReservationDatePicker();reservationDateTrigger?.focus()}});
if(reservationDate&&blockedReservationDates.has(reservationDate.value))reservationDate.value='';
setReservationDateTrigger(reservationDate?.value||'');
renderReservationDatePicker();
function updateReservationAvailability(){
  if(!reservationDate||!reservationTime)return;
  const isBlocked=blockedReservationDates.has(reservationDate.value);
  reservationDate.setCustomValidity(isBlocked?'El 24 de diciembre no hay servicio y no se aceptan reservas.':'');
  reservationTime.max='';
  reservationTime.setCustomValidity('');
}
reservationDate?.addEventListener('change',updateReservationAvailability);
reservationDate?.addEventListener('input',updateReservationAvailability);
reservationDate?.addEventListener('change',()=>{setReservationDateTrigger(reservationDate.value);renderReservationDatePicker()});
reservationTime?.addEventListener('input',updateReservationAvailability);
updateReservationAvailability();
const bindNetlifyForm=(form,{multipart=false,successMessage,submitLabel}={})=>form?.addEventListener('submit',async event=>{
  event.preventDefault();
  if(form===reservationForm)updateReservationAvailability();
  const submit=form.querySelector('button[type="submit"]');
  const status=form.querySelector('.form-status');
  if(!form.reportValidity())return;
  submit.disabled=true;
  submit.textContent='Enviando…';
  status.className='form-status';
  status.textContent='Estamos enviando tu solicitud.';
  try{
    const options={method:'POST'};
    if(multipart){options.body=new FormData(form)}else{options.headers={'Content-Type':'application/x-www-form-urlencoded'};options.body=new URLSearchParams(new FormData(form)).toString()}
    const response=await fetch(form.getAttribute('action')||'/',options);
    if(!response.ok)throw new Error('No se pudo enviar');
    form.reset();
    if(form===reservationForm){setReservationDateTrigger('');closeReservationDatePicker();reservationVisibleMonth=new Date(todayDate.getFullYear(),todayDate.getMonth(),1);renderReservationDatePicker();updateReservationAvailability();}
    status.className='form-status is-success';
    status.textContent=successMessage||'Solicitud enviada correctamente.';
  }catch(error){
    status.className='form-status is-error';
    status.textContent='No hemos podido enviarla. Llámanos al 948 722 303 o escríbenos por WhatsApp.';
  }finally{
    submit.disabled=false;
    submit.textContent=submitLabel||'Enviar';
  }
});
bindNetlifyForm(reservationForm,{successMessage:'Solicitud enviada. Maitagarri contactará contigo para confirmar la mesa.',submitLabel:'Solicitar reserva'});
bindNetlifyForm(document.querySelector('.careers-form'),{multipart:true,successMessage:'Candidatura enviada. Guardaremos tu CV y te contactaremos si encaja con una vacante.',submitLabel:'Enviar candidatura'});
const requestedExperience=new URLSearchParams(location.search).get('experiencia');
const experienceValues={'cena-empresa':'Cena de empresa','san-fermin':'San Fermín 2027'};
if(reservationForm&&experienceValues[requestedExperience]){const experience=document.querySelector('#reservation-experience');if(experience)experience.value=experienceValues[requestedExperience]}
document.querySelectorAll('.experience').forEach(panel=>{['mouseenter','focusin','click'].forEach(type=>panel.addEventListener(type,()=>{document.querySelectorAll('.experience').forEach(p=>p.classList.remove('active'));panel.classList.add('active')}))});
document.querySelector('[data-booking-experience]')?.addEventListener('click',()=>{const experience=document.querySelector('#reservation-experience');const value=document.querySelector('[data-booking-experience]')?.dataset.bookingExperience;if(experience&&value)experience.value=value});
if(!reduced && matchMedia('(pointer:fine)').matches){const hero=document.querySelector('.hero'),scene=document.querySelector('.hero-scene'),atmo=document.querySelector('.hero-atmosphere');hero?.addEventListener('pointermove',e=>{const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);scene.style.transform=`scale(1.035) translate(${x*-.35}%,${y*-.25}%)`;atmo.style.transform=`translate(${x*.6}%,${y*.6}%)`})}
if(!reduced){addEventListener('scroll',()=>{const hero=document.querySelector('.hero'),scene=document.querySelector('.hero-scene');if(scrollY<innerHeight*1.2){const p=Math.min(1,scrollY/innerHeight);scene.style.scale=String(1+p*.045);hero.style.setProperty('--scroll',p)}},{passive:true})}

if(!reduced){
  const canvas=document.querySelector('.fire-canvas');
  const hero=document.querySelector('.hero');
  const ctx=canvas?.getContext('2d');
  if(canvas&&hero&&ctx){
    let width=0,height=0,dpr=1,raf=0,last=0,visible=true;
    const sparks=[];
    const smoke=[];
    const mobile=matchMedia('(max-width:760px)');
    const resize=()=>{const r=hero.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,1.6);width=r.width;height=r.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
    const protectedZone=(x,y)=>{const nx=(x-width*.5)/(width*(mobile.matches?.3:.28));const ny=(y-height*.48)/(height*(mobile.matches?.2:.24));return nx*nx+ny*ny<1};
    const addSpark=()=>{const side=Math.random()<.5?-1:1;const x=width*(.5+side*(.18+Math.random()*.24));sparks.push({x,y:height*(.62+Math.random()*.14),vx:side*(.05+Math.random()*.18),vy:-.45-Math.random()*.75,life:1,size:.7+Math.random()*1.7,wobble:Math.random()*6.28})};
    const addSmoke=()=>{const origin=Math.random();const x=width*(.61+origin*.22);smoke.push({x,y:height*(.57+Math.random()*.09),vx:(origin-.5)*.035,vy:-.1-Math.random()*.09,life:1,size:15+Math.random()*25})};
    const draw=(time)=>{if(!visible)return;const dt=Math.min(32,time-last||16);last=time;ctx.clearRect(0,0,width,height);
      const sparkRate=mobile.matches?.18:.34;if(Math.random()<sparkRate)addSpark();if(Math.random()<(mobile.matches?.035:.065))addSmoke();
      for(let i=smoke.length-1;i>=0;i--){const p=smoke[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt/4200;p.size+=dt*.012;if(p.life<=0){smoke.splice(i,1);continue}if(protectedZone(p.x,p.y))continue;const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size);g.addColorStop(0,`rgba(190,177,161,${p.life*.035})`);g.addColorStop(1,'rgba(130,120,110,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()}
      for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.wobble+=dt*.006;p.x+=(p.vx+Math.sin(p.wobble)*.07)*dt;p.y+=p.vy*dt;p.vy-=.0007*dt;p.life-=dt/1500;if(p.life<=0||p.y<height*.12){sparks.splice(i,1);continue}if(protectedZone(p.x,p.y))continue;ctx.shadowBlur=8;ctx.shadowColor='#ff6a22';ctx.fillStyle=`rgba(255,${120+Math.round(p.life*100)},70,${p.life})`;ctx.beginPath();ctx.arc(p.x,p.y,p.size*p.life,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
      const ember=ctx.createRadialGradient(width*.5,height*.7,0,width*.5,height*.7,width*.34);ember.addColorStop(0,`rgba(255,73,16,${.035+Math.sin(time*.002)*.012})`);ember.addColorStop(1,'rgba(255,60,10,0)');ctx.fillStyle=ember;ctx.fillRect(0,height*.45,width,height*.45);raf=requestAnimationFrame(draw)};
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}else cancelAnimationFrame(raf)},{threshold:.02});
    new ResizeObserver(resize).observe(hero);resize();observer.observe(hero);raf=requestAnimationFrame(draw);
  }
}
document.querySelectorAll('.review-slot blockquote').forEach((quote,index)=>{const id=`review-${index+1}`;quote.id=id;quote.classList.add('review-collapsed');const button=document.createElement('button');button.type='button';button.className='review-toggle';button.setAttribute('aria-controls',id);button.setAttribute('aria-expanded','false');button.textContent='Leer más';quote.after(button);button.addEventListener('click',()=>{const expanded=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!expanded));button.textContent=expanded?'Leer más':'Leer menos';quote.classList.toggle('review-collapsed',expanded)})});
const quickActions=document.querySelector('.quick-actions');const footer=document.querySelector('footer');const reserve=document.querySelector('.reserve');if(quickActions&&'IntersectionObserver' in window){if(footer){const footerObserver=new IntersectionObserver(([entry])=>quickActions.classList.toggle('footer-near',entry.isIntersecting),{threshold:.08,rootMargin:'0px 0px -8% 0px'});footerObserver.observe(footer)}if(reserve){const reserveObserver=new IntersectionObserver(([entry])=>quickActions.classList.toggle('reserve-near',entry.isIntersecting),{threshold:.12,rootMargin:'-12% 0px -12% 0px'});reserveObserver.observe(reserve)}}
