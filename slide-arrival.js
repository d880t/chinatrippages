/* One walk to the top of the slide, on one Beijing calendar day. */
(function () {
  'use strict';
  const valid = t => typeof t === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t);
  const minutes = t => 60 * Number(t.slice(0,2)) + Number(t.slice(3));
  const digits = n => String(n).padStart(2,'0');
  const clock = n => digits(Math.floor(n / 60)) + ':' + digits(n % 60);
  const span = n => n + (n === 1 ? ' minute' : ' minutes');

  function check({leave, walk, seen = '', cutoff = ''}) {
    if (leave === '' || walk === '') return 'Enter your departure time and the walk to the back of the line.';
    if (!valid(leave) || [seen,cutoff].some(t => t !== '' && !valid(t)))
      return 'Check each time. Use the same day in Beijing.';
    if (typeof walk !== 'string' || !/^\d{1,4}$/.test(walk) || Number(walk) > 1439)
      return 'Use whole minutes from 0 to 1439 for the walk.';
    const start = minutes(leave);
    if (seen && minutes(seen) > start) return 'The queue check must be at or before departure on the same day.';
    const arrival = start + Number(walk);
    if (arrival >= 1440) return 'The walk runs into the next day. Check the dates and the ride hours.';
    const lines = ['You would reach the line at ' + clock(arrival) + '.'];
    if (seen) {
      const age = arrival - minutes(seen);
      lines.push(age ? 'By then the report would be ' + span(age) + ' old.' : 'The report is from the same minute.');
    }
    if (!cutoff) lines.push('Ask when staff stop admitting people to the line.');
    else {
      const margin = minutes(cutoff) - arrival;
      if (margin < 0) lines.push('That’s ' + span(-margin) + ' after last entry to the line. Check another way down.');
      else if (margin === 0) lines.push('That’s exactly the cutoff. There’s no margin for a delay. Check another way down.');
      else lines.push('That leaves ' + span(margin) + ' before the line closes. Check the wait to board and your pickup time.');
    }
    return lines.join(' ');
  }

  if (typeof module !== 'undefined') module.exports = check;
  if (typeof document === 'undefined') return;
  const panel = document.getElementById('slideArrival');
  const fields = Array.from(panel.querySelectorAll('input'));
  const answer = document.getElementById('slideArrivalResult');
  function update() {
    answer.textContent = fields.some(f => !f.validity.valid) ? 'Check the times and use whole minutes for the walk.' :
      check(Object.fromEntries(fields.map(f => [f.dataset.arrival, f.value])));
  }
  panel.addEventListener('input',update);
  document.getElementById('clearArrival').addEventListener('click',() => {
    fields.forEach(f => { f.value = ''; });
    update();
    fields[0].focus();
  });
  update();
  panel.hidden = false;
}());
