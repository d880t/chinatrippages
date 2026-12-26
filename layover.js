// All clock readings use local wall time. Day 1 starts at minute 0.
(() => {
  'use strict';
  const day = 1440;
  const fields = ['dates','land','fly','exit','lead','out','back','first','last','walk','delay'];
  const daytime = {dates:'same',land:'06:00',fly:'18:00',exit:'90',lead:'180',
    out:'120',back:'135',first:'10:00',last:'13:00',walk:'120',delay:'60'};
  const overnight = {...daytime,dates:'second',land:'18:00',fly:'06:00'};
  const pad = n => String(n).padStart(2,'0');
  function clock(n) {
    const time = pad(Math.floor(n%day/60))+':'+pad(n%60);
    return n>=day ? 'Day 2, '+time : 'Day 1, '+time;
  }
  function duration(n) {
    const h = Math.floor(n/60), m = n%60;
    return [h ? h+' hr' : '',m || !h ? m+' min' : ''].filter(Boolean).join(' ');
  }
  function time(value) {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
    return Number(value.slice(0,2))*60 + Number(value.slice(3));
  }
  function minutes(value,min=1) {
    return /^\d{1,4}$/.test(value) && Number(value)>=min && Number(value)<day ? Number(value) : NaN;
  }

  function plan(input) {
    const dates = input.dates;
    const land = time(input.land);
    const fly = time(input.fly)+(dates==='same' ? 0 : day);
    const visit = dates==='second' ? day : 0;
    const first = time(input.first)+visit, last = time(input.last)+visit;
    const exit = minutes(input.exit), lead = minutes(input.lead);
    const out = minutes(input.out), back = minutes(input.back), walk = minutes(input.walk);
    const delay = input.delay==='' ? 0 : minutes(input.delay,0);
    const result = {status:'incomplete',airport:'',detail:'',test:'',parts:[]};
    const stop = (summary,status='incomplete') => ({...result,status,summary});
    if (!['same','first','second'].includes(dates) || !Number.isFinite(land+fly))
      return stop('Choose the flight and walking days, then enter both flight times.');
    if (fly<=land) return stop('Check the departure day. The second flight must leave after you land.');
    result.airport = duration(fly-land)+' between flights.';
    if (!Number.isFinite(exit+lead)) return stop('Enter both airport allowances in whole minutes from 1 to 1,439.');
    const ready = land+exit, due = fly-lead;
    if (ready>=due) return stop('No time outside the airport. The two airport allowances use up the layover.','airport');
    Object.assign(result,{ready,due});
    result.airport += ' Earliest pickup at the airport · '+clock(ready)+'. Be at the departure terminal by '+clock(due)+'. That leaves '+duration(due-ready)+' for the whole trip.';
    if (!Number.isFinite(out+back)) return stop('Add both journeys in whole minutes from 1 to 1,439.');
    const reach = ready+out, cutoff = due-back;
    if (reach>=cutoff) return stop('No walking time. The two journeys alone take '+duration(out+back)+'.','travel');
    if (!Number.isFinite(first+last) || last<=first)
      return stop('Enter a walking window on the selected day. The time to head down must be later than the first possible start.');
    const start = Math.max(first,reach), end = Math.min(last,cutoff);
    if (start>=end) {
      if (cutoff<=first) return stop('No overlap. You would have to head down by '+clock(cutoff)+', but walking could only start at '+clock(first)+'.','closed');
      return stop('No overlap. The earliest you could reach the wall is '+clock(reach)+'. You need to head down by '+clock(last)+'.','closed');
    }
    if (!Number.isFinite(walk)) return stop('Enter the walk you want in whole minutes from 1 to 1,439.');
    if (!Number.isFinite(delay)) return stop('Use 0 to 1,439 whole minutes for a delay or leave it blank.');
    const available = end-start;
    const limit = last===cutoff ? 'Both deadlines set the same limit.' :
      last<cutoff ? 'The local cutoff sets the limit.' : 'The airport return sets the limit.';
    const spare = available-walk;
    result.status = spare<0 ? 'short' : 'fits';
    result.summary = duration(available)+' on the wall · '+clock(start)+' to '+clock(end).split(', ')[1];
    const parts = [['Airport on arrival',exit],['To the wall',out],['Before the walk',start-reach],
      ['On the wall',available],['Back to the airport',back],['Early return',cutoff-end],['Before the flight',lead]];
    Object.assign(result,{parts,available,start,end,spare});
    if (spare<0) {
      result.detail = 'You need '+duration(-spare)+' more for your planned walk of '+duration(walk)+'. '+limit;
    } else {
      result.latest = end-walk-out;
      result.detail = 'For a '+duration(walk)+' walk, leave the airport by '+clock(result.latest)+'. '+limit;
      result.detail += spare===0 ? ' No spare walking time.' : ' You have '+duration(spare)+' beyond your planned walk.';
      if (start>reach) result.detail += ' Leaving as soon as you can would put you there '+duration(start-reach)+' before the walk can start.';
    }
    if (input.delay!=='') {
      const left = Math.max(0,end-Math.max(first,reach+delay));
      result.after = left;
      result.test = 'Leaving the airport '+duration(delay)+' later would leave '+duration(left)+' on the wall. ';
      result.test += left===0 ? 'No walk fits.' : left<walk ? 'That is '+duration(walk-left)+' short of your plan.' :
        left===walk ? 'That exactly matches your plan.' : duration(left-walk)+' would remain beyond your plan.';
    }
    return result;
  }

  function mount(get,doc) {
    const controls = fields.map(name=>get(name));
    const read = () => Object.fromEntries(fields.map((name,i)=>{
      const field=controls[i];
      return [name,field.validity.valid ? field.value : '!'];
    }));
    let example = false, edited = false;
    function update() {
      const r=plan(read());
      for (const key of ['summary','airport','detail','test']) get(key).textContent=r[key];
      get('result').dataset.state=r.status;
      const bar=get('bar'), list=get('list');
      bar.replaceChildren();
      list.replaceChildren();
      r.parts.forEach(([label,value],i)=>{
        if (!value) return;
        const stripe=doc.createElement('span'), entry=doc.createElement('li');
        stripe.style.flexGrow=String(value);
        entry.className=stripe.className='leg-'+i;
        entry.textContent=label+' · '+duration(value);
        bar.append(stripe);
        list.append(entry);
      });
      get('ledger').hidden=!r.parts.length;
      get('day').textContent=get('dates').value==='second' ? 'Use the second day’s walking limits.' :
        get('dates').value ? 'Use the arrival day’s walking limits.' : 'Choose the walking day above.';
      get('note').textContent=example ? (edited ? 'You’re editing a fictional trip. Clear it to start your own.' :
        'Fictional example. All hours and allowances are invented.') : '';
    }
    function load(values) {
      if (values && (edited || !example) && controls.some(c=>c.value || !c.validity.valid)) {
        get('note').textContent=example ? 'Clear the edited example before switching trips.' : 'Clear your entries before trying an example.';
        return;
      }
      fields.forEach((key,i)=>{controls[i].value=values ? values[key] : '';});
      example=!!values;
      edited=false;
      update();
    }
    for (const control of controls) {
      control.addEventListener(control===get('dates') ? 'change' : 'input',()=>{
        if (control===get('dates')) {
          get('first').value=get('last').value='';
        }
        edited=true;
        update();
      });
    }
    get('daytime').addEventListener('click',()=>load(daytime));
    get('overnight').addEventListener('click',()=>load(overnight));
    get('clear').addEventListener('click',()=>load(null));
    update();
    get('tool').hidden=false;
  }
  if (typeof module!=='undefined' && module.exports) {
    module.exports={plan,mount,daytime,overnight};
  } else {
    mount(name=>document.getElementById('air-'+name),document);
  }
})();
