// Compare a departure window or an arrival window with a city deadline, in local minutes.
(() => {
  'use strict';
  const example = Object.freeze({basis:'depart', early:'13:00', late:'13:20', short:'75',
    long:'100', transfer:'20', spare:'15', due:'15:30'});
  const fields = Object.keys(example);
  const time = s => typeof s==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
    ? 60*Number(s.slice(0,2))+Number(s.slice(3)) : NaN;
  const minutes = s => typeof s==='string' && /^\d{1,4}$/.test(s) && Number(s)<1440 ? Number(s) : NaN;
  const pad = n => String(n).padStart(2,'0');
  const clock = n => (n>=1440?'Day '+(1+Math.floor(n/1440))+', ':'')+
    pad(Math.floor(n/60)%24)+':'+pad(n%60);
  const duration = n => n+(n===1?' minute':' minutes');
  const range = (a,b) => clock(a)+(a===b?'':' to '+clock(b));
  const margin = n => n<0 ? duration(-n)+' short' : n===0 ? 'no time to spare' : duration(n)+' to spare';

  function check(v) {
    const missing = summary => ({status:'incomplete',summary,arrival:'',limit:'',choice:''});
    if (!['depart','arrive'].includes(v.basis)) return missing('Choose what the two quoted times mean.');
    const first=time(v.early), last=time(v.late), due=time(v.due);
    if (!Number.isFinite(first+last+due)) return missing('Enter both ends of the range and your deadline.');
    if (first>last) return missing('The first time must be no later than the second on the same day.');
    const departing=v.basis==='depart';
    const short=departing?minutes(v.short):0, long=departing?minutes(v.long):0;
    if (departing && !(short>=1 && long>=short))
      return missing('Enter both ride lengths in whole minutes above zero, shorter one first.');
    const transfer=minutes(v.transfer), spare=minutes(v.spare);
    if (!Number.isFinite(transfer+spare)) return missing('Enter the final transfer and extra time in whole minutes, including any zeros.');
    // Test the extremes independently. These are limits, not a probability model.
    const early=first+short, late=last+long;
    const dropBy=due-transfer-spare, leaveBy=dropBy-long;
    const best=dropBy-early, worst=dropBy-late;
    const status=best<0?'miss':worst<0?'mixed':worst===0?'edge':'fits';
    const summary={
      miss:'Even the earliest arrival falls short of your plan.',
      mixed:'Only part of the range leaves the extra time you asked for.',
      edge:'The latest arrival uses every minute of your plan.',
      fits:'The entire range fits the times you entered.'
    }[status];
    const arrival='City drop-off · '+range(early,late)+'. Reach your destination · '+
      range(early+transfer,late+transfer)+'.';
    const limit='Extra time set aside · '+duration(spare)+'. Earliest case · '+margin(best)+
      '. Latest case · '+margin(worst)+'.';
    let choice=dropBy<0 ? 'The transfer and extra time alone would require a drop-off on the previous day.' :
      'Aim to get out in Beijing by '+clock(dropBy)+'.';
    if (departing && dropBy>=0) {
      const maxRide=dropBy-last;
      choice+=leaveBy<0?' The longer ride would require leaving on the previous day.' :
        ' For a '+long+'-minute ride, leave Mutianyu by '+clock(leaveBy)+'.';
      choice+=maxRide<1?' The last departure leaves no time for the ride.' :
        ' Leaving at '+clock(last)+' allows at most '+duration(maxRide)+' on the road.';
    }
    return {status,summary,arrival,limit,choice,early,late,dropBy,leaveBy,best,worst};
  }

  function mount(get) {
    const controls=fields.map(get);
    let demo=false;
    function update() {
      const basis=get('basis').value;
      const depart=basis==='depart';
      get('lengths').hidden=!depart;
      get('context').textContent=depart?'When the vehicle leaves Mutianyu':
        basis==='arrive'?'When you get out in Beijing':'Which times are you checking?';
      const values=Object.fromEntries(controls.map((el,i)=>[fields[i],el.validity.valid?el.value:'!']));
      const answer=check(values);
      for (const id of ['summary','arrival','limit','choice']) get(id).textContent=answer[id];
      get('result').dataset.state=answer.status;
    }
    controls.forEach(el=>el.addEventListener('input',()=>{
      let note=demo?'Edited example. Replace every fictional value. ':'';
      if (el===get('basis')) {
        const reset=['early','late','short','long'];
        if (reset.some(k=>get(k).value || !get(k).validity.valid))
          note+='The time range and ride lengths have been cleared. Enter the new times.';
        reset.forEach(k=>{get(k).value='';});
      }
      get('note').textContent=note;
      update();
    }));
    get('demo').addEventListener('click',()=>{
      if (controls.some(el=>el.value!=='' || !el.validity.valid)) {
        get('note').textContent=(demo?'Fictional example in use. ':'')+'Clear the form before loading the example.';
        return;
      }
      demo=true;
      fields.forEach(k=>{get(k).value=example[k];});
      get('note').textContent='Fictional example. Try changing the last departure to 13:15.';
      update();
    });
    get('clear').addEventListener('click',()=>{
      demo=false;
      controls.forEach(el=>{el.value='';});
      get('note').textContent='';
      update();
      get('basis').focus();
    });
    update();
    get('tool').hidden=false;
  }
  if (typeof module!=='undefined' && module.exports) module.exports={check,example,mount};
  else mount(key=>document.getElementById('city-'+key));
})();
