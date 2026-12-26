/* The park publishes seasonal hours. Inventory stays with the seller. */
(function () {
  'use strict';
  const beijing = ms => new Date(ms + 8 * 3600000).toISOString().slice(0, 16);
  function plan(day, ms) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const date = new Date(day + 'T00:00:00Z');
    if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== day) return null;
    const now = beijing(ms);
    const today = now.slice(0, 10);
    const md = day.slice(5);
    const winter = md >= '11-16' || md <= '03-15';
    const weekend = [0, 6].includes(date.getUTCDay());
    const opens = winter ? '08:00' : '07:30';
    const [sales, last, closes] = winter ? ['16:30','17:00','17:30'] :
      weekend ? ['17:30','18:00','18:30'] : ['17:00','17:30','18:00'];
    const label = date.toLocaleDateString('en-GB', {timeZone:'UTC', weekday:'short',day:'numeric',month:'short',year:'numeric'});
    const clock = now.slice(11);
    const event = day === '2027-01-01';
    const past = day < today;
    let note = 'Check park notices and a ticket slot before you leave.';
    if (past) note = 'This date has passed in Beijing. Choose a new date.';
    else if (day === today && clock >= closes) note = 'Past scheduled closing. Plan for another day.';
    else if (day === today && clock >= last) note = 'Regular entry checks have ended for today. Pick another day.';
    else if (day === today && clock >= sales) note = 'Past the regular ticket sales cutoff. Already booked? Check your slot and last entry.';
    else if (event) note = 'Sunrise needs a separate ticket. Check its entry time before booking a ride.';
    else if (day === today && clock < opens) note = 'Before regular opening. Check for changes before travelling.';
    return {today, label, clock, opens, sales, last, closes, event, past, note};
  }
  function summary(day, p) {
    if (!p || p.past) return '';
    return [
      'Mutianyu Great Wall · ' + p.label + ' · Beijing time',
      'Regular hours ' + p.opens + '–' + p.closes + '. Ticket sales end ' + p.sales + '. Last entry ' + p.last + '.',
      p.event ? 'Check the separate sunrise ticket and entry time.' : 'Confirm park notices and your ticket slot before setting out.',
      'Bring original passports. For the short walk, use the cable car to Tower 14. Confirm your return pickup before climbing.',
      'https://chinatrippages.com/day-plan.html#visit-' + day
    ].join('\n');
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {plan, summary, beijing}; return; }
  const el = id => document.getElementById(id);
  const copyGuide = el('copy-guide');
  if (copyGuide) {
    const canonical = document.querySelector('link[rel="canonical"]').href;
    copyGuide.hidden = false;
    copyGuide.addEventListener('click', async () => {
      const result = el('guide-result');
      try {
        await navigator.clipboard.writeText(canonical);
        result.textContent = 'Guide link copied.';
      } catch {
        result.textContent = canonical;
      }
    });
  }
  const home = el('today-hours');
  const field = el('park-day');
  if (!home && !field) return;
  let autoDay = true;
  function fromLink() {
    if (!field) return;
    const day = location.hash.match(/^#visit-(\d{4}-\d{2}-\d{2})$/)?.[1];
    if (day && plan(day, Date.now())) {
      autoDay = false;
      field.value = day;
      el('visit').scrollIntoView({block:'start'});
    }
  }
  function refresh() {
    const now = Date.now(), today = beijing(now).slice(0,10);
    const current = plan(today,now);
    if (home) {
      home.textContent = 'Beijing ' + current.clock + ' · Regular hours ' + current.opens + '–' + current.closes;
      return;
    }
    if (autoDay && document.activeElement !== field) field.value = today;
    const day = field.value, p = plan(day,now);
    el('visit-clock').textContent = 'Beijing now · ' + current.clock;
    el('visit-times').hidden = !p || p.past;
    el('visit-links').hidden = !p || p.past;
    el('visit-note').textContent = p ? p.note : 'Choose a valid date to see regular gate hours.';
    el('visit-event').hidden = !p || p.past || !p.event;
    if (!p || p.past) return;
    for (const name of ['opens','sales','last','closes']) el('gate-' + name).textContent = p[name];
    el('visit-link').href = (el('visit-link').dataset.page) + '#visit-' + day;
    el('visit-label').textContent = p.label;
    const text = summary(day,p);
    if (el('visit-copy').value !== text) {
      el('visit-copy').value = text;
      el('visit-copy').hidden = true;
      el('visit-result').textContent = '';
    }
  }
  if (field) {
    fromLink();
    function updateDate(useToday) {
      autoDay = useToday;
      refresh();
      const suffix = !useToday && plan(field.value, Date.now()) ? '-' + field.value : '';
      history.replaceState(null, '', '#visit' + suffix);
    }
    field.addEventListener('input', () => updateDate(false));
    el('visit-today').addEventListener('click', () => updateDate(true));
    window.addEventListener('hashchange', () => {fromLink(); refresh();});
    el('copy-plan').addEventListener('click', async () => {
      refresh();
      const box = el('visit-copy');
      if (el('visit-links').hidden) return;
      try {
        await navigator.clipboard.writeText(box.value);
        el('visit-result').textContent = 'Plan copied. Paste it into your group chat.';
      } catch {
        box.hidden = false; box.focus(); box.select();
        el('visit-result').textContent = 'Select and copy the plan below.';
      }
    });
    el('visit-tools').hidden = false;
  }
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) refresh();});
  setInterval(() => { if (!document.hidden) refresh(); }, 30000);
  refresh();
})();
