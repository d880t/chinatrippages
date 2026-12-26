'use strict';
(() => {
  // Costs are in the selected currency. Time inputs supply milliseconds since midnight.
  const demo = {
    party: 4, money: 'CNY',
    aprice: 400, aextras: 80, astart: '10:00', aend: '14:00',
    bprice: 700, bextras: 20, bstart: '09:00', bend: '14:00'
  };

  function compare(values) {
    const { party, money } = values;
    const validSize = Number.isInteger(party) && party >= 1 && party <= 99;
    const format = cents => money + ' ' + (cents / 100).toLocaleString('en-US',
      { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const cents = n => Number.isFinite(n) && n >= 0 && n <= 10000000 ? Math.round(n * 100) : NaN;

    function option(key) {
      const total = cents(values[key+'price']) + cents(values[key+'extras']);
      const start = values[key+'start'], end = values[key+'end'];
      const stay = Number.isFinite(start) && Number.isFinite(end) ? (end-start)/60000 : NaN;
      const cost = !Number.isFinite(total) ? 'Check both costs. Enter 0 only if there are no extras.' :
        format(total)+' total' + (validSize ? ' · '+format(total/party)+' per person' : '');
      return { total, stay, status: cost + (stay > 0 ? ' · '+stay+' min on site' : '') };
    }

    const a = option('a'), b = option('b');
    const delta = b.total - a.total, time = b.stay - a.stay;
    const perPerson = Math.abs(delta) / party;
    const change = delta > 0 ? ' more' : ' less';
    const difference = !validSize ? 'Enter a whole number of travelers from 1 to 99.' :
      !Number.isFinite(delta) ? 'Cost difference pending. Confirm both group prices and all extras first.' :
      !delta ? 'Both options cost the same.' :
      'The private driver costs '+(perPerson < 0.5 ? 'under '+format(1) : format(perPerson))+change+
        ' per person ('+format(Math.abs(delta))+change+' for the group).';
    const minutes = a.stay<=0 || b.stay<=0 ? 'Check the times. Each departure must be later than arrival on the same day.' :
      !Number.isFinite(time) ? 'Add both arrival and departure times to compare time on site.' :
      !time ? 'Both options give you the same amount of time on site.' :
      'With the driver, you get '+Math.abs(time)+(Math.abs(time)===1?' minute':' minutes')+(time>0?' more':' less')+' on site.';
    let value = '';
    if (validSize && Number.isFinite(delta) && Number.isFinite(time) && a.stay > 0 && b.stay > 0) {
      if (!time) {
        value = delta ? 'The higher price buys no extra time on site.' : 'Compare what each quote includes.';
      } else {
        const longer = time > 0 ? 'The driver' : 'The tour';
        const hourly = perPerson*60/Math.abs(time);
        if (delta === 0) value = longer+' gives you more time at the same cost.';
        else if (delta*time < 0) value = longer+' gives you more time and costs less.';
        else value = 'At these prices, the extra time works out to '+
          (hourly < 0.5 ? 'under '+format(1) : format(hourly))+
          ' per person per extra hour on site. This compares the two quotes. It isn’t an hourly rate you can book.';
      }
    }
    return { astatus: a.status, bstatus: b.status, difference, minutes, value };
  }

  const validClock = n => Number.isInteger(n) && n >= 0 && n < 86400000 && n % 60000 === 0;
  const duration = n => n === 1 ? '1 minute' : n+' minutes';
  const clock = n => [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');

  const onwardDemo = {arriveBy:'15:30', travel:90, access:25, margin:20, matchWait:8, boardWait:12, switchBy:'13:05'};
  function onwardCheck({arriveBy, travel, access, margin, depart, matchWait, boardWait, switchBy}) {
    const messageOnly = message => ({message, pickup:''});
    if (!validClock(arriveBy) || [depart,switchBy].some(n => n !== undefined && !validClock(n)))
      return messageOnly('Check the times. Use the same local day.');
    if (![travel,access,margin].every(n => Number.isInteger(n) && n >= 0 && n < 1440) || travel===0)
      return messageOnly('Enter all three estimates in whole minutes. The journey must take at least one minute.');
    const latest = arriveBy/60000 - travel - access - margin;
    if (latest<0) return messageOnly('This would require leaving on a previous day. Rework the plan.');
    const answer = 'Leave the pickup point by '+clock(latest)+'. ';
    if ([matchWait,boardWait,switchBy].some(n=>n!==undefined)) {
      if (depart!==undefined)
        return messageOnly('Choose one ride. Clear the scheduled departure to check a car on demand, or clear the two waits and the backup time.');
      if (![matchWait,boardWait].every(n=>Number.isInteger(n) && n>=0 && n<1440))
        return messageOnly('Enter both waits in whole minutes from 0 to 1439. Clear both waits and the backup time to check the departure alone.');
      const leave = switchBy===undefined ? latest : Math.min(latest,switchBy/60000);
      const matched = leave-boardWait;
      const request = matched-matchWait;
      if (request<0) return messageOnly('You would have to request the car on the previous day. Change the plan.');
      const note = switchBy===undefined ? 'Check a backup ride before setting out.' :
        leave<latest ? 'Keeping the backup moves your departure up by '+duration(latest-leave)+'. If you are still at the pickup point at '+clock(leave)+', leave for the backup.' :
        switchBy/60000===latest ? 'Both deadlines fall at '+clock(leave)+'.' :
        'The car must leave '+duration(switchBy/60000-latest)+' before you need to set off for the backup.';
      return {message:'For the car trip alone, leave by '+clock(latest)+'. '+note,
        pickup:'Request a car by '+clock(request)+' → driver accepts by '+clock(matched)+' → be on your way by '+clock(leave)+'.',
        latest, request, matched, leave};
    }
    if (depart===undefined) return messageOnly(answer+'Confirm a departure and an earlier meeting time with your operator.');
    const spare = latest-depart/60000;
    if (spare<0) return messageOnly(answer+'Your ride leaves '+duration(-spare)+' too late. Change the ride or the next stop.');
    if (!spare) return messageOnly(answer+'The ride uses all the time allowed. There is no spare time beyond your margin.');
    return messageOnly(answer+'Your ride leaves '+duration(spare)+' before that limit. Check when you need to be there to board.');
  }
  const onwardPlan = inputs => onwardCheck(inputs).message;

  function returnPlan({wallStart, meetBy, down, back, meal, buffer, queueBy, retrace}) {
    const problem = deadline => ({deadline, walkBudget: '', turnBy: ''});
    const costs = [down, back, meal, buffer];
    if (![wallStart,meetBy].every(validClock))
      return problem('Enter both times for the same day.');
    if (meetBy <= wallStart) return problem('Pickup must be later than the start of your walk.');
    if (queueBy !== undefined && !validClock(queueBy)) return problem('Check the deadline for joining the queue.');
    if (queueBy !== undefined && queueBy <= wallStart) return problem('The queue deadline leaves no time for this walk.');
    if (retrace !== undefined) costs.push(retrace);
    if (!costs.every(n => Number.isInteger(n) && n >= 0 && n < 1440))
      return problem('Fill all four required estimates. Use whole minutes from 0 to 1,439 for durations.');
    const reserved = down + back + meal + buffer;
    const pickupLimit = meetBy/60000 - reserved;
    const cutoff = queueBy === undefined ? pickupLimit : Math.min(pickupLimit,queueBy/60000);
    const available = cutoff - wallStart/60000;
    if (available < 0) return problem('You’re short by '+duration(-available)+' even before the walk. Recheck your pickup or allow more time.');
    if (!available) return problem('No walking time left. Recheck your pickup or allow more time.');
    const limit = cutoff < pickupLimit ? ' The queue deadline comes first.' :
      queueBy === undefined ? ' Check the deadline for joining the queue separately.' : '';
    const turnBy = retrace === undefined ? '' :
      retrace >= available ? 'The walk back would leave no time to reach that point. Choose a shorter walk.' :
      'Turn back by '+clock(cutoff-retrace)+' to allow '+duration(retrace)+' to retrace your steps.';
    return {deadline:'Start down by '+clock(cutoff)+'.',
      walkBudget:duration(available)+' on the wall, including the walk back.'+limit, turnBy};
  }

  // Inverse of returnPlan. A meal after descent cannot recover a missed
  // queue cutoff. A blank meal is unknown, even when we can calculate a cap.
  function lunchPlan({wallStart,meetBy,down,back,buffer,queueBy,retrace,desiredWalk,meal}) {
    if (desiredWalk===undefined) return '';
    const minutesOK=n=>Number.isInteger(n) && n>=0 && n<1440;
    if (!minutesOK(desiredWalk) || !desiredWalk) return 'Enter 1 to 1,439 whole minutes for your planned walk.';
    if (![wallStart,meetBy].every(validClock) || meetBy<=wallStart)
      return 'Check your start and meeting times. Use one local day.';
    if (![down,back,buffer].every(minutesOK))
      return 'Add the descent, shuttle and delay estimates to check your lunch break.';
    if (retrace!==undefined && (!minutesOK(retrace) || retrace>=desiredWalk))
      return 'Check the walk back. The total needs to include time to reach your turnaround point.';
    if (queueBy!==undefined && !validClock(queueBy)) return 'Check the queue deadline first.';
    if (meal!==undefined && !minutesOK(meal)) return 'Check your lunch estimate or leave it blank.';
    const finish=wallStart/60000+desiredWalk;
    const cap=meetBy/60000-finish-down-back-buffer;
    if (finish>=1440) return 'The walk would end on a different day. Shorten it or start earlier.';
    if (queueBy!==undefined && finish>queueBy/60000)
      return 'You’d reach the queue '+duration(finish-queueBy/60000)+' late. Skipping lunch won’t fix this. Shorten the walk or start earlier.';
    if (cap<0) return 'Even without lunch, this walk leaves you '+duration(-cap)+' short for pickup. Rework the plan.';
    const limit=queueBy===undefined?' Check the queue deadline before relying on this.':
      finish===queueBy/60000?' You’d reach the queue at the cutoff, with no time to spare.':'';
    const arrival='Reach the descent point at '+clock(finish)+'. ';
    if (!cap) return arrival+'No time left for lunch after the walk.'+limit;
    const compareMeal=meal===undefined?'':meal>cap?' Your lunch estimate exceeds that by '+duration(meal-cap)+'.':
      meal===cap?' Your lunch uses the full allowance.':' That leaves '+duration(cap-meal)+' beyond your lunch estimate.';
    return arrival+'Allow at most '+duration(cap)+' for lunch, including the wait and paying.'+compareMeal+limit;
  }

  // Times in HTML inputs use milliseconds since midnight. All durations use minutes.
  const dayDemo = {
    dayStart:'08:00',dayEnd:'14:00',outbound:80,firstUp:'09:30',upRide:15,
    wallVisit:75,toPickup:45,rideHome:85,lastJoin:'11:30',testWait:35
  };
  const dayOptional = ['lastJoin','testWait','fixedMeet','fixedRide'];
  const dayFields = [...Object.keys(dayDemo),'fixedMeet','fixedRide'];
  function dayPlan({dayStart,dayEnd,outbound,firstUp,upRide,wallVisit,toPickup,rideHome,
                    lastJoin,testWait,fixedMeet,fixedRide}) {
    const problem = summary => ({summary,route:'',test:''});
    const optionalTime = n => n === undefined || validClock(n);
    if (![dayStart,dayEnd,firstUp].every(validClock) || dayEnd<=dayStart)
      return problem('Enter the start, deadline and first boarding time on one local day. The deadline must come after the start.');
    if (![outbound,upRide,wallVisit,toPickup,rideHome].every(n=>Number.isInteger(n) && n>0 && n<1440))
      return problem('Fill in all five journey estimates in whole minutes from 1 to 1,439.');
    if (!optionalTime(lastJoin)) return problem('Check the deadline for joining the descent queue.');
    if (testWait!==undefined && (!Number.isInteger(testWait) || testWait<0 || testWait>=1440))
      return problem('Use 0 to 1,439 whole minutes for the extra wait or leave it blank.');
    const fixed = fixedMeet!==undefined || fixedRide!==undefined;
    if (fixed && (![fixedMeet,fixedRide].every(validClock) || fixedMeet>fixedRide))
      return problem('For a fixed ride, enter both times. Check-in cannot be later than departure.');
    const leaveBy = dayEnd/60000 - rideHome;
    if (leaveBy<0) return problem('The return journey alone would need to start on the previous day.');
    if (fixed && fixedRide/60000>leaveBy)
      return problem('Leave Mutianyu by '+clock(leaveBy)+'. This ride departs '+duration(fixedRide/60000-leaveBy)+' too late. Even skipping the walk won’t fix the connection.');
    const meet = fixed ? fixedMeet/60000 : leaveBy;
    const beforeDescent = meet - toPickup;
    const last = lastJoin===undefined ? Infinity : lastJoin/60000;
    const downBy = Math.min(beforeDescent,last);
    const limit = last<beforeDescent ? 'the descent queue' :
      last===beforeDescent ? 'both the queue and pickup' : fixed ? 'check-in' : 'the return journey';
    const atLine = dayStart/60000 + outbound;
    if (atLine>=1440) return problem('You reach the uphill line on a different day. Rework the trip.');
    const ready = Math.max(atLine,firstUp/60000);
    const cap = downBy - wallVisit - upRide - ready;
    const opening = ready-atLine;
    const closing = lastJoin===undefined ? ' Check the descent cutoff separately.' : '';
    const approach = 'Reach the uphill line at '+clock(atLine)+'. '+(opening ?
      'Allow '+duration(opening)+' before boarding starts. Leaving earlier won’t move the first ride.' :
      'Boarding could start for you at '+clock(ready)+'.');
    if (cap<0) return {summary:'Short by '+duration(-cap)+' even with no extra wait. The limit comes from '+limit+'.'+closing,route:approach,test:''};
    const heading = cap ? 'At most '+duration(cap)+' of extra waiting once you’re there and boarding has begun.' :
      'No room for extra waiting. You must board as soon as you can.';
    const summary = heading+' Board by '+clock(ready+cap)+'. The limit comes from '+limit+'.'+closing;
    const route = approach+' Join the downhill line by '+clock(downBy)+'. '+(fixed ?
      'Check in by '+clock(meet)+' for the '+clock(fixedRide/60000)+' departure. Your estimates put you at the next stop at '+clock(fixedRide/60000+rideHome)+'.' :
      'Be ready to leave Mutianyu by '+clock(meet)+'. This assumes you can leave on demand.');
    let test='';
    if (testWait!==undefined) {
      const spare=cap-testWait;
      test = spare<0 ? 'That wait puts you '+duration(-spare)+' over the limit.' :
        'With that wait, start the walk at '+clock(ready+testWait+upRide)+' and reach the downhill line at '+
          clock(ready+testWait+upRide+wallVisit)+'. '+(spare?'You have '+duration(spare)+' left before the limit.':'You have no time to spare.');
    }
    return {summary,route,test};
  }

  // The schedule ends at the lounge. The half-hour before coach boarding is unavailable.
  function loungePlan({up,walk,down,margin,cutoff}) {
    const valid = n => Number.isInteger(n) && n > 0 && n < 1440;
    const pending = message => ({message,early:'',late:''});
    if (![up,walk,down].every(valid) || !Number.isInteger(margin) || margin < 0 || margin >= 1440)
      return pending('Enter all four estimates in whole minutes. Only the delay allowance can be zero.');
    if (cutoff !== undefined && !validClock(cutoff))
      return pending('Check the queue cutoff. Use a time on the same day.');
    function describe(coach,start,meet) {
      const latest = Math.min(meet - down - margin, cutoff === undefined ? meet : cutoff / 60000);
      const first = start + up;
      const budget = latest - first;
      const prefix = coach+' coach · ';
      if (budget <= 0) return prefix+'No walking time before the return deadline. Choose a different plan.';
      const difference = budget - walk;
      const label = difference < 0 ? duration(-difference)+' short.' :
        difference === 0 ? 'No time to spare.' : duration(difference)+' to spare.';
      return prefix+'Walk from '+clock(first)+' until '+clock(latest)+' at the latest. '+duration(budget)+' available. '+label;
    }
    return {
      message: cutoff === undefined ? 'Meeting times only. The downhill queue cutoff is unknown.' :
        'Each walk ends at the earlier limit for the queue or the trip back to the lounge.',
      early: describe('08:00',570,870),
      late: describe('09:00',690,930)
    };
  }

  if (typeof module !== 'undefined' && module.exports && typeof document === 'undefined') {
    module.exports = { compare, demo, returnPlan, onwardPlan, onwardCheck, onwardDemo, lunchPlan, dayPlan, dayDemo, loungePlan };
    return;
  }

  const el = id => document.getElementById(id);
  const loungeInputs = ['loungeUp','loungeWalk','loungeDown','loungeMargin','loungeCutoff'];
  let loungeExample = false;
  function refreshLounge() {
    const [up,walk,down,margin,cutoff] = loungeInputs.map(id => {
      const field = el(id);
      if (!field.validity.valid) return NaN;
      return field.value === '' ? undefined : field.valueAsNumber;
    });
    const answer = loungePlan({up,walk,down,margin,cutoff});
    el('loungeStatus').textContent = (loungeExample ? 'Sample estimates in use. ' : '') + answer.message;
    el('loungeEarly').textContent = answer.early;
    el('loungeLate').textContent = answer.late;
  }
  for (const id of loungeInputs) el(id).addEventListener('input',refreshLounge);
  el('loungeTry').addEventListener('click',() => {
    if (loungeInputs.some(id => el(id).value !== '' || !el(id).validity.valid)) {
      el('loungeStatus').textContent = 'Clear this comparison first to try the sample walk.';
      return;
    }
    [45,150,45,15].forEach((value,i) => { el(loungeInputs[i]).value = value; });
    loungeExample = true;
    refreshLounge();
  });
  el('loungeClear').addEventListener('click',() => {
    for (const id of loungeInputs) el(id).value = '';
    loungeExample = false;
    refreshLounge();
    el('loungeUp').focus();
  });
  el('loungeTool').hidden = false;
  refreshLounge();

  const amounts = ['aprice','aextras','bprice','bextras'];
  const fields = [...amounts, 'astart','aend','bstart','bend'];
  const context = el('context').textContent;
  let example = false;
  function refresh() {
    const values = { money: el('money').value };
    for (const id of [...fields, 'party']) {
      const input = el(id);
      values[id] = input.value && input.validity.valid ? input.valueAsNumber : NaN;
    }
    el('context').textContent = example ? 'This example uses invented prices and times. Clear it before entering your own details.' : context;
    el('context').classList.toggle('example-note',example);
    el('exampleFlag').hidden = !example;
    for (const [id, text] of Object.entries(compare(values))) el(id).textContent = text;
  }
  function clear() {
    for (const id of fields) el(id).value='';
    el('party').value=2;
    example=false;
    refresh();
  }
  el('clear').addEventListener('click',clear);
  el('demo').addEventListener('click',()=>{
    if (example || fields.some(id=>el(id).value)) {
      el('context').textContent = example ? 'The example is already open. Clear it to use your own quotes.' : 'Clear your entries first to load the example.';
      return;
    }
    example=true;
    for (const [id, value] of Object.entries(demo)) el(id).value = value;
    refresh();
    el('difference').closest('.answer').scrollIntoView({block:'nearest'});
  });
  el('money').addEventListener('change',()=>{
    for (const id of amounts) el(id).value='';
    if (example) clear();
    else refresh();
  });
  for(const id of [...fields,'party']) el(id).addEventListener('input',refresh);
  el('tool').hidden=false;
  refresh();
  const returnFields = ['wallStart','meetBy','down','back','meal','buffer','queueBy','retrace','desiredWalk'];
  const pickupOptional = ['matchWait','boardWait','switchBy'];
  const nextFields = ['arriveBy','travel','access','margin','depart',...pickupOptional];
  function readFields(ids) {
    const fields = {};
    for (const id of ids) {
      const input = el(id);
      if (['queueBy','retrace','depart','desiredWalk','meal',...dayOptional,...pickupOptional].includes(id) && input.value === '' && input.validity.valid) continue;
      fields[id] = input.value && input.validity.valid ? input.valueAsNumber : NaN;
    }
    return fields;
  }
  function refreshReturn() {
    const inputs=readFields(returnFields);
    const result = returnPlan(inputs);
    el('deadline').textContent = inputs.meal===undefined && inputs.desiredWalk!==undefined
      ? 'Enter a lunch estimate above to calculate your latest descent.' : result.deadline;
    el('walkBudget').textContent = result.walkBudget;
    el('turnBy').textContent = result.turnBy;
    el('lunchResult').textContent = lunchPlan(inputs);
  }
  let nextExample=false;
  const nextNote=el('onwardNote').textContent;
  function refreshNext() {
    const {message,pickup} = onwardCheck(readFields(nextFields));
    el('onwardNote').textContent=nextExample?'Invented times. Clear the example before using your own plan.':nextNote;
    el('onwardNote').classList.toggle('example-note',nextExample);
    el('onwardResult').textContent = message;
    el('rideResult').textContent = pickup;
    el('rideResult').hidden = !pickup;
  }
  for (const id of nextFields) el(id).addEventListener('input', refreshNext);
  el('onwardDemo').addEventListener('click', () => {
    if (nextFields.some(id=>el(id).value || !el(id).validity.valid)) {
      el('onwardNote').textContent=nextExample?'Invented times in use. Clear the example to reload it.':'Clear your entries before loading the example.';
      return;
    }
    nextExample=true;
    for (const [id,value] of Object.entries(onwardDemo)) el(id).value=value;
    refreshNext();
  });
  el('onwardClear').addEventListener('click', () => {
    nextExample=false;
    for (const id of nextFields) el(id).value = '';
    refreshNext();
  });
  for (const id of returnFields) el(id).addEventListener('input', refreshReturn);
  el('returnClear').addEventListener('click', () => {
    for (const id of returnFields) el(id).value = '';
    refreshReturn();
  });
  let dayExample=false;
  function refreshDay() {
    el('dayContext').textContent = dayExample ?
      'Fictional trip. These times are invented. Clear all fields before planning your day.' :
      'No timetable is loaded. Nothing you enter is sent or saved by this tool.';
    el('dayContext').classList.toggle('example-note',dayExample);
    const {summary,route,test} = dayPlan(readFields(dayFields));
    el('daySummary').textContent=summary;
    el('dayRoute').textContent=route;
    el('dayTest').textContent=test;
  }
  for (const id of dayFields) el(id).addEventListener('input', refreshDay);
  el('dayClear').addEventListener('click',()=>{
    for (const id of dayFields) el(id).value='';
    dayExample=false;
    refreshDay();
  });
  el('dayDemo').addEventListener('click',()=>{
    if (dayFields.some(id=>el(id).value || !el(id).validity.valid)) {
      el('dayContext').textContent=dayExample?'Fictional trip in use. Clear the fields to start again.':'Clear your times before loading the example.';
      return;
    }
    for (const [id,value] of Object.entries(dayDemo)) el(id).value=value;
    dayExample=true;
    refreshDay();
  });
  refreshDay();
  el('day-controls').hidden=false;
  el('return-tool').hidden=false;
  refreshNext();
  refreshReturn();
  function openLinkedSection() {
    if (location.hash === '#half-day') el('half-day').open=true;
    if (location.hash === '#onward') el('onward').open=true;
  }
  window.addEventListener('hashchange',openLinkedSection);
  openLinkedSection();
})();
