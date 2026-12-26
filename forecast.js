'use strict';
// Data from MET Norway, CC BY 4.0. One fixed map point, local calculations only.
(() => {
  const packet={"day":"2026-12-15","issued":1797268757,"served":1797273541,"until":1797275344,"point":[40.4405,116.5601],"rows":[[1797274800,-15.1,2.2,0.0],[1797278400,-15.2,2.2,0.0],[1797282000,-15.3,2.2,0.0],[1797285600,-15.1,2.1,0.0],[1797289200,-15.6,2.1,0.0],[1797292800,-15.4,2.1,0.0],[1797296400,-11.3,1.9,0.0],[1797300000,-8.3,1.2,0.0],[1797303600,-6.8,1.3,0.0],[1797307200,-5.8,1.6,0.0],[1797310800,-5.4,1.6,0.0],[1797314400,-5.2,1.2,0.0],[1797318000,-5.3,1.1,0.0],[1797321600,-5.9,0.7,0.0],[1797325200,-7.3,0.5,0.0],[1797328800,-8.1,0.8,0.0],[1797332400,-8.6,1.1,0.0],[1797336000,-8.9,1.1,0.0],[1797339600,-8.9,0.9,0.0],[1797343200,-8.6,0.7,0.0],[1797346800,-8.1,0.6,0.0]]};
  const hour=3600, offset=8*hour;
  const two=n=>String(n).padStart(2,'0');
  const clock=h=>two(h)+':00';
  const local=t=>new Date((t+offset)*1000).toISOString().slice(0,19).replace('T',' ');
  function span(start,finish){
    const minutes=t=>typeof t==='string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t)
      ?Number(t.slice(0,2))*60+Number(t.slice(3)):NaN;
    const a=minutes(start),b=minutes(finish);
    if(!Number.isFinite(a+b) || b<=a)return null;
    const first=Math.floor(a/60),end=Math.ceil(b/60);
    return {first,end,count:end-first,partial:a%60!==0||b%60!==0};
  }
  function usable(p,now) {
    if(!p || !Number.isFinite(now) || ![p.served,p.issued,p.until].every(Number.isSafeInteger)
       || p.issued>p.served || p.served>now || now>=p.until || now-p.issued>=8*hour
       || !Array.isArray(p.point) || p.point.length!==2 || p.point[0]!==40.4405 || p.point[1]!==116.5601
       || !Array.isArray(p.rows) || p.rows.length>24 || now<0 || now>4e9
       || local(now).slice(0,10)!==p.day || local(p.served).slice(0,10)!==p.day)return false;
    let last=-1;
    for(const row of p.rows){
      if(!Array.isArray(row)||row.length!==4)return false;
      const [t,c,w,mm]=row;
      if(!Number.isSafeInteger(t) || t<=last || t<p.served || t>4e9 || t%hour || local(t).slice(0,10)!==p.day
        || !Number.isFinite(c)||c< -100||c>70 || !Number.isFinite(w)||w<0||w>150
        || (mm!==null && (!Number.isFinite(mm)||mm<0||mm>2000)))return false;
      last=t;
    }
    return true;
  }
  function view(p,now,start,finish,unit){
    const range=span(start,finish);
    if(!range)return {message:'Enter a start and a later finish on the same Beijing day.',rows:[]};
    const {first,end,count,partial}=range;
    const hours=clock(first)+'–'+clock(end)+' Beijing time';
    const plan='Check '+count+' hourly '+(count===1?'interval':'intervals')+', '+hours+'. '+
      (partial?'The check includes the full hour at a partial edge. ':'');
    if(!usable(p,now))return {message:plan+'No current bulletin in this copy. Use the map point below in your weather app.',rows:[]};
    const byHour=new Map(p.rows.map(row=>[((row[0]+offset)/hour)%24,row]));
    const unavailable={message:plan+'This copy lacks a complete set of upcoming hours for that window. Check your weather app.',rows:[]};
    const rows=[];
    for(let h=first;h<end;h++){
      const row=byHour.get(h);
      if(!row||row[0]<now)return unavailable;
      const [t,c,w,mm]=row;
      rows.push([clock(h), (unit==='F'?(c*1.8+32).toFixed(1)+' °F':c.toFixed(1)+' °C'),
        w.toFixed(1)+' m/s',mm===null?'Unknown':mm.toFixed(1)+' mm']);
    }
    const until=Math.min(p.until,p.issued+8*hour,Math.floor((p.served+offset)/86400+1)*86400-offset);
    return {message:plan+'Forecast for '+p.day+'. All times in Beijing.',
      timing:'Updated '+local(p.issued)+'. Source response '+local(p.served)+'. This copy stops showing the bulletin at '+local(until)+'.',
      rows,changeAt:Math.min(until,byHour.get(first)[0]+0.001)};
  }
  if(typeof module!=='undefined')module.exports={packet,span,usable,view,local};
  if(typeof document==='undefined')return;
  const el=id=>document.getElementById(id);
  const box=el('forecastWindow'),panel=el('forecastPanel'),body=el('forecastRows');
  const clear=()=>{
    panel.hidden=true;
    body.replaceChildren();
    el('forecastStamp').textContent='';
    el('forecastNotice').textContent='';
  };
  let timer;
  function update(){
    clearTimeout(timer);
    clear();
    if(document.hidden)return;
    const now=Date.now()/1000;
    const result=view(packet,now,el('forecastFrom').value,el('forecastTo').value,el('forecastUnit').value);
    el('forecastNotice').textContent=result.message;
    if(!result.rows.length)return;
    for(const values of result.rows){
      const tr=document.createElement('tr');
      values.forEach((v,i)=>{
        const cell=document.createElement(i?'td':'th');
        if(!i)cell.scope='row';
        cell.textContent=v;
        tr.append(cell);
      });
      body.append(tr);
    }
    el('forecastStamp').textContent=result.timing;
    panel.hidden=false;
    timer=setTimeout(update,Math.min(60000,Math.max(1,Math.ceil((result.changeAt-now)*1000))));
  }
  box.addEventListener('input',update);
  box.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',update);
  window.addEventListener('focus',update);
  window.addEventListener('beforeprint',update);
  update();
  box.hidden=false;
})();
