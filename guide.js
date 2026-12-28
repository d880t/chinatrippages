'use strict';
// Offline only. A ticket label is not a reservation or a live departure.
function coachStep(leg,pass,confirmed) {
  const answer=(text,anchor,label)=>({text,anchor,label});
  if(!['city','park'].includes(leg)||!['z','q','shuttle','none'].includes(pass))
    return answer('Choose your starting point and ticket.','','');
  const out=leg==='city';
  if(pass==='shuttle'||pass==='none'){
    const reason=pass==='shuttle'?'The park shuttle only runs inside Mutianyu. ':'';
    return out
      ? answer(reason+'You still need a confirmed ride from Beijing. Check the date and meeting point before leaving.', 'subway-to-d','Find the city coach')
      : answer(reason+'You have no confirmed ride back. If you missed a coach, contact your operator first. Check your location, a car and both bus legs before moving. The 916 Express does not stop at the wall.', 'no-seat','Check your return options');
  }
  if(confirmed!=='yes')
    return answer('Stop here. Get the exact meeting point and time from the operator. A station name or a car park number alone is not enough.',
      out?'subway-to-d':'return-choice',out?'Check the meeting instructions':'Identify the return service');
  if(out) return pass==='z'
    ? answer('From Wangfujing take Line 8 towards Yinghai. Stay on at Qianmen. Get off at Zhushikou and follow Exit D. The example meets at 07:50 for 08:00.', 'first-ride','Continue from the coach to the wall')
    : answer('From Wangfujing take Line 8 towards Yinghai. Get off at Qianmen, the first stop. Follow the exact exit and meeting pin on your booking.', 'qianmen-exits','Check the Qianmen exits');
  return pass==='z'
    ? answer('P1 was the arrival point in this example. Use the return bay and boarding time your driver confirmed. The example ends near the Bird’s Nest and Water Cube. Allow time to reach your hotel from there.', 'direct-coach','Check the Zhushikou journey')
    : answer('For the Beijing Tourism Distribution Center service, head to P4. Check the bus goes on to Qianmen. Your confirmed time takes priority over the published window.', 'return-coach-title','Read the P4 instructions');
}

// A physical sign and location must agree before showing the change of bus.
function returnStep(place,sign){
  const result=(text,anchor='',label='')=>({text,anchor,label});
  const stop=text=>result(text,'public-return','Check the two ends of the park');
  if(!['upper','lower','circle','unknown'].includes(place))return result('Choose where you are standing first.');
  if(sign==='away'||sign==='reverse')return stop('Wrong direction for Beijing. Do not board. Ask for the Yujiayuan side. Use a marked crossing if you need to cross.');
  if(place==='unknown')return result('Stay where you can ask for help. Look for the lifts or P1. Two stops share the Great Wall name.', 'shuttle-pins','Compare the two shuttle stops');
  if(sign==='tour')return result('This sign does not identify a public bus to Huairou. Ask the operator about a return ticket before joining a queue. A departure on the sign does not secure a seat.', 'no-seat','Check your options without a ticket');
  if(sign==='unclear')return stop('Do not board on the name alone. Ask for Yujiayuan via Huairou Beidajie and confirm the onward express first.');
  if(place==='lower'){
    const lead=sign?'Stop and recheck your location. ':'';
    return stop(lead+'Near P1 the Great Wall pin lists tourist coaches. Ask for an open path to Mutianyu Roundabout. Only check the roundabout sign once you are there.');
  }
  if(!['wall','circle'].includes(sign))return result('Check the route number, stop and destination on the sign.');
  if((place==='upper')!==(sign==='wall'))return stop('The sign and location don’t match. Do not board. Recheck the shuttle stop or roundabout with staff.');
  const route=place==='upper'?'H24 at Mutianyu Great Wall':'H23 or H24 at Mutianyu Roundabout';
  return result(route+' towards Yujiayuan matches the map. Check both buses are still running. Get off at Huairou Beidajie for the 916 Express towards Dongzhimen Hub. No departure is confirmed here.', 'return-transfer','Check the change at Huairou Beidajie');
}

function attachReturn(get,events){
  const root=get('return-check');
  if(!root)return;
  const place=get('return-place'),sign=get('return-sign');
  const advice=get('return-advice'),next=get('return-next');
  function paint(){
    const answer=returnStep(place.value,sign.value);
    advice.textContent=answer.text;
    next.hidden=!answer.anchor;
    next.textContent=answer.label;
    if(answer.anchor)next.href='#'+answer.anchor;
    else next.removeAttribute('href');
  }
  function change(){
    sign.value='';
    sign.disabled=!['upper','lower','circle'].includes(place.value);
    paint();
  }
  function clear(){place.value='';change();}
  place.addEventListener('change',change);
  sign.addEventListener('change',paint);
  get('return-clear').addEventListener('click',()=>{clear();place.focus();});
  events.addEventListener('pageshow',clear);
  root.hidden=false;
  clear();
}

function attachCoach(get,events){
  const root=get('coach-check');
  if(!root)return;
  const leg=get('coach-leg'),pass=get('coach-pass'),ok=get('coach-confirm');
  const output=get('coach-advice'),next=get('coach-next');
  function paint(){
    const needed=!!leg.value && (pass.value==='q'||pass.value==='z');
    ok.disabled=!needed;
    if(!needed)ok.value='';
    const r=coachStep(leg.value,pass.value,ok.value);
    output.textContent=r.text;
    next.hidden=!r.anchor;
    next.textContent=r.label;
    if(r.anchor)next.href='#'+r.anchor;
    else next.removeAttribute('href');
  }
  function change(){ok.value='';paint();}
  leg.addEventListener('change',change);
  pass.addEventListener('change',change);
  ok.addEventListener('change',paint);
  get('coach-clear').addEventListener('click',()=>{leg.value='';pass.value='';change();leg.focus();});
  events.addEventListener('pageshow',change);
  root.hidden=false;
  change();
}

// Clock fields follow HTML time.valueAsNumber (milliseconds since local midnight).
// Each departure, deadline and station must be verified separately by the reader.
function connectionPlan({kind,firstBus,early,toStop,reserve,startWait,connectBy,ride,cross,secondLeaves,secondRide,stationWalk,gateBy}) {
  const validClock=v=>Number.isInteger(v)&&v>=0&&v<86400000&&v%60000===0;
  const span=v=>Number.isInteger(v)&&v>=0&&v<1440;
  const clock=v=>[Math.floor(v/60),v%60].map(n=>String(n).padStart(2,'0')).join(':');
  const duration=v=>v===1?'1 minute':v+' minutes';
  const issue=message=>({message,switchAt:null,atStop:null,wait:null,spare:null});
  if (!['direct','change','rail'].includes(kind)) return issue('Choose your route to check the connections.');
  if (!validClock(firstBus)||![early,toStop,reserve].every(span))
    return issue('Add the first departure and all three estimates in whole minutes.');
  if (startWait!==undefined&&!validClock(startWait))return issue('Check when you plan to start waiting.');
  const depart=firstBus/60000;
  let spare=null,connection='',railResult='';
  if (kind!=='direct'){
    if (!validClock(connectBy)||!span(ride)||!ride||!span(cross))
      return issue('Enter the second boarding deadline, the first ride in minutes and the transfer time.');
    if (kind==='rail'){
      if (!validClock(secondLeaves)||!validClock(gateBy)||!span(secondRide)||!secondRide||!span(stationWalk)||!stationWalk)
        return issue('Enter the second departure, train gate deadline and both journey estimates. Allow time to reach the gate.');
      if (connectBy>secondLeaves)
        return issue('Check the second bus. Its boarding deadline must be at or before departure.');
      const latest=gateBy/60000-secondRide-stationWalk;
      if (latest<0) return issue('Reaching the train would require a second bus on the previous day.');
      const gap=latest-secondLeaves/60000;
      if (gap<0) return issue('The second bus leaves '+duration(-gap)+' too late for the train. Find a departure by '+clock(latest)+' or a later train. Taking an earlier first bus alone won’t help.');
      railResult=' Reach the train gate at '+clock(gateBy/60000-gap)+(gap?
        ', '+duration(gap)+' before the deadline.':', right at the deadline. You have no extra time at the station.');
    }
    const last=connectBy/60000-ride-cross;
    if(last<0) return issue('This connection would require setting out the previous day. Check both buses.');
    spare=last-depart;
    if(spare<0)return issue('You’d miss the connection by '+duration(-spare)+'. Find a confirmed first bus leaving by '+clock(last)+' and check again.');
    connection=spare===0?' You reach the second stop at the deadline, with no extra time.':
      ' You reach the second stop '+duration(spare)+' before the deadline.';
  }
  const atStop=depart-early;
  const switchAt=atStop-toStop-reserve;
  if(switchAt<0)return issue('This switch would fall on the previous day. Check the first bus and the time to reach it.');
  const wait=startWait===undefined?null:switchAt-startWait/60000;
  const warning=wait===null?'':wait<0?' Your planned start is '+duration(-wait)+' past the switch time. Decide earlier or check another departure.':
    wait===0?' There’s no time to wait for a car.':' That gives you up to '+duration(wait)+' to wait for the car.';
  return {switchAt,atStop,wait,spare,message:'Leave the car pickup point by '+clock(switchAt)+
    '. Be at the first bus stop by '+clock(atStop)+'.'+warning+connection+railResult};
}
function attachBackup(byId,events){
  const stopFields=['firstBus','early','toStop','reserve','startWait','connectBy','ride','cross','secondLeaves','secondRide','stationWalk','gateBy'];
  const example={busKind:'direct',firstBus:'06:25',early:'10',toStop:'12',reserve:'5',startWait:'06:00'};
  const empty=()=>!byId('busKind').value&&stopFields.every(id=>!byId(id).value&&byId(id).validity.valid);
  let demo=false;
  function refreshBackup(){
    const blank=empty();
    if(blank)demo=false;
    const same=Object.entries(example).every(([key,val])=>byId(key).value===val);
    byId('busTry').disabled=!blank;
    byId('busNote').textContent=demo||same
      ? 'The example uses invented times. Clear the bus plan before entering your own details.'
      : blank ? 'Try a car pickup at 06:00 and a bus at 06:25. These are invented times.'
              : 'Clear the bus plan first if you want to load the example.';
    const values={kind:byId('busKind').value};
    byId('secondBus').hidden=!['change','rail'].includes(values.kind);
    byId('trainGate').hidden=values.kind!=='rail';
    for(const id of stopFields){
      const input=byId(id);
      if(id==='startWait'&&!input.value&&input.validity.valid)continue;
      values[id]=input.value&&input.validity.valid?input.valueAsNumber:NaN;
    }
    byId('busResult').textContent=(demo?'Example only. ':same?'These values match the example. ':'')+connectionPlan(values).message;
  }
  for(const id of stopFields)byId(id).addEventListener('input',refreshBackup);
  byId('busKind').addEventListener('change',()=>{
    for(const id of ['connectBy','ride','cross','secondLeaves','secondRide','stationWalk','gateBy'])byId(id).value='';
    refreshBackup();
  });
  byId('busTry').addEventListener('click',()=>{
    if(!empty()){refreshBackup();return;}
    for(const [id,value] of Object.entries(example))byId(id).value=value;
    demo=true;
    refreshBackup();
    byId('firstBus').focus();
  });
  byId('busClear').addEventListener('click',()=>{
    demo=false;
    for(const id of stopFields)byId(id).value='';
    byId('busKind').value='';
    refreshBackup();
    byId('busKind').focus();
  });
  byId('backupInputs').hidden=false;
  events.addEventListener('pageshow',refreshBackup);
  refreshBackup();
}
if (typeof module!=='undefined'&&module.exports&&typeof document==='undefined'){
  module.exports={connectionPlan,attachBackup,coachStep,attachCoach,returnStep,attachReturn};
} else {
  const byId = id => document.getElementById(id);
  const hints = {
    all: byId('advice').textContent,
    bus: 'Save the exact departure stop and confirm when the last bus leaves for Beijing.',
    driver: 'Confirm the pickup point, how long the car will wait and any extra charge for a lunch stop.',
    guide: 'Ask who will walk with you, what language they speak and where the guided portion ends.'
  };
  const choices = document.querySelectorAll('[data-pick]');
  document.querySelector('.switches').hidden = false;
  for (const button of choices) button.addEventListener('click', () => {
    const pick = button.dataset.pick;
    choices.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
    byId('advice').textContent = hints[pick];
  });
  const quotes = byId('quotes');
  const names = ['Bus', 'Private driver', 'Car with guide'];
  for (const name of names) {
    const row = document.createElement('div');
    row.className = 'quote';
    const title=document.createElement('b');
    title.textContent=name;
    row.append(title);
    for(const caption of ['Group quote','Group extras']){
      const label=document.createElement('label');
      label.textContent=caption;
      const input=document.createElement('input');
      Object.assign(input,{type:'number',min:'0',max:'10000000',step:'.01',placeholder:'—',inputMode:'decimal'});
      input.setAttribute('aria-label',name+' '+caption);
      label.append(input);
      row.append(label);
    }
    const cell=document.createElement('div'),amount=document.createElement('output');
    cell.textContent='Per person';
    amount.setAttribute('aria-label',name+' per person');
    amount.value='—';
    cell.append(amount);
    row.append(cell);
    quotes.append(row);
  }
  function splitCost(base, extras, n) {
    return (Math.round(base*100) + Math.round(extras*100)) / (100*n);
  }
  const defaultNote = byId('costnote').textContent;
  function calculate() {
    const group = byId('count');
    const validSize = group.value !== '' && group.validity.valid;
    let invalid = false;
    for (const row of quotes.children) {
      const inputs = [...row.querySelectorAll('input')];
      invalid ||= inputs.some(el => !el.validity.valid);
      const filled = validSize && inputs.every(e => e.value !== '' && e.validity.valid);
      const output = row.querySelector('output');
      output.value = filled ? byId('unit').value+' '+splitCost(...inputs.map(e=>e.valueAsNumber), group.valueAsNumber)
        .toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) : '—';
    }
    byId('costnote').textContent = !validSize ? 'Use a whole number of travelers from 1 to 99.' :
      invalid ? 'Use amounts from 0 to 10,000,000 with up to two decimal places.' : defaultNote;
  }
  function clearQuotes() {
    quotes.querySelectorAll('input').forEach(e => e.value = '');
    calculate();
  }
  byId('costs').hidden = false;
  quotes.addEventListener('input', calculate);
  byId('count').addEventListener('input', calculate);
  byId('unit').addEventListener('change', clearQuotes);
  byId('clear').addEventListener('click', clearQuotes);
  calculate();

  function openLinkedTopic(){
    const id=location.hash.slice(1);
    if(['pay-bus','group','backup','city-distance','rail','shuttle-ticket'].includes(id))byId(id).open=true;
  }
  window.addEventListener('hashchange',openLinkedTopic);
  openLinkedTopic();
  attachBackup(byId,window);
  attachCoach(byId,window);
  attachReturn(byId,window);
}
