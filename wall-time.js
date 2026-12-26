/* One date, two independent rail trips. Times and all allowances come from the reader. */
(() => {
  'use strict';
  const demo = {
    walk:'120', bArrive:'09:35', bUp:'55', bLast:'13:40', bDown:'50', bGate:'13:45',
    mArrive:'08:10', mUp:'105', mLast:'13:00', mDown:'110', mGate:'14:50'
  };
  const clock = n => [Math.floor(n / 60), n % 60].map(x => String(x).padStart(2,'0')).join(':');
  function read(value, time) {
    if (typeof value !== 'string') return NaN;
    if (!time) return /^\d{1,4}$/.test(value) && +value > 0 && +value < 1440 ? +value : NaN;
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
    return 60 * Number(value.slice(0,2)) + Number(value.slice(3));
  }
  function compare(values) {
    const goal = read(values.walk, false);
    const invalid = {error:'Use times on one day and whole minutes from 1 to 1,439.'};
    if (!Number.isFinite(goal)) return values.walk === '' ?
      {error:'How many minutes would you like on the wall? Then fill in one trip or both.'} : invalid;
    function trip(id,name) {
      const numbers = {};
      let incomplete = false;
      for (const key of Object.keys(demo).filter(k => k.startsWith(id))) {
        if (values[key] === '') { incomplete = true; continue; }
        const n = read(values[key], /Arrive|Last|Gate/.test(key));
        if (!Number.isFinite(n)) return invalid;
        numbers[key] = n;
      }
      if (incomplete) return null;
      const first = numbers[id+'Arrive'] + numbers[id+'Up'];
      const back = numbers[id+'Gate'] - numbers[id+'Down'];
      const last = numbers[id+'Last'];
      const leave = Math.min(last,back);
      const limit = last === back ? 'both limits' : last < back ? 'wall departure' : 'return train';
      const available = leave - first;
      return {name,first,leave,limit,available,margin:available-goal};
    }
    const b = trip('b','Badaling'), m = trip('m','Mutianyu');
    if (b?.error || m?.error) return invalid;
    if (!b && !m) return {error:'Complete the five times and allowances for either trip. Leave anything you can’t confirm blank.'};
    return {b,m,goal};
  }
  function describe(result) {
    if (result.error) return [result.error];
    const {b,m,goal} = result;
    const wanted = goal+(goal === 1 ? ' minute' : ' minutes');
    if (!b || !m) {
      const t = b || m;
      const other = b ? 'Mutianyu' : 'Badaling';
      const fit = t.margin >= 0 ? 'leaves enough time for ' : 'falls short of ';
      return [t.name+' '+fit+wanted+' on the wall.',line(t),
        other+' · Missing times. We can’t compare the two trips yet.'];
    }
    const ok = [b,m].filter(x => x.margin >= 0);
    let head = 'Neither trip leaves '+wanted+' on the wall.';
    if (ok.length === 1) head = 'Only '+ok[0].name+' leaves '+wanted+' on the wall.';
    if (ok.length === 2) {
      const gap = Math.abs(b.margin-m.margin);
      head = 'Both trips fit. '+(gap ? (b.margin > m.margin ? b : m).name+' gives you '+gap+(gap === 1 ? ' more minute.' : ' more minutes.') :
        'You have the same time on the wall either way.');
    }
    function line(t) {
      const label = t.name+' · ';
      if (t.available <= 0) return label+'No time on the wall. Check your '+t.limit+' and the time needed in each direction.';
      const extra = t.margin < 0 ? -t.margin+' min short.' : t.margin ? t.margin+' min to spare.' :
        'Exact fit. Any delay could cut your walk short.';
      const start = t.leave - goal;
      const latest = start >= 0 ? ' To walk for '+wanted+', be on the wall by '+clock(start)+'.' : '';
      return label+clock(t.first)+' to '+clock(t.leave)+' gives you '+t.available+' min. '+extra+
        ' Your limit comes from '+t.limit+'.'+latest;
    }
    return [head,line(b),line(m)];
  }
  function mount(doc) {
    const get = id => doc.getElementById(id);
    const box = get('wallTime');
    const fields = Array.from(box.querySelectorAll('[data-trip]'));
    let practice = false;
    function draw() {
      const values = {};
      for (const f of fields) values[f.dataset.trip] = f.validity.valid ? f.value : '?';
      const blank = Object.values(values).every(x => x === '');
      if (blank) practice = false;
      get('wallDemo').disabled = !blank;
      get('wallMode').textContent = practice ? 'Fictional times. Clear the example before entering your trip.' :
        'Your times stay on this page.';
      const lines = describe(compare(values));
      if (practice) lines[0] = 'Example · '+lines[0];
      get('wallResult').replaceChildren(...lines.map((s,i) => {
        const el = doc.createElement(i ? 'p' : 'strong');
        el.textContent = s;
        return el;
      }));
    }
    function fill(useDemo) {
      practice = useDemo;
      for (const f of fields) f.value = useDemo ? demo[f.dataset.trip] : '';
      draw();
      fields[0].focus();
    }
    box.addEventListener('input',draw);
    get('wallDemo').addEventListener('click',() => fill(true));
    get('wallClear').addEventListener('click',() => fill(false));
    draw();
    box.hidden = false;
  }
  if (typeof module !== 'undefined') module.exports = {compare,describe,read,demo,mount};
  else mount(document);
})();
