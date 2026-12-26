'use strict';
// Two calendar transcriptions matched by Beijing civil date. No attendance data.
(() => {
  const schedule={"2022-12-31":["break","New Year"],"2023-01-01":["break","New Year"],"2023-01-02":["break","New Year"],"2023-01-21":["break","Spring Festival"],"2023-01-22":["break","Spring Festival"],"2023-01-23":["break","Spring Festival"],"2023-01-24":["break","Spring Festival"],"2023-01-25":["break","Spring Festival"],"2023-01-26":["break","Spring Festival"],"2023-01-27":["break","Spring Festival"],"2023-01-28":["work","Spring Festival"],"2023-01-29":["work","Spring Festival"],"2023-04-05":["break","Qingming"],"2023-04-23":["work","Labour Day"],"2023-04-29":["break","Labour Day"],"2023-04-30":["break","Labour Day"],"2023-05-01":["break","Labour Day"],"2023-05-02":["break","Labour Day"],"2023-05-03":["break","Labour Day"],"2023-05-06":["work","Labour Day"],"2023-06-22":["break","Dragon Boat Festival"],"2023-06-23":["break","Dragon Boat Festival"],"2023-06-24":["break","Dragon Boat Festival"],"2023-06-25":["work","Dragon Boat Festival"],"2023-09-29":["break","Mid-Autumn Festival and National Day"],"2023-09-30":["break","Mid-Autumn Festival and National Day"],"2023-10-01":["break","Mid-Autumn Festival and National Day"],"2023-10-02":["break","Mid-Autumn Festival and National Day"],"2023-10-03":["break","Mid-Autumn Festival and National Day"],"2023-10-04":["break","Mid-Autumn Festival and National Day"],"2023-10-05":["break","Mid-Autumn Festival and National Day"],"2023-10-06":["break","Mid-Autumn Festival and National Day"],"2023-10-07":["work","Mid-Autumn Festival and National Day"],"2023-10-08":["work","Mid-Autumn Festival and National Day"],"2024-01-01":["break","New Year"],"2024-02-04":["work","Spring Festival"],"2024-02-10":["break","Spring Festival"],"2024-02-11":["break","Spring Festival"],"2024-02-12":["break","Spring Festival"],"2024-02-13":["break","Spring Festival"],"2024-02-14":["break","Spring Festival"],"2024-02-15":["break","Spring Festival"],"2024-02-16":["break","Spring Festival"],"2024-02-17":["break","Spring Festival"],"2024-02-18":["work","Spring Festival"],"2024-04-04":["break","Qingming"],"2024-04-05":["break","Qingming"],"2024-04-06":["break","Qingming"],"2024-04-07":["work","Qingming"],"2024-04-28":["work","Labour Day"],"2024-05-01":["break","Labour Day"],"2024-05-02":["break","Labour Day"],"2024-05-03":["break","Labour Day"],"2024-05-04":["break","Labour Day"],"2024-05-05":["break","Labour Day"],"2024-05-11":["work","Labour Day"],"2024-06-10":["break","Dragon Boat Festival"],"2024-09-14":["work","Mid-Autumn Festival"],"2024-09-15":["break","Mid-Autumn Festival"],"2024-09-16":["break","Mid-Autumn Festival"],"2024-09-17":["break","Mid-Autumn Festival"],"2024-09-29":["work","National Day"],"2024-10-01":["break","National Day"],"2024-10-02":["break","National Day"],"2024-10-03":["break","National Day"],"2024-10-04":["break","National Day"],"2024-10-05":["break","National Day"],"2024-10-06":["break","National Day"],"2024-10-07":["break","National Day"],"2024-10-12":["work","National Day"],"2025-01-01":["break","New Year"],"2025-01-26":["work","Spring Festival"],"2025-01-28":["break","Spring Festival"],"2025-01-29":["break","Spring Festival"],"2025-01-30":["break","Spring Festival"],"2025-01-31":["break","Spring Festival"],"2025-02-01":["break","Spring Festival"],"2025-02-02":["break","Spring Festival"],"2025-02-03":["break","Spring Festival"],"2025-02-04":["break","Spring Festival"],"2025-02-08":["work","Spring Festival"],"2025-04-04":["break","Qingming"],"2025-04-05":["break","Qingming"],"2025-04-06":["break","Qingming"],"2025-04-27":["work","Labour Day"],"2025-05-01":["break","Labour Day"],"2025-05-02":["break","Labour Day"],"2025-05-03":["break","Labour Day"],"2025-05-04":["break","Labour Day"],"2025-05-05":["break","Labour Day"],"2025-05-31":["break","Dragon Boat Festival"],"2025-06-01":["break","Dragon Boat Festival"],"2025-06-02":["break","Dragon Boat Festival"],"2025-09-28":["work","National Day and Mid-Autumn Festival"],"2025-10-01":["break","National Day and Mid-Autumn Festival"],"2025-10-02":["break","National Day and Mid-Autumn Festival"],"2025-10-03":["break","National Day and Mid-Autumn Festival"],"2025-10-04":["break","National Day and Mid-Autumn Festival"],"2025-10-05":["break","National Day and Mid-Autumn Festival"],"2025-10-06":["break","National Day and Mid-Autumn Festival"],"2025-10-07":["break","National Day and Mid-Autumn Festival"],"2025-10-08":["break","National Day and Mid-Autumn Festival"],"2025-10-11":["work","National Day and Mid-Autumn Festival"],"2026-01-01":["break","New Year"],"2026-01-02":["break","New Year"],"2026-01-03":["break","New Year"],"2026-01-04":["work","New Year"],"2026-02-14":["work","Spring Festival"],"2026-02-15":["break","Spring Festival"],"2026-02-16":["break","Spring Festival"],"2026-02-17":["break","Spring Festival"],"2026-02-18":["break","Spring Festival"],"2026-02-19":["break","Spring Festival"],"2026-02-20":["break","Spring Festival"],"2026-02-21":["break","Spring Festival"],"2026-02-22":["break","Spring Festival"],"2026-02-23":["break","Spring Festival"],"2026-02-28":["work","Spring Festival"],"2026-04-04":["break","Qingming"],"2026-04-05":["break","Qingming"],"2026-04-06":["break","Qingming"],"2026-05-01":["break","Labour Day"],"2026-05-02":["break","Labour Day"],"2026-05-03":["break","Labour Day"],"2026-05-04":["break","Labour Day"],"2026-05-05":["break","Labour Day"],"2026-05-09":["work","Labour Day"],"2026-06-19":["break","Dragon Boat Festival"],"2026-06-20":["break","Dragon Boat Festival"],"2026-06-21":["break","Dragon Boat Festival"],"2026-09-20":["work","National Day"],"2026-09-25":["break","Mid-Autumn Festival"],"2026-09-26":["break","Mid-Autumn Festival"],"2026-09-27":["break","Mid-Autumn Festival"],"2026-10-01":["break","National Day"],"2026-10-02":["break","National Day"],"2026-10-03":["break","National Day"],"2026-10-04":["break","National Day"],"2026-10-05":["break","National Day"],"2026-10-06":["break","National Day"],"2026-10-07":["break","National Day"],"2026-10-10":["work","National Day"],"2027-01-01":["break","New Year"],"2027-01-02":["break","New Year"],"2027-01-03":["break","New Year"],"2027-01-31":["work","Spring Festival"],"2027-02-05":["break","Spring Festival"],"2027-02-06":["break","Spring Festival"],"2027-02-07":["break","Spring Festival"],"2027-02-08":["break","Spring Festival"],"2027-02-09":["break","Spring Festival"],"2027-02-10":["break","Spring Festival"],"2027-02-11":["break","Spring Festival"],"2027-02-12":["break","Spring Festival"],"2027-02-13":["break","Spring Festival"],"2027-02-14":["work","Spring Festival"],"2027-04-03":["break","Qingming"],"2027-04-04":["break","Qingming"],"2027-04-05":["break","Qingming"],"2027-05-01":["break","Labour Day"],"2027-05-02":["break","Labour Day"],"2027-05-03":["break","Labour Day"],"2027-05-04":["break","Labour Day"],"2027-05-05":["break","Labour Day"],"2027-05-08":["work","Labour Day"],"2027-06-09":["break","Dragon Boat Festival"],"2027-09-15":["break","Mid-Autumn Festival"],"2027-09-26":["work","National Day"],"2027-10-01":["break","National Day"],"2027-10-02":["break","National Day"],"2027-10-03":["break","National Day"],"2027-10-04":["break","National Day"],"2027-10-05":["break","National Day"],"2027-10-06":["break","National Day"],"2027-10-07":["break","National Day"],"2027-10-09":["work","National Day"]};
  const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function describe(value) {
    if(value==='')return {empty:true};
    if(typeof value!=='string' || !/^\d{4}-\d\d-\d\d$/.test(value))return {error:'Enter a date as YYYY-MM-DD.'};
    const [year,month,day]=value.split('-').map(Number);
    if(year<2023 || year>2027)return {error:'Choose a date in 2023–2027. Other years have no data here.'};
    const when=new Date(Date.UTC(year,month-1,day));
    if(when.toISOString().slice(0,10)!==value)return {error:'Check the month and day.'};
    const week=when.getUTCDay();
    const [kind,occasion]=schedule[value]||[(week===0 || week===6)?'weekend':'weekday',''];
    const status={break:occasion+' break',work:'Make-up workday for '+occasion,
      weekday:'Weekday with no listed change',weekend:'Weekend with no listed change'}[kind];
    const period=day<=10?1:day<=20?2:3;
    return {date:value,kind,month,period,status,label:weekdays[week]+', '+day+' '+months[month-1]+' '+year};
  }
  // All date arithmetic uses Beijing calendar dates, including on devices outside China.
  function nearby(value,offset){
    const d=new Date(value+'T00:00:00Z');
    d.setUTCDate(d.getUTCDate()+offset);
    return d.toISOString().slice(0,10);
  }
  function detail(r){
    if(!r.date || r.kind!=='break')return r.status||r.error||'';
    const inBreak=n=>{
      const entry=schedule[nearby(r.date,n)];
      return entry && entry[0]==='break' && entry[1]===schedule[r.date][1];
    };
    let before=0,after=0;
    while(inBreak(-before-1))before++;
    while(inBreak(after+1))after++;
    const length=before+after+1;
    return r.status+(length===1?' · One day':' · Day '+(before+1)+' of '+length);
  }
  function week(value){
    if(!describe(value).date)return [];
    return Array.from({length:7},(_,n)=>describe(nearby(value,n))).filter(d=>d.date);
  }
  function compare(a,b) {
    if(a.error || b.error)return 'Correct the date before comparing.';
    if(a.empty && b.empty)return 'Enter your dates in Beijing local time.';
    if(a.empty || b.empty)return 'Add a second date to compare.';
    if(a.date===b.date)return 'Both dates are the same.';
    const thermal=a.month===b.month && a.period===b.period?
      ' Both dates use the same historical temperature band.':'';
    if(a.kind===b.kind)return 'Same type of day. Check ticket availability and return times for each date.'+thermal;
    if([a.kind,b.kind].includes('work'))return 'One date is a make-up workday. Check the timetable for the exact date with your operator.'+thermal;
    if([a.kind,b.kind].includes('break'))return 'One date falls in a holiday break. Check timed entry, return seats and ride hours for both dates.'+thermal;
    return 'One weekday and one weekend date. Check the first ride up and the last ride down on each.'+thermal;
  }
  if(typeof module!=='undefined' && module.exports && typeof document==='undefined'){
    module.exports={describe,compare,week,detail};return;
  }
  const by=id=>document.getElementById(id);
  const panel=by('calendarTool');
  const rows=Array.from(panel.querySelectorAll('.dateChoice')).map(box=>({
    input:box.querySelector('input'),label:box.querySelector('b'),result:box.querySelector('span'),button:box.querySelector('button')
  }));
  const temperature=by('temperatureTool');
  const read=row=>row.input.validity.badInput ? {error:'Complete the date.'}:describe(row.input.value);
  function update(){
    const results=rows.map(row=>{
      const result=read(row);
      row.label.textContent=result.label||'';
      row.result.textContent=detail(result);
      row.input.setAttribute('aria-invalid',String(Boolean(result.error)));
      row.button.hidden=!result.date || !temperature || temperature.hidden;
      return result;
    });
    by('calendarNote').textContent=compare(...results);
    const days=week(results[0].date);
    by('weekPanel').hidden=!days.length;
    const choices=by('weekDays');
    choices.replaceChildren();
    by('weekLimit').hidden=days.length===7;
    for(const [n,day] of days.entries()){
      const li=document.createElement('li');
      const label=document.createElement('strong');
      label.textContent=day.label;
      li.append(label,document.createElement('br'),detail(day));
      if(n===0 || day.date===results[1].date){
        li.append(' · '+(n===0?'Date A':'Date B'));
      }else{
        const choose=document.createElement('button');
        choose.type='button';
        choose.textContent='Use as Date B';
        choose.setAttribute('aria-label','Use '+day.label+' as Date B');
        choose.addEventListener('click',()=>{
          rows[1].input.value=day.date;
          update();
          rows[1].input.focus();
        });
        li.append(document.createElement('br'),choose);
      }
      choices.append(li);
    }
  }
  for(const row of rows){
    row.input.addEventListener('input',update);
    row.input.addEventListener('change',update);
    row.button.addEventListener('click',()=>{
      const entry=read(row);
      if(!entry.date || !temperature || temperature.hidden)return;
      by('tempMonth').value=String(entry.month);
      by('tempPart').value=String(entry.period);
      by('tempPart').dispatchEvent(new Event('change'));
      temperature.open=true;
      temperature.querySelector('summary').focus();
      temperature.scrollIntoView({block:'start'});
    });
  }
  by('calendarClear').addEventListener('click',()=>{
    rows.forEach(row=>{row.input.value='';});
    update();
    rows[0].input.focus();
  });
  update();
  panel.hidden=false;
})();
