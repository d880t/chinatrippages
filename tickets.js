'use strict';
(() => {
  const park = ['Admission', 'Shuttle to the wall', 'Ride up', 'Ride down', 'Shuttle back'];
  const city = ['Beijing to the park', 'Back to Beijing'];
  const itinerary = includeCity => includeCity ? [...park,...city] : park;
  const price = n => Number.isFinite(n) && n >= 0 && n <= 10000000 &&
    Math.abs(100*n-Math.round(100*n)) < .000001 ? Math.round(100*n) : null;
  function quote(base, rows, includeCity=false) {
    const missing = [], unpriced = [], skipped = [], unavailable = [];
    const start = price(base);
    if (start === null) missing.push('package price');
    let extras = 0;
    for (const [i,label] of itinerary(includeCity).entries()) {
      const row = rows[i] || {};
      const name = label.toLowerCase();
      if (row.state === 'covered') continue;
      if (i > 0 && row.state === 'skip') { skipped.push(name); continue; }
      if (row.state === 'unavailable') { unavailable.push(name); continue; }
      if (row.state === 'extra' || (i === 3 && row.state === 'different')) {
        if (row.amount === undefined) { unpriced.push(name); continue; }
        const amount = price(row.amount);
        if (amount !== null) { extras += amount; continue; }
      }
      missing.push(name);
    }
    const info = {includeCity,missing,unpriced,skipped,unavailable,extras};
    if (missing.length || unavailable.length) return info;
    if (unpriced.length) return {...info,subtotal:start+extras};
    return {...info,total:start+extras};
  }
  const money = n => (n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const list = names => names.join(', ');
  function summary(a,b) {
    if (a.includeCity !== b.includeCity) return 'Use the same starting point for both packages.';
    if (a.unavailable.length || b.unavailable.length)
      return 'A required part of the trip is unavailable. Find another way to cover it before comparing prices.';
    const different = itinerary(a.includeCity).map(name=>name.toLowerCase()).filter(
      name=>a.skipped.includes(name)!==b.skipped.includes(name));
    if (different.length) return 'Match both trips first. Only one skips the following · '+list(different)+
      '. If you won’t use a ride, choose “Not needed” on both sides and keep the full package price.';
    if (a.missing.length || b.missing.length)
      return 'Finish both checks to compare the same trip.';
    if (a.unpriced.length && b.unpriced.length)
      return 'Both packages still need prices. Finish one side to see how much room you have on the other.';
    if (a.unpriced.length || b.unpriced.length) {
      const [label, q, other, complete] = a.unpriced.length ? ['A',a,'B',b] : ['B',b,'A',a];
      const room = complete.total - q.subtotal;
      if (room < 0) return label+' is already '+money(-room)+' above '+other+' before the missing charges.';
      if (room === 0) return 'The totals tie only if all remaining charges for '+label+' are zero.';
      return 'To tie '+other+', the remaining charges for '+label+' must total '+money(room)+
        ' for the whole group. Below that, '+label+' costs less. Above it, '+other+' costs less.';
    }
    return a.total === b.total ? 'The group totals are equal.' :
      (a.total<b.total ? 'A':'B')+' costs '+money(Math.abs(a.total-b.total))+' less for the group.';
  }
  function compare(a,b) {
    function line(label,q) {
      const prefix = label+' · ';
      if (q.unavailable.length) return prefix+'Unavailable for this trip · '+list(q.unavailable)+'.';
      if (q.missing.length) return prefix+'Check '+list(q.missing)+'.';
      if (q.unpriced.length) return prefix+money(q.subtotal)+' so far. Still to price · '+list(q.unpriced)+'.';
      return prefix+money(q.total)+' total, including '+money(q.extras)+' in add-ons.';
    }
    return [line('A',a),line('B',b),summary(a,b)];
  }
  function example(){
    const seats = {state:'covered'};
    const skip = {state:'skip'};
    return [
      {base:160,rows:[{state:'extra'},{state:'extra'},skip,skip,seats,seats,seats]},
      {base:300,rows:[seats,seats,skip,skip,seats,seats,seats]}
    ];
  }
  const minute=n=>Number.isInteger(n) && n>=0 && n<1440;
  function clock(value) {
    if(typeof value!=='string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
    return Number(value.slice(0,2))*60+Number(value.slice(3));
  }
  function stamp(n){
    if(!minute(n)) throw RangeError('Time outside the same day');
    return [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');
  }
  // Both choices start at the entrance to the slide queue. A person
  // who has already joined may be unable to leave or need a different walk.
  function timing({now,meet,buffer,service,slideClose,after,otherClose,walk,onward,wait}) {
    if(![now,meet,buffer].every(minute)) return {error:'Enter both times and your reserve in whole minutes.'};
    if(meet<=now) return {error:'Use a meeting time later today. Overnight trips are outside this check.'};
    const target=meet-buffer;
    const result={service};
    if([otherClose,walk,onward].every(minute)){
      const byMeet=target-onward;
      const join=Math.min(otherClose,byMeet);
      const leave=join-walk;
      const limit=byMeet===otherClose?'Both limits apply.':byMeet<otherClose?
        'Your meeting time sets the limit.':'The other queue closes first.';
      result.backup={join,leave,margin:leave-now,limit};
    }
    if(service==='open' && [slideClose,after].every(minute)){
      const maxWait=target-after-now;
      result.slide={closed:now>slideClose,maxWait,margin:minute(wait)?maxWait-wait:null};
    }
    return result;
  }
  function timingLines(result){
    if(result.error) return [result.error,''];
    const {backup:b,slide:s}=result;
    let back='Check the other queue cutoff, time to reach it and time from there to your meeting point.';
    let slide='Check the slide queue cutoff and the time from boarding to your meeting point.';
    if(result.service!=='open') slide=result.service==='stopped'?
      'The slide is unavailable. Check the alternative below. There is no estimate for reopening.':
      'First confirm whether the slide is running.';
    if(b){
      if(b.margin<0) back='Even leaving now, the alternative falls short by '+(-b.margin)+' min. Ask staff for another way down. '+b.limit;
      else back='Leave the slide entrance by '+stamp(b.leave)+' to join the other queue by '+stamp(b.join)+'. '+
        (b.margin===0?'Leave now to keep that option.':'That gives you '+b.margin+' min to decide here.')+' '+b.limit;
    }
    if(s){
      if(s.closed) slide='The slide queue cutoff has passed.';
      else if(s.maxWait<0) slide='Even with no queue, the slide trip is '+(-s.maxWait)+' min too long.';
      else slide='If you join now, your slide wait must be '+s.maxWait+' min or less. '+
        (s.margin===null?'Check the wait with staff.':s.margin<0?'The stated wait is '+(-s.margin)+' min too long.':
          s.margin===0?'That uses all the time before your reserve.':'The stated wait leaves '+s.margin+' min beyond your reserve.');
    }
    return [back,slide];
  }
  function switchCost(coverage,charge,refund){
    const due=coverage==='covered'?0:coverage==='pay'?price(charge):null;
    const credit=price(refund);
    if(due===null) return 'Check whether your ticket works for the other ride and how much you must pay now.';
    const bill='Pay now for the group · '+money(due)+'. ';
    if(credit===null) return bill+'Refund unknown. The final cost change is still open.';
    const diff=due-credit;
    return bill+(diff===0?'No change in total after refund.':
      'After the separate refund, the group spends '+money(Math.abs(diff))+(diff>0?' more.':' less.'));
  }
  if (typeof module !== 'undefined' && module.exports && typeof document === 'undefined') {
    module.exports = {quote,compare,example,clock,timing,timingLines,switchCost};
    return;
  }
  const el = id => document.getElementById(id);
  const read = input => input.value !== '' && input.validity.valid ? input.valueAsNumber : NaN;
  const scope = el('bundleScope');
  const offers = ['A','B'].map(letter=>{
    const group = el('bundle'+letter);
    const base = group.querySelector('input');
    const fields = itinerary(true).map((name,i)=>{
      const wrapper = document.createElement('div');
      wrapper.className='bundle-row';
      const choice = document.createElement('select');
      choice.add(new Option('Check first',''));
      choice.add(new Option('Covered','covered'));
      choice.add(new Option('Extra cost','extra'));
      if(i===3) choice.add(new Option('Other ride only','different'));
      if(i>0) choice.add(new Option('Not needed','skip'));
      choice.add(new Option('Unavailable','unavailable'));
      const label = document.createElement('label');
      label.append(name,choice);
      const amount = base.cloneNode(false);
      amount.value='';
      const extra = document.createElement('label');
      extra.append(i===3?'Fare still due for this descent':name+' add-on',amount);
      extra.hidden=true;
      choice.addEventListener('change',()=>{
        amount.value='';
        refresh();
      });
      wrapper.append(label,extra);
      group.append(wrapper);
      return {choice,amount,extra,wrapper};
    });
    return {base,fields};
  });
  function refresh(){
    const includeCity = scope.value==='city';
    const quotes = offers.map(({base,fields})=> quote(read(base),fields.map(({choice,amount,extra,wrapper},i)=>{
      wrapper.hidden = i>=park.length && !includeCity;
      extra.hidden = !['extra','different'].includes(choice.value);
      const blank = amount.value==='' && !amount.validity.badInput;
      return {state:choice.value,amount:blank ? undefined : read(amount)};
    }),includeCity));
    const lines=compare(...quotes);
    for(const [i,id] of ['bundleATotal','bundleBTotal','bundleDiff'].entries()) el(id).textContent=lines[i];
    el('bundleRange').textContent=includeCity?'From Beijing and back · whole group':'At the park · travel from Beijing excluded';
  }
  function clearOffers(){
    el('bundleDemo').hidden=true;
    for(const {base,fields} of offers){
      base.value='';
      for (const {amount,choice} of fields) { amount.value='';choice.value=''; }
    }
    refresh();
  }
  el('bundleTry').addEventListener('click',()=>{
    scope.value='city';
    clearOffers();
    for (const [i,q] of example().entries()){
      offers[i].base.value=q.base;
      q.rows.forEach((r,index)=>{offers[i].fields[index].choice.value=r.state;});
    }
    el('bundleDemo').hidden=false;
    refresh();
  });
  scope.addEventListener('change',clearOffers);
  el('bundleClear').addEventListener('click',clearOffers);
  el('bundles').addEventListener('input',event=>{
    if(event.target.tagName==='INPUT') refresh();
  });
  el('bundles').hidden=false;
  refresh();
  const box=el('switch');
  function updateSwitch(){
    const fields={service:el('rideStatus').value};
    el('slideTimes').hidden=fields.service!=='open';
    for(const input of box.querySelectorAll('input[data-time]')){
      if(el('slideTimes').hidden && el('slideTimes').contains(input)) input.value='';
      fields[input.dataset.time]=input.type==='time'?clock(input.value):read(input);
    }
    const [back,slide]=timingLines(timing(fields));
    el('otherResult').textContent=back;
    el('slideResult').textContent=slide;
    const cover=el('rideCover').value;
    el('amountLabel').hidden=cover!=='pay';
    if(cover!=='pay') el('rideCharge').value='';
    el('changeCost').textContent=switchCost(cover,read(el('rideCharge')),read(el('rideRefund')));
  }
  el('switchClear').addEventListener('click',()=>{
    for(const field of box.querySelectorAll('input,select')) field.value='';
    updateSwitch();
  });
  box.addEventListener('input',updateSwitch);
  box.addEventListener('change',updateSwitch);
  box.hidden=false;
  updateSwitch();
  function openLinkedSection() {
    if (['#bundles','#switch'].includes(location.hash)) el(location.hash.slice(1)).open=true;
  }
  window.addEventListener('hashchange',openLinkedSection);
  openLinkedSection();
})();
