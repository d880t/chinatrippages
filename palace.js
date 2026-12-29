/* Calendar arithmetic uses Beijing dates. No account, network or storage. */
(function(){
  'use strict';
  const DAY=86400000,HOUR=3600000;
  const iso=ms=>new Date(ms).toISOString().slice(0,10);
  const beijingDay=ms=>iso(ms+8*HOUR);
  const fmt=(ms,zone)=>new Intl.DateTimeFormat('en-GB',{
    weekday:'short',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',
    hourCycle:'h23',timeZone:zone,timeZoneName:'short'
  }).format(ms);
  function clockNote(release,zone){
    // Compare the same Beijing hour one week apart, independent of the device zone.
    const localTime=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:zone});
    return localTime.format(release)===localTime.format(release+7*DAY) ? '' :
      ' Clocks change that week. Use this time for booking, before the clocks change.';
  }
  // A dated exception in the museum's regular calendar, not live availability.
  const eve='2027-02-05';
  const caution='5 February 2027 is Lunar New Year’s Eve. The usual opening and ticket schedule may not apply.';
  function plan(day,adults,galleries,slot,now=Date.now()){
    if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isInteger(adults)||adults<1||adults>10||
       !Number.isInteger(galleries)||galleries<0||galleries>2||!['am','pm'].includes(slot))return null;
    const t=Date.parse(day+'T00:00Z');
    if(!Number.isFinite(t)||iso(t)!==day||day<beijingDay(now)||day>beijingDay(now+365*DAY))return null;
    const date=new Date(t),month=date.getUTCMonth()+1;
    const peak=month>=4&&month<=10,mon=date.getUTCDay()===1;
    const price=peak?60:40,release=t-7*DAY+12*HOUR;
    if(day===eve)return {mon,price,state:'eve',release:null,total:null,opens:null,cutoff:null,closes:null};
    const last=slot==='am'?12:(peak?16:15.5);
    const state=mon?'monday':now>=t+(last-8)*HOUR?'late':day===beijingDay(now)?'today':now<release?'wait':'check';
    return {mon,release,price,total:adults*(price+10*galleries),state,
      opens:slot==='am'?'08:30':'11:00',cutoff:slot==='am'?'12:00':peak?'16:00':'15:30',
      closes:peak?'17:00':'16:30'};
  }
  function reminder(release,day){
    if(day===eve)return '';
    const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace('.000','');
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//China Trip Pages//Palace planner//EN',
      'BEGIN:VEVENT','UID:palace-'+day+'@chinatrippages.com','DTSTAMP:'+stamp(Date.now()),
      'DTSTART:'+stamp(release),'DTEND:'+stamp(release+15*60000),
      'SUMMARY:Check Forbidden City tickets for '+day,'URL:https://bookingticket.dpm.org.cn/',
      'DESCRIPTION:Check the official calendar. This reminder is not a ticket.',
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT10M','DESCRIPTION:Check Palace Museum ticket release',
      'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  }
// The note never uses the detected device zone. Only explicit menu cities qualify.
  const noteCities=new Map([
    ['America/New_York','New York'],['America/Los_Angeles','Los Angeles'],
    ['America/Toronto','Toronto'],['Europe/London','London'],['Europe/Paris','Paris'],
    ['Asia/Kolkata','New Delhi'],['Asia/Singapore','Singapore'],['Australia/Sydney','Sydney']
  ]);
  // Counts only. No ages, names or identity documents are collected.
  function familyQuote(adults,extra,groups,price,seniors=0){
    if(!Number.isInteger(adults)||adults<0||adults>10||
       !Number.isInteger(seniors)||seniors<0||seniors>10||
       !Number.isInteger(extra)||extra<0||extra>2||![40,60].includes(price)||
       !Array.isArray(groups)||groups.length!==3||
       ![...groups].every(n=>Number.isInteger(n)&&n>=0&&n<=9)){
      return {error:'Check your adult, senior, child and gallery counts.'};
    }
    const [free,young,older]=groups,students=young+older,kids=free+students;
    const grown=adults+seniors,tickets=grown+kids;
    const problems=[];
    if(grown===0)problems.push('This planner needs at least one full-price adult or senior. Check other groups with the museum.');
    if(tickets>10)problems.push('That is '+tickets+' tickets. The museum allows up to 10 per order.');
    if(free+young>grown*3)problems.push('Children under 14 need an adult. Allow no more than three per adult.');
    if(problems.length)return {error:problems.join(' ')};
    const a=price+10*extra,s=20+5*extra,sr=price/2+5*extra;
    const total=adults*a+seniors*sr+students*s;
    const rows=[];
    if(adults)rows.push('Standard tickets · '+adults+' × CNY '+a);
    if(seniors)rows.push('Senior citizen discounts · '+seniors+' × CNY '+sr);
    if(students)rows.push('Student discounts · '+students+' × CNY '+s);
    if(free)rows.push('Children free admission · '+free+' × CNY 0');
    return {kids,students,free,seniors,tickets,total,rows};
  }
  function planText(day,adults,extra,slot,now,cityZone='',family=null){
    if(family?.error)return '';
    const r=plan(day,adults+(family?.seniors||0),extra,slot,now);
    if(!r||!['wait','check','today'].includes(r.state))return '';
    const date=ms=>new Intl.DateTimeFormat('en-GB',{weekday:'short',year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Shanghai'}).format(ms);
    const count=adults===1?'1 adult':adults+' adults';
    const galleries=['no extra galleries','one extra gallery each','both extra galleries each'][extra];
    const when=r.state==='wait'?'Scheduled ticket release on '+date(r.release)+' at 20:00 Beijing time (12:00 UTC).':
      r.state==='check'?'The scheduled release has passed. Check the Palace Museum for remaining tickets.':
      'An existing reservation is required on the visit date. No same-day ticket sales.';
    return [
      'Forbidden City, Beijing · Plan only, no booking confirmation',
      date(Date.parse(day+'T00:00Z'))+' · '+(slot==='am'?'Morning':'Afternoon')+' entry',
      'Regular gate hours for this ticket '+r.opens+'–'+r.cutoff+' Beijing time. Allow time for security.',
      when,
      ...(r.state==='wait'&&noteCities.has(cityZone)
        ? ['Ticket release in '+noteCities.get(cityZone)+' · '+fmt(r.release,cityZone)+'.'] : []),
...(family?.seniors ? [
        'Group estimate for '+family.tickets+(family.tickets===1?' visitor, ':' visitors, ')+galleries+' · CNY '+family.total+' total.',
        'Reserve a ticket for everyone. Check discount eligibility and bring the required documents.'
      ] : family&&family.kids ? [
        'Family estimate for '+family.tickets+' visitors, '+galleries+' · CNY '+family.total+' total.',
        'Reserve one ticket for each visitor, including free admission. Check school proof for student tickets.'
      ] : ['Standard estimate for '+count+', '+galleries+' · CNY '+r.total+' total.']),
      'English ticket site · bookingticket.dpm.org.cn. Check Reservation result for each visitor.',
      'Confirm dates and hours with the museum. Bring the original passport used to book.',
      'Choose the visit date again to check the plan. The link does not save selections.',
      'https://chinatrippages.com/forbidden-city.html#planner'
    ].join('\n');
  }
  function nextBoundary(now,day,r){
    const midnight=Date.parse(beijingDay(now)+'T00:00Z')+16*HOUR;
    if(!r||r.release===null||r.state==='late'||r.state==='monday')return midnight;
    const [h,m]=r.cutoff.split(':').map(Number);
    const cutoff=Date.parse(day+'T00:00Z')+(h-8)*HOUR+m*60000;
    return Math.min(...[midnight,r.release,cutoff].filter(time=>time>now));
  }
  function pairPlan(first,order,now=Date.now()){
    if(!['first','second','auto','booked1','booked2'].includes(order)||!plan(first,1,0,'am',now)||
        first<=beijingDay(now)||first>beijingDay(now+364*DAY))return null;
    const a=Date.parse(first+'T00:00Z'),b=a+DAY;
    const swap=order==='second'||order==='booked2'||(order==='auto'&&new Date(a).getUTCDay()===1);
    const palace=iso(swap?b:a),wall=iso(swap?a:b),r=plan(palace,1,0,'am',now);
    return {palace,wall,state:r.state,release:r.release};
  }
  function dayName(instant){
    return new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',
      year:'numeric',timeZone:'UTC'}).format(instant);
  }
  function pairRender(now){
    const tool=el('pair-tool');
    if(!tool)return;
    const first=el('pair-start'),use=el('pair-use'),days=el('pair-days'),next=el('pair-next');
    first.min=beijingDay(now+DAY);
    first.max=beijingDay(now+364*DAY);
    const r=pairPlan(first.value,el('pair-order').value,now);
    use.hidden=true;
    days.textContent='';
    if(!r){
      next.textContent='Choose a first day from tomorrow through '+dayName(Date.parse(first.max+'T00:00Z'))+' (Beijing).';
      return;
    }
    const label=day=>dayName(Date.parse(day+'T00:00Z'));
    const wall=label(r.wall)+' · Mutianyu';
    const palace=label(r.palace)+' · Forbidden City';
    const booked=['booked1','booked2'].includes(el('pair-order').value);
    if(r.state==='eve'){
      days.textContent=palace;
      next.textContent=caution+(booked
        ? ' Keep your reservation. Confirm the date and session with the museum before planning the Wall day.'
        : ' Check the palace calendar below before choosing either day. If your dates are flexible, try a different date. Keep existing bookings.');
      return;
    }
    if(booked){
      days.textContent=(r.wall<r.palace?[wall,palace]:[palace,wall]).join('\n');
      next.textContent=(r.state==='monday'?'The palace normally closes on Mondays. Confirm the exception with the museum before planning the Wall day. ':'Check the Wall calendar for the other day. ')+'Keep your confirmed palace date and session. Bring the original passport used for each ticket to the Meridian Gate.';
      return;
    }
    if(r.state==='monday'){
      days.textContent=palace;
      next.textContent='This fixed date is a Monday. The palace normally closes. Check the museum calendar for an exception before booking anything else. Keep existing bookings unchanged.';
      return;
    }
    days.textContent=(r.wall<r.palace?[wall,palace]:[palace,wall]).join('\n');
    next.textContent=(r.state==='wait'?'Palace tickets normally go on sale on '+dayName(r.release)+' at 20:00 Beijing time. ':'The scheduled palace release has passed. Check for remaining tickets. ')+'Confirm both calendars. This plan checks no availability.';
    use.textContent='Use '+label(r.palace)+' in the ticket planner';
    use.hidden=false;
    return r;
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={familyQuote,clockNote,pairPlan,plan,reminder,fmt,beijingDay,planText,nextBoundary};return}
  const el=id=>document.getElementById(id),form=el('palace-form');
  if(!form)return;
  const visit=el('pal-day'),alertButton=el('pal-save'),choice=el('pal-zone');
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  const zoneLabel=z=>z.replace(/_/g,' ');
  choice.options[0].textContent='This device · '+zoneLabel(zone);
  function limits(now){visit.min=beijingDay(now);visit.max=beijingDay(now+365*DAY)}
  function show(id,s){el('pal-'+id).textContent=s}
  function renderNote(text){
    const note=el('note-plan'),field=el('text-plan');
    if(!note||!field)return;
    if(text!==field.value){
      field.value=text;
      field.setSelectionRange(0,0);
      el('note-alert').hidden=true;
    }
    if(!text)note.open=false;
    note.hidden=!text;
  }
const include=el('note-city');
  let optedCity='',optedDate='';
  function clearCity(){
    optedCity='';optedDate='';
    if(include)include.checked=false;
  }
  function noteZone(r){
    if(!include)return '';
    const pending=r?.state==='wait';
    const name=pending&&noteCities.get(choice.value);
    if(!name||optedCity!==choice.value||optedDate!==visit.value)clearCity();
    el('note-pick').hidden=!name;
    el('note-how').hidden=!pending||!!name;
    include.disabled=!name;
    el('note-label').textContent=name?'Include the release time in '+name:'';
    return include.checked?optedCity:'';
  }
  if(include){
    clearCity();
    include.addEventListener('change',()=>{
      if(include.checked&&noteCities.has(choice.value)){
        optedCity=choice.value;optedDate=visit.value;
      }else clearCity();
      refresh();
    });
  }
  let boundaryTimer;
  function guardNote(event){
    const field=el('text-plan');
    if(!field)return;
    const before=field.value;
    refresh();
    if(!field.value||field.value!==before){
      if(event.cancelable)event.preventDefault();
      if(field.value){
        field.setSelectionRange(0,0);
        el('note-alert').hidden=false;
      }
    }
  }
  if(el('text-plan')){
    const field=el('text-plan');
    for(const name of ['pointerdown','focus','keydown','selectstart','contextmenu','copy']){
      field.addEventListener(name,guardNote,true);
    }
    window.addEventListener('focus',refresh);
    el('note-plan').addEventListener('toggle',()=>{if(el('note-plan').open)refresh()});
  }
  for(const key of ['plan','gate']){
    const field=el('text-'+key),pick=el('select-'+key);
    if(!field||!pick)continue;
    pick.hidden=false;
    pick.addEventListener('click',()=>{
      if(key==='plan')refresh();
      if(!field.value)return;
      field.focus();
      field.select();
    });
  }
const familyBox=el('family-box'),familyButton=el('family-use');
  const hasFamily=familyBox&&el('family-free')&&el('family-free').tagName==='SELECT';
  const fields=hasFamily?['free','young','older'].map(k=>el('family-'+k)):[];
  if(hasFamily){
    familyButton.hidden=false;
    familyButton.addEventListener('click',()=>{
      familyBox.open=true;
      refresh();
      el('pal-slot').focus({preventScroll:true});
      form.scrollIntoView({block:'start'});
    });
    el('family-clear').addEventListener('click',()=>{
      fields.forEach(s=>{s.value='0'});
      refresh();
      familyBox.open=false;
      el('family-summary').focus();
    });
  }
  const seniorCount=el('pal-senior');
  function readFamily(num,extra,r,seniors){
    if(!hasFamily)return null;
    const groups=fields.map(s=>s.value===''?NaN:Number(s.value));
    const f=familyQuote(num,extra,groups,r?r.price:40,seniors);
    const children=groups.reduce((a,b)=>a+b,0);
    el('family-summary').textContent=f.error&&children?'Check family counts':!children?'Add children · foreign passports':
      'Edit family · '+children+(children===1?' child':' children');
    return f;
  }
  function refresh(){
    const now=Date.now();
    limits(now);
    pairRender(now);
    let num=Number(el('pal-count').value),extra=Number(el('pal-extra').value);
    const seniors=seniorCount&&seniorCount.tagName==='SELECT'&&seniorCount.options.length>1
      ? (seniorCount.value===''?NaN:Number(seniorCount.value)):0;
    if(el('pal-count').value==='')num=NaN;
    // Date/session validation is independent of ticket counts. A bad group never gets a quote.
    const grown=num+seniors;
    const basis=hasFamily&&!(grown>=1&&grown<=10)?1:grown;
    const result=plan(visit.value,basis,extra,el('pal-slot').value,now);
    const family=readFamily(num,extra,result,seniors);
    const bad=family&&family.error;
    const clock=noteZone(bad?null:result);
    renderNote(bad?'':planText(visit.value,num,extra,el('pal-slot').value,now,clock,family));
    clearTimeout(boundaryTimer);
    boundaryTimer=setTimeout(refresh,Math.max(1,nextBoundary(now,visit.value,result)-Date.now()));
    alertButton.hidden=true;
    el('pal-lines').hidden=!result;
    show('amount','');
    if(!result){show('message','Choose a valid visit date within the next 365 days in Beijing.');return null}
    let {state,release,price,total,opens,cutoff,closes}=result;
    const messages={
      monday:'Normally closed on Mondays. Check the holiday calendar first. Choose another day unless the museum confirms opening.',
      wait:'Booking has not started. Set a reminder and check the museum calendar at release.',
      check:'The scheduled release has passed. Check the museum for remaining places before making plans.',
      today:'Visiting today requires an existing booking. The museum does not sell same-day tickets.',
      late:'This session’s regular check-in deadline has passed in Beijing. Pick another date.'
    };
    if(state==='eve'){
      el('pal-lines').hidden=true;
      for(const id of ['release','local','check'])show(id,'');
      show('message',caution+' Check the museum calendar before booking. Already booked? Keep your reservation and confirm it with the museum.'+(bad?' '+bad:''));
      return null;
    }
    if(bad){
      el('pal-lines').hidden=true;
      show('amount','');
      show('message',bad+(state==='monday'||state==='late'||state==='today'?' '+messages[state]:''));
      return null;
    }
    show('message',messages[state]);
    el('pal-lines').hidden=state==='monday'||state==='late';
    if(el('pal-lines').hidden)return null;
    let local=choice.value||zone;
    show('release',new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}).format(release)+' · 20:00 Beijing');
    show('local',fmt(release,local)+(state==='wait'?clockNote(release,local):''));
    show('check',opens+'–'+cutoff+' · Closes '+closes);
    if(family&&(family.kids||family.seniors))show('amount','CNY '+family.total+' · '+family.tickets+(family.tickets===1?' ticket\n':' tickets\n')+family.rows.join('\n'));
    else show('amount','CNY '+total+' · '+num+' × '+(extra?'('+price+' + '+extra*10+')':price));
    alertButton.hidden=state!=='wait';
    return result;
  }
  visit.value=beijingDay(Date.now()+8*DAY);
  if(new Date(visit.value+'T00:00Z').getUTCDay()===1)visit.value=beijingDay(Date.now()+9*DAY);
  // A delayed search index must not take a reader away from a calculator
  // already in use. Keep the original URL and normal section navigation.
  if(document.readyState==='interactive'){
    const pending=new AbortController();
    const options={signal:pending.signal};
    let tool=null;
    function watch(node,type,panel){
      if(node)node.addEventListener(type,event=>{
        if(event.isTrusted)tool=panel;
      },options);
    }
    const pair=el('pair-tool');
    watch(form,'input',form);
    watch(pair,'input',pair);
    watch(el('family-use'),'click',form);
    watch(el('pair-use'),'click',form);
    document.addEventListener('DOMContentLoaded',()=>{
      pending.abort();
      if(!tool)return;
      const panel=tool;
      const {top,bottom}=panel.getBoundingClientRect();
      if(top>=window.innerHeight || bottom<=0)return;
      const pause=new AbortController();
      const cancel=()=>pause.abort();
      for(const name of ['click','pointerdown','keydown','wheel','touchstart','hashchange','popstate','pagehide']){
        window.addEventListener(name,cancel,{signal:pause.signal,capture:true,passive:true});
      }
      // Run once after the initial fragment handler. Later user navigation wins.
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(pause.signal.aborted)return;
        cancel();
        const delta=panel.getBoundingClientRect().top-top;
        if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
      }));
    },{once:true});
  }
  form.hidden=false;
  form.addEventListener('input',refresh);form.addEventListener('change',refresh);
  form.addEventListener('submit',e=>e.preventDefault());
  window.addEventListener('pageshow',()=>{clearCity();refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  alertButton.addEventListener('click',()=>{
    const r=refresh();if(!r||r.state!=='wait')return;
    const url=URL.createObjectURL(new Blob([reminder(r.release,visit.value)],{type:'text/calendar;charset=utf-8'}));
    let a=document.createElement('a');a.href=url;a.download='forbidden-city-'+visit.value+'.ics';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  if(el('pair-tool')){
    for(const field of [el('pair-start'),el('pair-order')]){
      for(const event of ['input','change'])field.addEventListener(event,()=>pairRender(Date.now()));
    }
    el('pair-use').addEventListener('click',()=>{
      const r=pairRender(Date.now());
      if(!r)return;
      visit.value=r.palace;
      refresh();
      visit.focus({preventScroll:true});
      el('planner').scrollIntoView({block:'start'});
    });
    el('pair-tool').hidden=false;
  }
  refresh();window.setInterval(refresh,30000);
})();
