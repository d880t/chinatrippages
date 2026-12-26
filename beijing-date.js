'use strict';
// The date on a notice stays in Beijing. Only the matching instant changes display zones.
(() => {
  const places = new Map([
    ['device','My device'], ['America/Los_Angeles','Los Angeles'], ['America/New_York','New York'],
    ['America/Toronto','Toronto'], ['Europe/London','London'], ['Europe/Paris','Paris'],
    ['Asia/Kolkata','New Delhi'], ['Asia/Kathmandu','Kathmandu'], ['Asia/Singapore','Singapore'],
    ['Asia/Tokyo','Tokyo'], ['Australia/Sydney','Sydney'], ['Pacific/Auckland','Auckland'], ['UTC','UTC']
  ]);
  const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const day=86400000, hour=3600000;
  const two=n=>String(n).padStart(2,'0');
  function label(t){
    const d=new Date(t);
    return weekdays[d.getUTCDay()]+', '+d.getUTCDate()+' '+months[d.getUTCMonth()]+' '+d.getUTCFullYear();
  }
  function clock(t){
    const d=new Date(t);
    return two(d.getUTCHours())+':'+two(d.getUTCMinutes());
  }
  function inBeijing(ms,plus){
    if (!Number.isFinite(ms) || Math.abs(ms)>8.63e15 || ![0,1].includes(plus)) return '';
    return new Date(ms+8*hour+plus*day).toISOString().split('T')[0];
  }
  const cache=new Map();
  function there(instant,zone){
    // Resolve the offset at the event, including a repeated hour after clocks change.
    if (!cache.has(zone)) cache.set(zone,new Intl.DateTimeFormat('en-GB',{
      calendar:'gregory',numberingSystem:'latn',timeZone:zone,year:'numeric',
      month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    }));
    const fields={};
    for(const p of cache.get(zone).formatToParts(instant)){
      if(p.type!=='literal') fields[p.type]=Number(p.value);
    }
    if (!(fields.hour>=0 && fields.hour<=23)) throw new RangeError();
    const t=Date.UTC(fields.year,fields.month-1,fields.day,fields.hour,fields.minute);
    if (!Number.isFinite(t) || Math.abs(t-instant)>14*hour) throw new RangeError();
    return t;
  }
  // The park publishes a recurring season. Limit this comparison to the winter we checked.
  function winter(date,minute){
    if (date<'2026-11-16' || date>'2027-03-15') return '';
    const note='Winter guide · checked 16 Dec 2026. ';
    const span=n=>n+' minute'+(n===1?'':'s');
    if (minute===undefined) return note+'Sales end at 16:30, ticket checks run from 08:00 to 17:00 and the park closes at 17:30.';
    if (minute<480) return note+span(480-minute)+' before ticket checks start at 08:00. Ask about the first ride separately.';
    if (minute<990) return note+span(990-minute)+' until sales end at 16:30. Allow time to reach the gate before checks end at 17:00.';
    if (minute<1020) return note+(minute===990?'At the sales deadline. ':'Past the sales deadline. ')+
      span(1020-minute)+' until checks end at 17:00. Check whether your ticket needs exchanging.';
    if (minute<1050) return note+(minute===1020?'At the ticket check deadline. ':'Past the ticket check deadline. ')+
      'The park closes at 17:30. Don’t count on getting in.';
    return note+(minute===1050?'At the 17:30 closing time.':'Past the 17:30 closing time.')+' Check evening admission separately.';
  }
  function read(date,time,place){
    if (!date) return {notice:'Choose a Beijing date first. You can leave the time blank.'};
    const d=typeof date==='string' && /^(\d{4})-?(\d{2})-?(\d{2})$/.exec(date);
    if (!d || (date.length!==10 && date.length!==8) || +d[1]<2025 || +d[1]>2028)
      return {notice:'Use a Beijing date from 2025 to 2028. Enter YYYY-MM-DD or eight digits.'};
    const midnight=Date.UTC(+d[1],+d[2]-1,+d[3]);
    if (new Date(midnight).toISOString().slice(0,10)!==d.slice(1).join('-'))
      return {notice:'That date does not exist. Check the month and day.'};
    const heading=label(midnight)+' in Beijing.';
    const iso=d.slice(1).join('-');
    if (time==='') return {date:heading,winter:winter(iso),notice:'Use this date on the park notice. Add a Beijing time to compare clocks.'};
    const m=typeof time==='string' && /^([01]\d|2[0-3]):?([0-5]\d)$/.exec(time);
    if(!m) return {date:heading,notice:'Use four digits on a 24-hour clock, from 00:00 to 23:59.'};
    const minute=Number(m[1])*60+Number(m[2]);
    const wall=midnight+minute*60000;
    const instant=wall-8*hour;
    const result={winter:winter(iso,minute),date:label(wall)+' at '+clock(wall)+' in Beijing (UTC+08:00).'};
    try{
      if (!places.has(place)) throw new RangeError();
      const zone=place==='device'?new Intl.DateTimeFormat().resolvedOptions().timeZone:place;
      if (!zone || there(instant,'Asia/Shanghai')!==wall) throw new RangeError();
      const local=there(instant,zone);
      const minutes=Math.abs(local-instant)/60000;
      const offset='UTC'+(local<instant?'-':'+')+two(Math.floor(minutes/60))+':'+two(minutes%60);
      const diff=Math.floor(local/day)-Math.floor(wall/day);
      const where=place==='device'?'Your device ('+zone.replace(/_/g,' ')+')':places.get(place);
      return {...result,instant,local,diff,offset,
        other:where+' · '+label(local)+' at '+clock(local)+' ('+offset+').',
        notice:(diff===-1?'One day earlier. ':diff===1?'One day later. ':'Same calendar day. ')+
          'Use the Beijing date for entry. Confirm the hours with the park.'};
    }catch{
      return {...result,notice:'This device could not check that time zone. Check both clocks for the date of your visit.'};
    }
  }
  if(typeof module!=='undefined' && module.exports)module.exports={places,inBeijing,read};
  if(typeof document==='undefined')return;
  const get=id=>document.getElementById('bj-'+id);
  const panel=get('panel');
  if(!panel)return;
  const date=get('date'),time=get('time'),place=get('place');
  for(const [value,title] of places){
    const option=document.createElement('option');
    option.value=value;option.textContent=title;place.appendChild(option);
  }
  function show(){
    const r=read(date.value.trim(),time.value.trim(),place.value);
    for(const k of ['date','other','notice','winter']){
      const line=get('result-'+k);
      line.textContent=r[k]||'';line.hidden=!r[k];
    }
  }
  function fill(d,t,z,example){
    get('stamp').hidden=true;
    date.value=d;time.value=t;place.value=z;get('example').hidden=!example;show();
  }
  function reset(){fill('','','device',false);date.focus();}
  get('clear').addEventListener('click',reset);
  get('demo').addEventListener('click',()=>fill('2027-01-11','07:30','America/Los_Angeles',true));
  get('late').addEventListener('click',()=>fill('2027-01-11','16:45',place.value,true));
  get('now').addEventListener('click',()=>{
    const ms=Date.now();
    fill(inBeijing(ms,0),clock(ms+8*hour),place.value,false);
    get('stamp').hidden=false;
  });
  for(const [id,plus] of [['today',0],['tomorrow',1]]){
    get(id).addEventListener('click',()=>fill(inBeijing(Date.now(),plus),'',place.value,false));
  }
  for(const field of [date,time])field.addEventListener('input',()=>{
    get('stamp').hidden=true;
    show();
  });
  place.addEventListener('change',show);
  fill('','','device',false);panel.hidden=false;
})();
