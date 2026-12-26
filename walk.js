'use strict';
(() => {
  const minutes = n => Number.isInteger(n) && n>=0 && n<1440;
  const time = n => [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');
  const duration = n => n+(n===1?' minute':' minutes');
  // All times are same-day minutes. No map distance is converted to time.
  function sameDayStatus({date,notice,ticket,gate,ride}){
    const values=[date,notice,ticket,gate,ride];
    if(!values.every(v=>['yes','no','unknown'].includes(v)))
      return {state:'incomplete',message:'Choose a result for each field. Leave a field as Not checked when the page or staff reply did not answer it.'};
    if(values.includes('no'))
      return {state:'stop',message:'Stop and do not set off for this plan. A required item is closed, unavailable or for another date. Keep the dated notice or ticket result and choose a different date, route or facility.'};
    if(values.some(v=>v!=='yes'))
      return {state:'check',message:'You can continue checking, but this is not permission to leave Beijing. A date, notice, ticket, gate or selected-facility field is still unknown.'};
    return {state:'ready',message:'The five fields agree for this plan. Carry the dated ticket or notice and ask staff for the last entry and return-ride time before you leave the gate.'};
  }
  function pause({start,arrived,limit,extra,link}){
    if(![start,arrived,limit].every(minutes)) return {error:'Enter the three local times for the same day.'};
    if(arrived<=start || limit<=start) return {error:'Both the stop and the queue deadline must come after leaving your starting tower on the same day.'};
    if(![extra,link].every(minutes)) return {error:'Enter both allowances as whole minutes. Leave unknown times blank until you can check them.'};
    const outward=arrived-start;
    const back=outward+extra;
    const byTower=limit-link;
    const turn=byTower-back;
    const spare=turn-arrived;
    return {outward,back,byTower,turn,spare};
  }
  function explain(result,origin='14',now=null){
    if(result.error) return [result.error,''];
    const {outward,back,byTower,turn,spare}=result;
    const arrival=turn-spare;
    const tower='Tower '+origin;
    const note='You took '+duration(outward)+' to get here. This allows '+duration(back)+' to retrace your steps to '+tower+'.';
    if(now!==null && (!minutes(now) || now<arrival)) return ['Enter a time at or after arrival on the same day.',''];
    if(spare<0) return ['Even leaving on arrival, you would be '+duration(-spare)+' short. Check your return options with staff now.',note];
    if(now!==null && now>turn) return ['You’re '+duration(now-turn)+' past your turn time. Check your return options with staff now.',note];
    if(now===turn) return ['Turn back now. Reach '+tower+' by '+time(byTower)+'.',note];
    const stop=now===null ? (spare===0?'No time for a stop.':'Your entire stop can last up to '+duration(spare)+'.')
      : 'At '+time(now)+' you have '+duration(turn-now)+' left here.';
    return [stop+' Turn back by '+time(turn)+' and reach '+tower+' by '+time(byTower)+'.',note];
  }
  // A return journey has its own boarding points, even when the ticket covers both ways.
  const journeys=[
    ['Going up',[
      ['Shuttle from pin 2 to pin 1','Can we board at pin 2 and get off at pin 1 with our equipment?'],
      ['Pin 1 to the lower station','Can you show us the way from the shuttle to the cabin without stairs, including the uneven paving?'],
      ['Cable car up','How do we board at the lower station and leave the cabin at the top?'],
      ['Upper station to the view','Can we use the steep ramp to the viewing platform with our equipment?']
    ]],
    ['Coming back',[
      ['View to the downhill queue','Can we get back down the ramp to the downhill queue without steps?'],
      ['Cable car down','How do we board for the descent and get out at the lower station?'],
      ['Lower station to the shuttle','Can you trace a step-free path from the cabin exit to the return stop?'],
      ['Shuttle from pin 1 to pin 2','Can we board at pin 1 and get off at pin 2 with our equipment?']
    ]]
  ];
  const wallChecks=['At Tower 14',[
    ['Platform to the wall','Is there a route around the steep stairs onto Tower 14 that works for us?'],
    ['Wall back to the platform','Can we get back to the platform the same way, including any thresholds?']
  ]];
  function reviewAccess(answers,goal='platform'){
    const wall=goal==='wall';
    const parts=wall?[journeys[0],wallChecks,journeys[1]]:journeys;
    const legs=parts.flatMap(([,group])=>group);
    if(!['wall','platform'].includes(goal)||!Array.isArray(answers)||answers.length!==legs.length||
        !legs.every((_,i)=>['ask','works','change'].includes(answers[i]))) {
      throw new TypeError('Check the answers for your destination.');
    }
    const changes=[],unknown=[];
    answers.forEach((value,i)=>{
      if(value==='change') changes.push(legs[i][0]);
      if(value==='ask') unknown.push(legs[i]);
    });
    const lines=[];
    if(changes.length){
      lines.push('Ask about alternatives for '+changes.length+' of the '+legs.length+' parts. '+changes.join(' · ')+'.');
      if(wall && answers.slice(4,6).includes('change'))
        lines.push('Leave the wall climb out. Check the platform trip separately before buying a ride.');
      if(answers[1]==='change'||answers[legs.length-2]==='change')
        lines.push('An exception for a car at the gate may still leave an uphill stretch of uneven paving.');
      if(answers[3]==='change'||answers[legs.length-4]==='change')
        lines.push('Ask about the steep ramp between the cabin and the view, including the way back.');
    }
    if(unknown.length)lines.push('You still have '+unknown.length+' of '+legs.length+' to check. '+unknown[0][0]+' — '+unknown[0][1]);
    if(!lines.length)lines.push('You marked all '+(wall?'ten':'eight')+' parts as workable. Recheck the arrangements on arrival, including the last ride back. '+
      (wall?'The checklist ends at Tower 14. It does not cover the walk to Tower 15.':'This list ends at the platform and doesn’t cover the wall walk.'));
    return {changes,unknown:unknown.map(([name])=>name),message:lines.join(' ')};
  }
  function mountAccess(doc){
    const box=doc.getElementById('access-check');
    if(!box || !box.hidden)return;
    const fields=doc.getElementById('access-legs'), output=doc.getElementById('access-result'), choices=[];
    const goal=doc.getElementById('access-goal');
    let extra;
    function add(parent,tag,text){
      const item=doc.createElement(tag);
      if(text)item.textContent=text;
      parent.appendChild(item);
      return item;
    }
    function show(){
      const wall=goal && goal.value==='wall';
      const active=choices.filter(c=>!c.wallOnly||wall);
      output.textContent=reviewAccess(active.map(c=>c.select.value),wall?'wall':'platform').message;
    }
    for(const part of [journeys[0],wallChecks,journeys[1]]){
      const wallOnly=part===wallChecks;
      if(wallOnly&&!goal)continue;
      const set=add(fields,'fieldset');
      if(wallOnly)extra=set;
      add(set,'legend',part[0]);
      for(const [title,question] of part[1]){
        const label=add(set,'label',title);
        const select=add(label,'select');
        select.autocomplete='off';
        for(const [value,name] of [['ask','Ask'],['works','Works for us'],['change','Need another way']]){
          add(select,'option',name).value=value;
        }
        if(wallOnly)add(set,'p',question).className='sub';
        choices.push({select,wallOnly});
        select.addEventListener('change',show);
      }
    }
    function reset(){
      if(extra)extra.disabled=extra.hidden=goal.value!=='wall';
      for(const c of choices)c.select.value='ask';
      show();
    }
    if(goal)goal.addEventListener('change',reset);
    doc.getElementById('access-clear').addEventListener('click',()=>{
      reset();
      choices[0].select.focus();
    });
    reset();
    box.hidden=false;
  }
  // The printed diary is also the accessible fallback and the only data source.
  function diaryInterval(points,from,to){
    if(!Number.isInteger(from) || !Number.isInteger(to) || from<0 || to>=points.length || to<=from){
      return 'Choose a later time for the finish. A tower may appear again on the way back.';
    }
    const start=points[from], end=points[to], elapsed=end.minute-start.minute;
    const span=elapsed<60 ? duration(elapsed) : Math.floor(elapsed/60)+' h '+elapsed%60+' min';
    const via=points.slice(from+1,to).map(point=>point.name).join(' → ');
    return span+' elapsed, '+time(start.minute)+' to '+time(end.minute)+'. '+
      (via ? 'Via '+via+'. ' : '')+
      (from===0 ? 'Includes the transfer to the south gate.' :
      (from===5 && to===7 ? 'The walker continued on foot. No slide wait or ride is timed here.' :
      'Any stops between those times are included.'));
  }
  function mountDiary(doc){
    const item=id=>doc.getElementById('diary-'+id);
    const tool=item('tool');
    if(!tool || !tool.hidden)return;
    const points=Array.from(item('log').querySelectorAll('li'),row=>{
      const [clock,name]=row.textContent.trim().split(' · ');
      const [h,m]=clock.split(':').map(Number);
      return {name,clock,minute:60*h+m};
    });
    if(points.length!==11 || points.some((p,i)=>!p.name || !minutes(p.minute) ||
      time(p.minute)!==p.clock || (i && points[i-1].minute>=p.minute)))return;
    const from=item('from'), to=item('to');
    function show(){item('result').textContent=diaryInterval(points,Number(from.value),Number(to.value));}
    for(const control of [from,to]){
      points.forEach((p,i)=>{
        if((control===from && i===points.length-1) || (control===to && !i))return;
        const opt=doc.createElement('option');
        opt.value=String(i);
        opt.textContent=p.clock+' · '+p.name;
        control.appendChild(opt);
      });
      control.addEventListener('change',show);
    }
    function set(a,b){from.value=String(a);to.value=String(b);show();}
    item('gate').addEventListener('click',()=>set(1,10));
    item('east').addEventListener('click',()=>set(5,7));
    set(5,7);
    tool.hidden=false;
  }
  function mountSameDay(doc){
    const box=doc.getElementById('same-day-check');
    if(!box || !box.hidden)return;
    const keys=['date','notice','ticket','gate','ride'];
    const fields=keys.map(key=>doc.getElementById('same-day-'+key));
    const output=doc.getElementById('same-day-result');
    function show(){output.textContent=sameDayStatus(Object.fromEntries(keys.map((key,i)=>[key,fields[i].value]))).message;}
    fields.forEach(field=>field.addEventListener('change',show));
    doc.getElementById('same-day-clear').addEventListener('click',()=>{
      fields.forEach(field=>field.value='unknown');
      show();
      fields[0].focus();
    });
    show();
    box.hidden=false;
  }
  if(typeof module!=='undefined' && module.exports && typeof document==='undefined'){
    module.exports={pause,explain,reviewAccess,mountAccess,diaryInterval,mountDiary,sameDayStatus,mountSameDay};return;
  }
  mountSameDay(document);
  mountAccess(document);
  mountDiary(document);
  const el=id=>document.getElementById(id);
  const tool=el('pause');
  const inputs=tool.querySelectorAll('input[data-walk]');
  const origin=el('walkOrigin');
  let previous=origin.value;
  function clear(){ for(const field of inputs)field.value=''; }
  function refresh(){
    if(previous!==origin.value){ clear(); previous=origin.value; }
    el('walkFrom').textContent=el('walkBack').textContent='Tower '+origin.value;
    const plan={};
    for(const field of inputs){
      if(field.dataset.walk==='now' && !field.value && field.validity.valid){ plan.now=null; continue; }
      plan[field.dataset.walk]=field.value && field.validity.valid?
        field.valueAsNumber/(field.type==='time'?60000:1):NaN;
    }
    const [answer,why]=explain(pause(plan),origin.value,plan.now);
    el('latestTurn').textContent=answer;
    el('backAllowance').textContent=why;
  }
  el('pauseClear').addEventListener('click',()=>{
    clear();
    refresh();
  });
  tool.addEventListener('input',refresh);
  tool.addEventListener('change',refresh);
  tool.hidden=false;
  refresh();
  function reveal(){if(location.hash==='#pause')tool.open=true;}
  window.addEventListener('hashchange',reveal);
  reveal();
})();
