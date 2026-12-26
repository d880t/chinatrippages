// A single Beijing day. Each connection has its own deadline.
(function () {
  'use strict';
  const stops = ['train','out80','out24','back24','back80','gate'];
  const costs = ['exit','change','ride','visit','return','entry'];
  const labels = ['Train to H80','H80 to H24','Visit from the bus stop','H24 to H80','H80 to train gate'];
  const whole = n => Number.isInteger(n) && n >= 0 && n < 1440;
  function readTime(t) {
    return typeof t === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)
      ? Number(t.slice(0,2))*60 + Number(t.slice(-2)) : NaN;
  }
  function readMinutes(t) {
    return typeof t === 'string' && /^\d{1,4}$/.test(t) && whole(Number(t)) && Number(t)>0 ? Number(t) : NaN;
  }
  function plan(v) {
    if (v.trains !== 'both') return {issue:'Check that both trains call at Yanqihu on your travel date. Check the city station on each ticket too.'};
    if (v.source !== 'stop') return {issue:'Find the time to be at Mutianyu Great Wall for the H24 towards Yujiayuan. A departure from Huanghuazhen Lukou cannot give you that time.'};
    const gaps = [];
    for (let i=0; i<stops.length; i++) {
      const t=v[stops[i]];
      if (!whole(t)) return {issue:'Fill in all six times on one Beijing day.'};
      if (i>0) {
        const gap=t-v[stops[i-1]];
        if (gap<=0) return {issue:labels[i-1]+' needs a later end time on the same day. Check the order and AM or PM.'};
        gaps.push(gap);
      }
    }
    if (costs.some(k=>!whole(v[k]) || v[k]===0)) return {issue:'Enter a positive whole number of minutes for each allowance, including the time you want for your visit.'};
    const need = [v.exit,v.change,v.ride+v.visit,v.return,v.entry];
    const margins = gaps.map((g,i)=>g-need[i]);
    const low = Math.min(...margins);
    return {margins, available:gaps[2]-v.ride, low, tight:labels.filter((_,i)=>margins[i]===low),
      state:low<0?'short':low===0?'edge':'within'};
  }
  const minutes = n => n+' min';
  function describe(p) {
    if (p.issue) return {title:p.issue, lines:[], note:''};
    const title = {short:'This plan falls short.',edge:'No spare time at one or more steps.',within:'All five steps fit your estimates.'}[p.state];
    const lines = p.margins.map((m,i)=>labels[i]+' — '+(m===0?'no time to spare':m<0?minutes(-m)+' short':minutes(m)+' spare'));
    const visit = p.available>0 ? 'Your outbound H24 estimate leaves up to '+minutes(p.available)+' from getting off at the wall to being back at the stop.' :
      p.available===0 ? 'The ride would use the entire visit window.' : 'The ride alone runs '+minutes(-p.available)+' past the time you need to be back at the stop.';
    const tip = p.low<0 ? ' Recheck each short step. A shorter visit only changes the third one.' :
      ' Tightest step'+(p.tight.length===1?'':'s')+' — '+p.tight.join(', ')+'. Check a backup before leaving.';
    return {title,lines,note:visit+tip};
  }
  // The deadline comes from the two allowances alone, never from a pickup or a headway.
  function changeAtYujiayuan(arrival,late,cross) {
    const at=readTime(arrival);
    if (arrival!=='' && !whole(at)) return 'Enter the expected arrival at Yujiayuan on the day of travel.';
    if (![late,cross].every(v=>typeof v==='string' && /^\d{1,3}$/.test(v) && Number(v)<=180) || Number(cross)===0)
      return 'Enter 0 to 180 whole minutes for delay and 1 to 180 for changing buses.';
    const departure=readTime('16:00');
    const limit=departure-Number(late)-Number(cross);
    const digits=n=>String(n).padStart(2,'0');
    const deadline=digits(Math.floor(limit/60))+':'+digits(limit%60);
    if (arrival==='') return 'With your allowances, reach Yujiayuan by '+deadline+
      '. Ask when the H23 will reach the last stop. A pickup time alone cannot tell you. Confirm both buses and your train separately.';
    const gap=departure-at;
    const left=limit-at;
    const result=gap<=0 ? 'You would reach Yujiayuan '+(gap===0?'at departure time':minutes(-gap)+' after departure')+'. Choose another route.' :
      minutes(gap)+' before 16:00. After your allowances, '+(left>0 ? minutes(left)+' to spare.' :
        left===0 ? 'no time to spare. Check an earlier bus.' : minutes(-left)+' short. Check an earlier bus.');
    return result+' Your arrival deadline is '+deadline+'. Confirm both buses and your train separately.';
  }
  if (typeof module!=='undefined' && module.exports && typeof document==='undefined') {
    module.exports={plan,describe,readTime,readMinutes,changeAtYujiayuan};
    return;
  }
  const stopField=key=>document.getElementById('link-'+key);
  const updateChange=()=>{
    stopField('message').textContent=changeAtYujiayuan(stopField('arrive').value,stopField('late').value,stopField('cross').value);
  };
  stopField('check').addEventListener('input',updateChange);
  stopField('clear').addEventListener('click',()=>{
    stopField('arrive').value=stopField('late').value=stopField('cross').value='';
    updateChange();
    stopField('arrive').focus();
  });
  updateChange();
  stopField('check').hidden=false;
  const get = key=>document.getElementById('rail-'+key);
  const panel=get('panel'), result=get('result');
  function render() {
    const v = {trains:get('trains').value, source:get('source').value};
    for (const k of stops) v[k]=readTime(get(k).value);
    for (const k of costs) v[k]=readMinutes(get(k).value);
    const {title,lines,note}=describe(plan(v));
    result.replaceChildren();
    const add=(where,tag,s)=>{
      const node=document.createElement(tag);
      node.textContent=s;
      where.appendChild(node);
      return node;
    };
    add(result,'strong',title);
    if (lines.length) {
      const list=add(result,'ol','');
      lines.forEach(line=>add(list,'li',line));
      add(result,'p',note);
    }
  }
  panel.addEventListener('input',render);
  panel.addEventListener('change',render);
  get('reset').addEventListener('click',()=>{
    for(const key of ['trains','source',...stops,...costs]) get(key).value='';
    render();
    get('trains').focus();
  });
  const reveal=()=>{ if (location.hash==='#rail-plan') get('plan').open=true; };
  window.addEventListener('hashchange',reveal);
  render();
  panel.hidden=false;
  reveal();
})();
