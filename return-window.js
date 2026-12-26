'use strict';
// One Beijing calendar day. Clocks and durations are whole minutes.
// No default times, station inference, network requests or persisted trip data.
(() => {
  const clock = n => Number.isInteger(n) && n >= 0 && n < 1440;
  const positive = n => clock(n) && n > 0;
  const at = n => [Math.floor(n/60), n%60].map(x=>String(x).padStart(2,'0')).join(':');
  const duration = n => n + (n === 1 ? ' minute' : ' minutes');
  const problem = message => ({ok:false,message});
  function plan(v) {
    if (v.scope === 'origin') return problem('Both routes start elsewhere. Ask when the H24 will reach Mutianyu Great Wall and when to be at Huairou Beidajie for the 916 Express.');
    if (v.scope !== 'stops') return problem('Check both boarding stops for the same day first. Ask for times at the two stops above.');
    if (![v.first,v.last].every(clock)) return problem('Enter both ends of the H24 window at Mutianyu Great Wall.');
    if (v.first>v.last) return problem('The end of the H24 window comes before the start. Check the order and use one day.');
    if (!clock(v.approach) || !clock(v.early)) return problem('Add the time to reach the H24 stop and how early you want to be there. Enter 0 if you are already there.');
    if (!positive(v.ride) || !positive(v.change)) return problem('Allow at least one whole minute each for the ride and the change of platforms. Include delays and the crossing.');
    if (!clock(v.by)) return problem('Check when you need to be at the 916 Express stop at Huairou Beidajie.');
    const later = v.later !== undefined;
    if (later && (!clock(v.later) || v.later<=v.by)) return problem('The second 916 Express deadline must be later on the same day. Clear it if you have only one.');
    const ready = v.first-v.early;
    const leave = ready-v.approach;
    if (leave<0) return problem('This start would be on the previous day. Check the H24 window and the time to reach it.');
    const total=v.ride+v.change;
    const from=v.first+total, to=v.last+total;
    if (!clock(to)) return problem('The change could run past midnight. This check covers one day only.');
    if (typeof v.city!=='boolean') return problem('Choose whether to check a deadline in Beijing.');
    const city=v.city;
    if (city) {
      if (!clock(v.target)||!clock(v.onward)||!clock(v.hub)||(later&&!clock(v.hubLater)))
        return problem('Add a deadline, time from Dongzhimen and a late arrival estimate for each bus. Or turn off the city check.');
      if (v.hub<=v.by||(later&&v.hubLater<=v.later))
        return problem('For each bus the arrival at Dongzhimen must be after its deadline at Huairou Beidajie.');
      if (!clock(v.hub+v.onward)||(later&&!clock(v.hubLater+v.onward)))
        return problem('The trip beyond Dongzhimen could run into the next day. Use one day only.');
    }
    function option(by,hub) {
      const best=by-from, spare=by-to, cut=by-total;
      const end=city?hub+v.onward:null;
      const margin=city?v.target-end:null;
      const state=best<0?'miss':spare<0?'split':spare===0?'edge':'within';
      const fits=spare>=0&&(!city||margin>=0);
      const tight=fits&&(spare===0||margin===0);
      return {by,best,spare,cut,end,margin,state,fits,tight};
    }
    const trips=[option(v.by,v.hub)];
    if(later)trips.push(option(v.later,v.hubLater));
    return {ok:true,first:v.first,last:v.last,early:v.early,ready,leave,from,to,trips};
  }
  function describe(trip) {
    let change;
    if(trip.state==='miss')change='Even the early end misses the change by '+duration(-trip.best)+'.';
    else if(trip.state==='split')change='You would need to board the H24 by '+at(trip.cut)+'. The late end misses the change by '+duration(-trip.spare)+'.';
    else if(trip.state==='edge')change='The late end leaves no time to spare at the change.';
    else change='At the late end you still have '+duration(trip.spare)+' to spare at the change.';
    let city='Arrival beyond Huairou has not been checked.';
    if (trip.margin!==null) {
      if (trip.state==='miss') city='This connection is out of reach on your estimates.';
      else city='If you board, your late estimate at the destination is '+at(trip.end)+
        (trip.margin<0?' — '+duration(-trip.margin)+' past your deadline.':
         trip.margin===0?' — right at the deadline.':' — '+duration(trip.margin)+' before your deadline.');
    }
    let label;
    if(trip.state==='miss')label='Misses the change';
    else if(trip.margin!==null&&trip.margin<0) label='City plan runs late';
    else if(trip.state==='split')label='Only part of the window fits';
    else if(trip.tight)label='Fits with no cushion';
    else label='Fits your estimates';
    return {label,change,city};
  }
  function advice(p) {
    const [a,b]=p.trips;
    const noMargin=p.early===0?' You have left no time to wait before the earliest H24.':'';
    if(!b)return 'You entered one 916 Express. Check another way back in case you miss it.'+noMargin;
    if(!b.fits)return 'The later bus does not cover the full plan. Check another way back before heading up.'+noMargin;
    if(b.tight)return 'The later option has no spare time at one or both deadlines. Allow more time or check another ride.'+noMargin;
    if(!a.fits)return 'Only the later option covers the whole window. There is no further backup here.'+noMargin;
    return 'Both options cover the window you entered. If you miss the H24 itself, check another way to Huairou.'+noMargin;
  }
  function readTime(s) {
    return typeof s==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):NaN;
  }
  function readSpan(s) {
    return typeof s==='string'&&/^\d{1,4}$/.test(s)&&clock(Number(s))?Number(s):NaN;
  }
  if(typeof module!=='undefined'&&module.exports&&typeof document==='undefined') {
    module.exports={plan,describe,advice,at,readTime,readSpan};return;
  }
  const el = id=>document.getElementById('window-'+id);
  const inputs=['first','last','approach','early','ride','change','by','later','hub','hubLater','onward','target'];
  const durationFields=['approach','early','ride','change','onward'];
  function refresh() {
    const city=el('city').checked;
    const scope=el('scope').value;
    const values={scope,city};
    for (const field of inputs) {
      const input=el(field);
      if(field==='later' && input.value===''&&!input.validity.badInput)continue;
      values[field]=durationFields.includes(field)?readSpan(input.value):readTime(input.value);
    }
    el('details').hidden=scope!=='stops';
    el('beyond').hidden=!city;
    el('hubLaterRow').hidden=values.later===undefined;
    const p=plan(values);
    const result=el('result');
    result.replaceChildren();
    function append(parent,tag,text,cl) {
      const node=document.createElement(tag);
      if(cl)node.className=cl;
      if(text)node.textContent=text;
      parent.append(node);return node;
    }
    if(!p.ok){append(result,'p',p.message);return;}
    const route=append(result,'ol','','window-itinerary');
    const pair=(a,b)=>a===b?at(a):at(a)+'–'+at(b);
    for (const [t,label] of [[at(p.leave),'Set out for the H24 stop'],[at(p.ready),'Be waiting at Mutianyu Great Wall'],
      [pair(p.from,p.to),'Reach the 916 Express platform at Huairou Beidajie']]) {
      const row=append(route,'li');
      append(row,'b',t);append(row,'span',label);
    }
    for(const [i,t] of p.trips.entries()){
      const d=describe(t);
      const box=append(result,'div','',t.fits&&!t.tight?'window-card':'window-card watch');
      append(box,'span',(i?'Later bus':'First choice')+' · be there by '+at(t.by),'section');
      append(box,'strong',d.label);
      append(box,'p',d.change);
      if(d.city)append(box,'p',d.city);
    }
    append(result,'p',advice(p),'window-advice');
  }
  el('panel').hidden=false;
  for(const id of [...inputs,'city','scope']) {
    const field=el(id);
    field.addEventListener(id==='scope'||id==='city'?'change':'input',()=>{
      // An onward arrival estimate belongs to one specific connection.
      if(id==='by')el('hub').value='';
      if(id==='later')el('hubLater').value='';
      refresh();
    });
  }
  el('reset').addEventListener('click',()=>{
    for(const id of inputs)el(id).value='';
    el('city').checked=false;
    el('scope').value='';
    refresh();
    el('scope').focus();
  });
  refresh();
})();
