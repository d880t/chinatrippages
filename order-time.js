/* A sit-down lunch before a fixed meeting. No travel times are inferred from the map. */
(() => {
  'use strict';
  const sample = {
    meet:'14:00', onward:'30', last:'13:00', eat:'20',
    quick:'15', slow:'30', door:'12:45', queue:'5'
  };
  const clocks = new Set(['meet','last','door']);
  const clock = n => [Math.floor(n/60), n%60].map(x=>String(x).padStart(2,'0')).join(':');
  function parse(k,v) {
    if (typeof v !== 'string') return NaN;
    if (clocks.has(k)) {
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)) return NaN;
      return Number(v.slice(0,2))*60 + Number(v.slice(3));
    }
    const min = k === 'queue' || k === 'onward' ? 0 : 1;
    return /^\d{1,4}$/.test(v) && +v >= min && +v < 1440 ? +v : NaN;
  }
  const morning = {...sample,meet:'11:00',onward:'15',door:'09:30',last:''};
  function plan(values) {
    const day = values.day === undefined ? '' : values.day;
    let opening = 0;
    if (day !== '') {
      const date = new Date(day+'T00:00:00Z');
      if (typeof day !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(day) ||
          !Number.isFinite(date.getTime()) || date.toISOString().slice(0,10)!==day)
        return {error:'Enter a valid Beijing visit date for LINES.'};
      opening = date.getUTCDay() === 6 ? 600 : 540;
    }
    const unknown = opening>0 && values.last==='';
    const a = {};
    let incomplete = false;
    for (const key of Object.keys(sample)) {
      if (key==='last' && unknown) { a.last = Infinity; continue; }
      if (values[key] === '') { incomplete = true; continue; }
      a[key] = parse(key,values[key]);
      if (!Number.isFinite(a[key])) return {error:'Check the times and use whole minutes within one day.'};
    }
    if (incomplete) return {error:'Fill in the times you’ve checked. Enter zero for a wait or onward journey only if you won’t need it.'};
    if (a.slow < a.quick) return {error:'The longer kitchen estimate must be at least as long as the shorter one.'};
    if (opening && !unknown && (a.last<opening || a.last>=1140))
      return {error:'The last order falls outside the listed hours. Verify the hours with LINES.'};
    const order = Math.max(a.door,opening) + a.queue;
    const closing = opening && a.meet-a.onward>1140;
    const leave = closing ? 1140 : a.meet-a.onward;
    if (opening && order>=1140) return {error:'You would reach the order point at or after the listed 19:00 close.'};
    const serve = leave - a.eat;
    if (order >= 1440 || leave < 0 || serve < 0)
      return {error:'These times don’t fit on one day. Check your meeting, travel and meal times.'};
    const limit = wait => {
      const kitchen = serve - wait;
      const by = Math.min(kitchen,a.last);
      return {wait,by,door:by-a.queue,spare:by-order,
        limit:kitchen===a.last ? 'both' : kitchen < a.last ? 'meeting' : 'last order'};
    };
    const hours = opening ? {opening,unknown,closing:!!closing,early:Math.max(0,opening-a.door)} : {};
    return {...hours,order,leave,serve,last:a.last,maxCook:serve-order,
      quick:limit(a.quick),slow:limit(a.slow)};
  }
  function describe(p) {
    if (p.error) return [p.error];
    const {order,leave,serve,last,maxCook,quick,slow}=p;
    const same=quick.wait===slow.wait;
    const headline=order>last ? 'You’d miss last orders.' :
      quick.spare<0 ? (same ? 'That kitchen time would make you late.' : 'Even the shorter wait would make you late.') :
      slow.spare<0 ? 'Only the shorter kitchen estimate fits.' :
      slow.spare===0 ? 'It fits, with no spare time at the limit.' :
      same ? 'The time you entered fits.' : 'Both kitchen estimates fit.';
    const lines=[headline,'You’d be ready to order at '+clock(order)+'. Leave the table by '+clock(leave)+'.'];
    if (p.opening) {
      lines.unshift('LINES · Listed hours '+clock(p.opening)+'–19:00. '+
        (p.early?'Allow '+p.early+' min before opening. ':'')+
        (p.unknown?'Time budget only. Last orders unknown. ':'')+
        'Confirm kitchen service and seating.');
      if (p.closing) lines.push('Leave by the listed 19:00 close even if your ride is later.');
    }
    if (maxCook>0 && order<=last) lines.push('Ask for the last dish by '+clock(serve)+'. That gives the kitchen up to '+maxCook+' min.');
    for (const t of same ? [quick] : [quick,slow]) {
      const name=t.wait+' min in the kitchen · ';
      if (p.opening && t.door<p.opening) {
        lines.push(name+'The listed opening is too late. You’d be '+(-t.spare)+' min short with these plans.');
        continue;
      }
      if (t.door<0) {
        lines.push(name+'There’s no start time on this date that leaves enough time.');
        continue;
      }
      const why=t.limit==='both' ? 'Both deadlines apply.' : t.limit==='meeting' ? (p.closing?'The listed close sets the limit.':'Your meeting sets the limit.') : 'Last orders set the limit.';
      const room=t.spare<0 ? -t.spare+' min short.' : t.spare===0 ? 'No time to spare.' : t.spare+' min to spare before ordering.';
      lines.push(name+'Reach the door by '+clock(t.door)+' and order by '+clock(t.by)+'. '+room+' '+why);
    }
    return lines;
  }
  function mount(doc) {
    const el=k=>doc.getElementById('order-'+k);
    const day=doc.getElementById('lines-day');
    const demo=doc.getElementById('lines-example');
    const keys=Object.keys(sample);
    function draw(){
      const values={};
      for(const k of keys)values[k]=el(k).validity.valid?el(k).value:'?';
      values.day=day.validity.valid?day.value:'?';
      const blank=!values.day && keys.every(k=>values[k]==='');
      demo.disabled=el('example').disabled=!blank;
      const lines=describe(plan(values));
      el('result').replaceChildren(...lines.map((s,i)=>{
        const node=doc.createElement(i?'p':'strong');
        node.textContent=s;
        return node;
      }));
      if (blank) el('mode').textContent='Your entries stay on this page.';
    }
    function fill(example){
      const saturday=example==='saturday';
      day.value=saturday?'2026-12-19':'';
      for(const k of keys)el(k).value=saturday?morning[k]:example?sample[k]:'';
      if(saturday) el('mode').textContent='Example only. Try 18 December instead of 19 December to compare Friday.';
      else if(example) el('mode').textContent='Fictional lunch. Clear the example before using your own times.';
      draw();
      el('meet').focus();
    }
    day.addEventListener('input',draw);
    demo.addEventListener('click',()=>fill('saturday'));
    el('example').addEventListener('click',()=>fill(true));
    el('clear').addEventListener('click',()=>fill(false));
    for(const k of keys)el(k).addEventListener('input',draw);
    draw();
    el('plan').hidden=false;
  }
  function breakfast(full,half) {
    const valid=x=>typeof x==='string' && /^(?:0|[1-9]\d?)$/.test(x);
    if(!valid(full)||!valid(half)) return null;
    return Number(full)*168+Number(half)*84;
  }
  function mountBreakfast(doc) {
    const el=k=>doc.getElementById('extra-'+k);
    if(!el('plan'))return;
    function draw() {
      const full=el('full').value, half=el('half').value;
      const sum=breakfast(full,half);
      el('total').textContent=sum===null ? 'Use whole numbers from 0 to 99 in both boxes.' :
        sum===0 ? 'No paid extras selected. Check your room rate.' :
        'CNY '+sum+' in extra breakfasts if available. '+full+' at CNY 168 and '+half+' at CNY 84.';
    }
    function fill(n) {
      el('full').value=n;
      el('half').value='1';
      draw();
    }
    for(const k of ['full','half'])el(k).addEventListener('input',draw);
    el('example').addEventListener('click',()=>fill('0'));
    el('reset').addEventListener('click',()=>fill('2'));
    draw();
    el('plan').hidden=false;
  }
  if (typeof module!=='undefined' && module.exports) module.exports={sample,parse,plan,describe,mount,breakfast,mountBreakfast};
  else {mount(document);mountBreakfast(document);}
})();
