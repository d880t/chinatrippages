/* Same-day admission windows. All times are Beijing local. No requests or stored inputs. */
(() => {
  'use strict';
  const example={
    wArrive:'08:00',wOpen:'08:00',wLast:'13:00',wOut:'16:00',wStay:'150',wAcross:'135',wHome:'95',
    pArrive:'09:00',pOpen:'09:00',pLast:'12:30',pOut:'16:00',pStay:'90',pAcross:'105',pHome:'45',
    finish:'16:30'
  };
  function parse(s,minutes,zero) {
    if (typeof s!=='string') return NaN;
    if (minutes) return /^\d{1,4}$/.test(s) && +s<1440 && +s>=(zero?0:1) ? +s : NaN;
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s)) return NaN;
    return +s.slice(0,2)*60 + +s.slice(3);
  }
  function order(a,b,finish) {
    const start=Math.max(a.Arrive,a.Open);
    const end=start+a.Stay;
    const arr=end+a.Across;
    const next=Math.max(arr,b.Open);
    const exit=next+b.Stay;
    const home=exit+b.Home;
    const constraints=[
      [a.Last-start,a.name+' entry',start,a.Last],
      [a.Out-end,a.name+' exit',end,a.Out],
      [b.Last-next,b.name+' entry',next,b.Last],
      [b.Out-exit,b.name+' exit',exit,b.Out],
      [finish-home,'final arrival',home,finish]
    ];
    const missed=constraints.find(x=>x[0]<0);
    if (missed) return {ok:false,missed};
    // Work back from each of the three deadlines at the second stop.
    const latest=Math.min(b.Last,b.Out-b.Stay,finish-b.Home-b.Stay);
    const cap=latest-end;
    return {ok:true,start,end,arr,next,exit,home,cap,spare:cap-a.Across,
            wait:next-arr,latest,firstWait:start-a.Arrive,homeSpare:finish-home};
  }
  function calculate(raw) {
    const sites={w:{name:'Wall'},p:{name:'Palace'}};
    let missing=false;
    for (const k of Object.keys(example)) {
      const val=raw[k],name=k.slice(1);
      if (val===undefined || val==='') { missing=true; continue; }
      const value=parse(val,['Stay','Across','Home'].includes(name),name==='Home');
      if (!Number.isFinite(value)) return {state:'invalid'};
      if (k!=='finish') sites[k[0]][name]=value;
    }
    if (missing) return {state:'missing'};
    for (const s of Object.values(sites)) {
      if (s.Open>s.Last || s.Last>s.Out) return {state:'window',name:s.name};
      if (s.Open+s.Stay>s.Out) return {state:'short',name:s.name};
    }
    const deadline=parse(raw.finish,false);
    return {state:'ok',wall:order(sites.w,sites.p,deadline),palace:order(sites.p,sites.w,deadline)};
  }
  const clock=t=>t>=1440?'after the end of the day':String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  function describe(value) {
    if (value.state==='missing') return ['Fill in both stops and the final deadline to compare the two orders.'];
    if (value.state==='invalid') return ['Use times on one day and whole minutes below 1,440. Only the final journeys can take zero minutes.'];
    if (value.state==='window') return [value.name+' times are out of order. Check first entry, last entry and the time you must be out.'];
    if (value.state==='short') return [value.name+' visit alone takes longer than the time from first entry to closing. Neither order fits.'];
    function line(v,label) {
      if (!v.ok) {
        const [slack,part,at,limit]=v.missed;
        return label+' first. First missed deadline is '+part.toLowerCase()+' at '+clock(limit)+'. Your plan reaches it '+(at>=1440?'after midnight':'at '+clock(at))+', '+(-slack)+' min late.';
      }
      return label+' first. '+(v.firstWait?'Wait '+v.firstWait+' min before entry. ':'')+
        'Visit from '+clock(v.start)+' to '+clock(v.end)+'. Reach the second gate at '+clock(v.arr)+'. '+
        (v.wait?'Wait '+v.wait+' min. ':'')+'Enter at '+clock(v.next)+' and leave at '+clock(v.exit)+
        '. Arrive at your final stop at '+clock(v.home)+' ('+v.homeSpare+' min left). '+
        'Your transfer can take up to '+v.cap+' min, including the walks at both ends. '+
        (v.spare?'That allows '+v.spare+' extra min in transit.':'There is no time to spare in transit.');
    }
    const {wall,palace}=value;
    const headline=wall.ok?(palace.ok?'Both orders fit the times you entered.':'Only the wall first fits these times.'):
      (palace.ok?'Only the palace first fits these times.':'Neither order fits these times.');
    return [headline,line(wall,'Wall'),line(palace,'Palace')];
  }
  function mount(doc) {
    const byId=id=>doc.getElementById(id);
    const box=byId('twoPlan');
    const controls=Array.from(box.querySelectorAll('[data-stop]'));
    const demo=byId('twoDemo');
    let practice=false;
    function show() {
      const v={};
      for (const f of controls) v[f.dataset.stop]=f.validity.valid?f.value:'?';
      const populated=Object.values(v).some(s=>s!=='');
      if (!populated) practice=false;
      demo.disabled=populated;
      byId('twoMode').textContent=practice?'Fictional example. Clear both stops before entering your trip.':'Use your own confirmed times for one Beijing date.';
      byId('twoResult').replaceChildren(...describe(calculate(v)).map((s,i)=>{
        const el=doc.createElement(i?'p':'strong');
        el.textContent=s;
        return el;
      }));
    }
    function fill(isDemo) {
      practice=isDemo;
      for (const f of controls) f.value=isDemo?example[f.dataset.stop]:'';
      show();
      controls[0].focus();
    }
    demo.addEventListener('click',()=>{if (!demo.disabled) fill(true);});
    byId('twoClear').addEventListener('click',()=>fill(false));
    box.addEventListener('input',show);
    box.addEventListener('change',show);
    show();
    box.hidden=false;
  }
  if (typeof module!=='undefined') module.exports={example,calculate,order,describe,mount};
  if (typeof document!=='undefined') mount(document);
})();
