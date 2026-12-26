// Compare the two ends of a tour with a published departure. Beijing local time throughout.
(() => {
  'use strict';
  const example = Object.freeze({days:'same', land:'06:00', fly:'17:00', exit:'45', lead:'90',
    out:'15', back:'0', meet:'07:30', go:'07:45', length:'480'});
  const names = Object.keys(example);
  const day = 1440;
  const minute = v => typeof v==='string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)
    ? Number(v.slice(0,2))*60+Number(v.slice(3)) : NaN;
  const span = (v,min) => typeof v==='string' && /^\d{1,4}$/.test(v) && Number(v)>=min &&
    Number(v)<day ? Number(v) : NaN;
  const pad = n => String(n).padStart(2,'0');
  const clock = t => 'Day '+(1+Math.floor(t/day))+', '+pad(Math.floor(t%day/60))+':'+pad(t%60);
  const mins = n => n===1 ? '1 minute' : n+' minutes';
  const margin = n => n<0 ? mins(-n)+' late' : n===0 ? 'Right at the deadline' : mins(n)+' early';

  function plan(v) {
    const unknown = summary => ({status:'incomplete',summary,arrival:'',returning:'',window:''});
    const offset = v.days==='second' ? day : 0;
    const land = minute(v.land), fly = minute(v.fly)+(v.days==='same'?0:day);
    const go = minute(v.go)+offset, meet = minute(v.meet)+offset;
    const exit = span(v.exit,1), lead = span(v.lead,1);
    const out = span(v.out,0), back = span(v.back,0), length = span(v.length,1);
    if (!['same','first','second'].includes(v.days) || !Number.isFinite(land+fly))
      return unknown('Choose the days and enter both flight times.');
    if (land>=fly) return unknown('Check the departure day. The next flight must leave after you land.');
    if (!Number.isFinite(exit+lead)) return unknown('Enter both airport allowances in whole minutes above zero.');
    if (!Number.isFinite(out+back)) return unknown('Add both transfers in whole minutes. Use 0 only if no transfer is needed.');
    if (!Number.isFinite(meet+go+length)) return unknown('Add the meeting deadline, departure time and tour length in whole minutes.');
    if (meet>go) return unknown('The meeting deadline must be at or before departure on the tour day.');
    const finish = go+length;
    if (finish>=offset+day) return unknown('This check covers tours that finish on the day they start.');
    const ready = land+exit+out, due = fly-lead, terminal = finish+back;
    if (due<=land || ready>=fly) return { ...unknown('The airport or transfer times leave no usable time for this tour.'),status:'airport' };
    const early = meet-ready, spare = due-terminal;
    const status = early<0 && spare<0 ? 'both' : early<0 ? 'out' : spare<0 ? 'back' :
      early===0 || spare===0 ? 'edge' : 'fits';
    const summary = {
      both:'You would miss both deadlines.',
      out:'You would miss the meeting deadline.',
      back:'You would get back to the airport too late.',
      edge:'The times just meet a deadline. There is no margin on that leg.',
      fits:'Both deadlines fit the times you entered.'
    }[status];
    const arrival = 'Reach the meeting point at '+clock(ready)+' · '+margin(early)+'.';
    const returning = 'Tour ends at '+clock(finish)+'. Reach the terminal at '+clock(terminal)+
      ' · '+margin(spare)+'. Your deadline is '+clock(due)+'.';
    // Hold tour length, check-in lead, day and transfer estimates constant.
    const before = go-meet;
    const first = Math.max(ready,offset)+before;
    const last = Math.min(due-back,offset+day-1)-length;
    const window = last<first ?
      'Moving the start alone won’t work. Even the earliest possible start would leave you at least '+mins(first-last)+' short.' :
      (first===last ? 'Only one departure time fits · '+clock(first)+'.' :
        'Departure times that fit · '+clock(first)+' to '+clock(last).split(', ')[1]+'.')+
      ' This keeps the same tour length, transfers and '+mins(before)+' between check-in and departure.';
    return {status,summary,arrival,returning,window,early,spare,ready,finish,terminal,due,first,last};
  }

  function mount(get) {
    const inputs=names.map(get);
    let demo=false;
    const read=()=>Object.fromEntries(inputs.map((f,i)=>[names[i],f.validity.valid?f.value:'!']));
    function update() {
      const r=plan(read());
      get('result').dataset.state=r.status;
      for (const name of ['summary','arrival','returning','window']) get(name).textContent=r[name];
    }
    function apply(values) {
      inputs.forEach((el,i)=>{ el.value=values[names[i]] || ''; });
      update();
    }
    inputs.forEach(el=>el.addEventListener('input',()=>{
      if (demo) get('note').textContent='Edited example. Replace every fictional time and allowance before using the result.';
      if (el===get('days')) {
        get('meet').value='';
        get('go').value='';
        get('note').textContent=(demo?'Edited example. ':'')+'Tour day changed. Enter both meeting and departure times again.';
      }
      update();
    }));
    get('demo').addEventListener('click',()=>{
      if (inputs.some(el=>el.value!=='' || !el.validity.valid)) {
        get('note').textContent=(demo?'Fictional times may still be in use. ':'')+'Clear this check before loading the example.';
        return;
      }
      demo=true;
      get('note').textContent='Fictional example · Try moving check-in to 07:10 and departure to 07:25.';
      apply(example);
    });
    get('clear').addEventListener('click',()=>{
      demo=false;
      get('note').textContent='';
      apply({});
      get('days').focus();
    });
    update();
    get('tool').hidden=false;
  }
  // The morning PEK offer closes when full. Desk opening is not a meeting deadline.
  const pekExample=Object.freeze({days:'same',land:'05:20',fly:'15:10',exit:'60',extra:'0',delay:'0'});
  function express(v) {
    const landing=minute(v.land), depart=minute(v.fly)+(v.days==='same'?0:day);
    const transfer=span(v.exit,1), extra=span(v.extra,0), delay=span(v.delay,0);
    const incomplete=summary=>({status:'incomplete',summary,desk:'',back:'',advice:''});
    if (!['same','first','second'].includes(v.days) || !Number.isFinite(landing+depart))
      return incomplete('Choose your days and enter both flight times at PEK.');
    if (depart<=landing) return incomplete('Check the flight days. Departure must follow landing.');
    if (!Number.isFinite(transfer+extra+delay))
      return incomplete('Enter whole minutes for all three allowances. Allow time to reach the desk.');
    const tour=v.days==='second'?day:0;
    const ready=landing+transfer, opens=tour+390, go=tour+450;
    const due=depart-180-extra, expected=tour+780+delay;
    const between=depart-landing, spare=due-expected;
    const tooShort=between<=480, missed=ready>=go;
    const status=tooShort?'short':missed?'late':spare<0?'back':spare===0?'edge':ready>opens?'queue':'check';
    const summary={
      short:'The offer calls for more than eight hours between flights.',
      late:'You would reach the desk too late for the 07:30 departure.',
      back:'We’d skip this tour. You would miss your airport target by '+mins(Math.abs(spare))+'.',
      edge:'The return leaves no margin beyond the allowances you entered.',
      queue:'You would reach the desk after sign-up begins. It may already be full.',
      check:'There is time on paper. Check the seats and return plan at the desk.'
    }[status];
    const desk='At the T3 desk by '+clock(ready)+'. '+(missed?'The coach is due to leave at '+clock(go)+'.':
      ready===opens?'That is when sign-up is due to start.':
      ready<opens?mins(opens-ready)+' before the expected start of registration.':
      mins(ready-opens)+' after sign-up starts. Only '+mins(go-ready)+' until departure.');
    const cutoff=due<landing?'Your return target falls before you land.':'Your airport target is '+clock(due)+'.';
    const back=cutoff+' With a 13:00 return and your allowance, plan for '+clock(expected)+
      (spare<0?' · '+mins(-spare)+' short.':spare===0?' · No time to spare.':' · '+mins(spare)+' to spare.');
    const advice='Allow at least three hours at the airport. Seats, permission to enter and actual travel times are unconfirmed.';
    return {status,summary,desk,back,advice,ready,opens,go,expected,due,between,spare};
  }

  function mountExpress(get,doc) {
    const keys=Object.keys(pekExample);
    const fields=keys.map(get);
    let demo=false;
    function draw(){
      const values=Object.fromEntries(fields.map((el,i)=>[keys[i],el.validity.valid?el.value:'?']));
      const p=express(values);
      get('result').dataset.state=p.status;
      get('result').replaceChildren(...[p.summary,p.desk,p.back,p.advice].filter(Boolean).map((s,i)=>{
        const row=doc.createElement(i?'p':'strong');
        row.textContent=s;
        return row;
      }));
      get('demo').disabled=fields.some(el=>el.value!=='' || !el.validity.valid);
    }
    for(const f of fields) f.addEventListener('input',()=>{
      if(demo) get('note').textContent='Edited example. Replace all flight times and allowances with your own.';
      draw();
    });
    get('demo').addEventListener('click',()=>{
      if(get('demo').disabled)return;
      demo=true;
      for(const key of keys)get(key).value=pekExample[key];
      get('note').textContent='Example only. Try a 16:30 flight, then allow 40 minutes for a delayed return.';
      draw();
      get('fly').focus();
    });
    get('clear').addEventListener('click',()=>{
      demo=false;
      for(const f of fields)f.value='';
      get('note').textContent='';
      draw();
      get('days').focus();
    });
    draw();
    get('tool').hidden=false;
  }
  const stopExample=Object.freeze({start:'11:30',end:'16:30',up:'35',walk:'180',wait:'30',down:'20',meal:'30',extra:'15'});
  function queueBudget(v) {
    const start=minute(v.start), end=minute(v.end);
    const [up,walk,wait,down,meal,extra]=['up','walk','wait','down','meal','extra'].map(k=>
      span(v[k],['up','walk','down'].includes(k)?1:0));
    if(![start,end,up,walk,wait,down,meal,extra].every(Number.isFinite))
      return {status:'incomplete',message:'Enter both times and whole minutes for every step. Use zero for any wait, meal or extra time you want to skip.'};
    if(end<=start) return {status:'order',message:'The meeting time must be later on the same day.'};
    const limit=end-start-up-walk-down-meal-extra;
    const slack=limit-wait;
    const result=limit<0 ? 'Even with no queue, you need to save '+mins(-limit)+'.' :
      (limit===0 ? 'There’s no time to queue.' : 'Queue budget · '+mins(limit)+'.');
    const summary=slack<0 ? 'With your planned wait, you’re '+mins(-slack)+' short.' :
      slack===0 ? 'That uses every minute outside your reserve.' : 'You have '+mins(slack)+' left beyond your reserve.';
    return {status:slack<0?'short':slack===0?'edge':'room',limit,slack,
      message:result+' '+summary+' Time set aside for delays · '+mins(extra)+'.'};
  }
  function mountQueue(get) {
    if(!get('tool')) return;
    const keys=Object.keys(stopExample);
    function draw() {
      const values={};
      for(const k of keys) values[k]=get(k).value;
      get('result').textContent=queueBudget(values).message;
    }
    for(const k of keys) get(k).addEventListener('input',draw);
    for(const action of ['demo','clear']) get(action).addEventListener('click',()=>{
      for(const k of keys) get(k).value=action==='demo'?stopExample[k]:'';
      draw();
      get(action==='demo'?'wait':'start').focus();
    });
    draw();
    get('tool').hidden=false;
  }
  if (typeof module!=='undefined' && module.exports) module.exports={example,plan,mount,express,pekExample,mountExpress,queueBudget,stopExample,mountQueue};
  else {
    mount(name=>document.getElementById('fixed-'+name));
    mountExpress(name=>document.getElementById('pek-'+name),document);
    mountQueue(name=>document.getElementById('dongsi-'+name));
  }
})();
