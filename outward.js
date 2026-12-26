// Local minutes, one day. Intersect the change and visit constraints before considering one bus.
(() => {
  'use strict';
  const example = Object.freeze({early:'07:55',late:'08:05',change:'10',ride:'40',visit:'180',
    back:'12:00',first:'08:10',last:'08:30',basis:'stop'});
  const times = ['early','late','back','first','last'];
  const clock = n => [Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':');
  const range = (lo,hi) => lo===hi ? clock(lo) : clock(lo)+' to '+clock(hi);
  const minutes = n => n+(n===1?' minute':' minutes');
  const read = (key,x) => {
    if(typeof x!=='string') return NaN;
    if(times.includes(key)) return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x) ?
      Number(x.slice(0,2))*60+Number(x.slice(3)) : NaN;
    return /^\d{1,4}$/.test(x)&&Number(x)>0&&Number(x)<1440 ? Number(x) : NaN;
  };

  function plan(v) {
    const fail = summary => ({status:'incomplete',summary,details:[]});
    const [early,late,change,ride,visit,back] = ['early','late','change','ride','visit','back'].map(k=>read(k,v[k]));
    if(!Number.isFinite(early+late)||early>late) return fail('Enter the earlier and later arrival of the same 916 Express at Huairou Beidajie, in that order.');
    if(!Number.isFinite(change+ride+visit)) return fail('Allow at least one whole minute each for the change, the H24 ride and your visit.');
    if(!Number.isFinite(back)) return fail('Enter the time you need to be back at the Great Wall stop, ready for the return ride.');
    const best=early+change, cautious=late+change, cut=back-visit-ride;
    if(cautious>=1440) return fail('The change could run into tomorrow. Use times within one day.');
    if(cut<0) return fail('The ride and visit would have to start yesterday. Check the return deadline and durations.');
    const details=[
      ['Ready at the H24 stop',range(best,cautious)],
      ['Last departure that leaves enough time',clock(cut)]
    ];
    const reply = (status,summary,more={})=>({status,summary,details,best,cautious,cut,...more});
    if(best>cut) return reply('impossible','Even with the early arrival, you are '+minutes(best-cut)+' short. Recheck your visit length or choose a different connection.');
    const comparison = (lo,hi) => lo===hi ? clock(lo)+' only. No time to spare.' : range(lo,hi);
    const available = cautious<=cut;
    const ready = available ? comparison(cautious,cut) : 'No time fits after the later arrival.';
    if(v.basis==='origin') {
      details.push(['If the Express arrives early',comparison(best,cut)],['If it arrives late',ready]);
      return reply('origin','A departure at Yujiayuan cannot tell you when to change. Ask when that H24 will leave Huairou Beidajie.');
    }
    if(v.basis==='unknown') {
      details.push(['If the Express arrives early',comparison(best,cut)],['If it arrives late',ready]);
      return reply('ask','These are times that could work for you. Ask whether a bus actually leaves in that interval.');
    }
    if(v.basis!=='stop') return fail('Choose which stop the H24 times refer to.');
    const first=read('first',v.first), last=read('last',v.last);
    if(!Number.isFinite(first+last)||first>last) return fail('Enter both departure estimates for one H24 at Huairou Beidajie, earlier first.');
    const end=Math.min(last,cut);
    const possible=Math.max(first,best), robust=Math.max(first,cautious);
    if(possible>end) {
      if(last<best) return reply('miss','Even the latest departure is '+minutes(best-last)+' before you could be ready. Ask about a later bus.');
      return reply('short','Even the earliest departure leaves you '+minutes(first-cut)+' short. Ask about an earlier bus or change your visit.');
    }
    const all=first>=cautious&&last<=cut;
    const limits={possible,end,robust:robust<=end?robust:null,all};
    details.push(['If the Express arrives early',comparison(possible,end)],
      ['If it arrives late',robust<=end ? comparison(robust,end) : 'None of these departures fits.']);
    if(all) {
      const free=Math.min(first-cautious,cut-last);
      return reply(free?'fits':'edge',free?'Every combination fits your estimates. The smaller margin is '+minutes(free)+'.':
        'Every combination fits, but at least one leaves no time to spare.',limits);
    }
    if(first<cautious) details.push(['At '+clock(first),'A late Express would leave you '+minutes(cautious-first)+' short at the change.']);
    if(last>cut) details.push(['At '+clock(last),'You would be '+minutes(last-cut)+' short of the time you set aside for the trip to the wall and the visit.']);
    return reply(robust<=end?'partial':'early',robust<=end ?
      'Only part of the H24 range works. Confirm the departure before you rely on this connection.':
      'You need the Express to arrive earlier. A late arrival leaves no workable departure in this range.',limits);
  }

  if(typeof document==='undefined') {
    if(typeof module!=='undefined')module.exports={plan,example,clock,read};
    return;
  }
  const el = key=>document.getElementById('out-'+key);
  const keys=Object.keys(example);
  function update() {
    const v=Object.fromEntries(keys.map(k=>[k,el(k).value]));
    el('range').hidden=v.basis!=='stop';
    const p=plan(v);
    el('summary').textContent=p.summary;
    el('result').dataset.state=p.status;
    const list=el('steps');
    list.replaceChildren();
    for(const [label,value] of p.details) {
      const term=document.createElement('dt'),desc=document.createElement('dd');
      term.textContent=label;desc.textContent=value;
      list.append(term,desc);
    }
    list.hidden=!p.details.length;
  }
  function put(values) {
    el('practice').hidden=values!==example;
    for(const key of keys)el(key).value=values[key]||'';
    update();
  }
  el('clear').addEventListener('click',()=>put({basis:'unknown'}));
  el('demo').addEventListener('click',()=>put(example));
  for(const k of keys)el(k).addEventListener(k==='basis'?'change':'input',()=>{
    if(k==='basis') el('first').value=el('last').value='';
    update();
  });
  el('plan').hidden=false;
  update();
})();
