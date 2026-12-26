/* Leave one point together, join two different lines and meet at one sign. */
(() => {
  'use strict';
  const demo = Object.freeze({
    start:'12:10', by:'13:00', aWalk:'8', aLast:'12:40', aTrip:'17',
    bWalk:'18', bLast:'12:25', bTrip:'27'
  });
  const minutes = n => n + (n === 1 ? ' minute' : ' minutes');
  const clock = n => n >= 1440 ? 'after this day' :
    [Math.floor(n / 60), n % 60].map(t => String(t).padStart(2,'0')).join(':');

  function compare(raw) {
    const v = {};
    for (const key of Object.keys(demo)) {
      const s = raw[key];
      if (s === '' || s == null) return {error:'Fill in both routes to compare them. Check any missing times with staff.'};
      if (typeof s !== 'string') return {error:'Check your entries.'};
      if (/Walk|Trip/.test(key)) {
        if (!/^\d{1,4}$/.test(s) || +s >= 1440 || (key.endsWith('Trip') && !+s))
          return {error:'Use whole minutes under 1,440. Allow at least one minute from each line to the sign.'};
        v[key] = Number(s);
      } else {
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s)) return {error:'Use local times on one day.'};
        v[key] = 60 * Number(s.slice(0,2)) + Number(s.slice(3));
      }
    }
    if (v.start >= v.by) return {error:'The meeting deadline must follow the start on the same day.'};
    const routes = ['a','b'].map(key => {
      const join = v.start + v[key+'Walk'];
      const arrive = join + v[key+'Trip'];
      const queue = v[key+'Last'] - join;
      const sign = v.by - arrive;
      return {name:'Group '+key.toUpperCase(),join,arrive,queue,sign};
    });
    const margin = Math.min(...routes.flatMap(r => [r.queue,r.sign]));
    return {routes,margin,latest:v.start+margin};
  }

  function describe(plan) {
    if (plan.error) return [plan.error];
    const {routes,margin,latest} = plan;
    const heading = latest < 0 ? 'No start on this day fits both routes.' :
      margin < 0 ? 'This start is too late. Move it up by at least '+minutes(-margin)+' to '+clock(latest)+'.' :
      margin === 0 ? 'One or both groups have no time to spare. Allow a margin.' :
      'Both routes fit your estimates. The tightest margin is '+minutes(margin)+'.';
    const lines = [heading];
    for (const r of routes) {
      const at = r.name+' · Reach the line '+(r.join < 1440 ? 'at ' : '')+clock(r.join);
      if (r.queue < 0) {
        lines.push(at+', '+minutes(-r.queue)+' too late to join. No arrival at the sign assumed.');
        continue;
      }
      const point = r.sign < 0 ? minutes(-r.sign)+' late' :
        r.sign === 0 ? 'right at the deadline' : minutes(r.sign)+' early';
      lines.push(at+(r.queue === 0 ? ' at the cutoff' : '')+'. Reach the sign '+
        (r.arrive < 1440 ? 'at ' : '')+clock(r.arrive)+', '+point+'.');
    }
    if (routes.every(r => r.queue >= 0 && r.arrive < 1440)) {
      const [first,second] = [...routes].sort((a,b) => a.arrive-b.arrive);
      lines.push(first.arrive === second.arrive ? 'Both groups reach the sign at the same time.' :
        first.name+' would wait '+minutes(second.arrive-first.arrive)+' at the sign.');
    }
    if (margin >= 0) lines.push('Latest shared start with no spare time at the tightest point is '+clock(latest)+'.');
    return lines;
  }

  function mount(doc) {
    const box = doc.getElementById('rejoin-plan');
    const fields = Array.from(box.querySelectorAll('[data-join]'));
    const demoButton = doc.getElementById('join-demo');
    const answer = doc.getElementById('join-answer');
    let example = false;
    function draw() {
      const values = {};
      for (const f of fields) values[f.dataset.join] = f.validity.badInput ? '?' : f.value;
      const blank = Object.values(values).every(x => x === '');
      if (blank) example = false;
      demoButton.disabled = !blank;
      const lines = describe(compare(values));
      if (example) lines[0] = 'Example times · '+lines[0];
      answer.replaceChildren(...lines.map((s,i) => {
        const el = doc.createElement(i ? 'p' : 'strong');
        el.textContent = s;
        return el;
      }));
    }
    function fill(useDemo) {
      example = useDemo;
      for (const f of fields) f.value = example ? demo[f.dataset.join] : '';
      draw();
      fields[0].focus();
    }
    box.addEventListener('input',draw);
    demoButton.addEventListener('click',() => fill(true));
    doc.getElementById('join-clear').addEventListener('click',() => fill(false));
    box.hidden = false;
    draw();
  }
  if (typeof module !== 'undefined') module.exports = {demo,compare,describe,mount};
  else mount(document);
})();
