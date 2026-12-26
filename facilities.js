'use strict';
(() => {
  // Each group covers the named landmark only. Gaps are rounded straight-line metres.
  const groups = new Map([
    ['office', [[2,42],[1,68],[4,121],[3,135]]],
    ['lower', [[5,35],[6,122]]],
    ['upper', [[7,70]]],
    ['base', [[9,0],[8,23]]],
    ['top', [[10,18]]],
    ['19', [[11,46]]],
    ['8', [[12,56]]],
    ['7', [[12,102]]],
    ['pass', [[13,26]]]
  ]);
  function find(place, need) {
    const group = groups.get(place);
    if (!group || !['any','wheelchair'].includes(need))
      return 'Choose a landmark to see which marker to ask about.';
    const accessible = need === 'wheelchair';
    const match = group.find(([number]) => !accessible || number === 1);
    if (!match) return (place === 'pass' ? 'Marker 13 is marked unsuitable for wheelchairs.' :
      'None of the toilet markers at this landmark has a positive wheelchair rating.') +
      ' Ask staff to show you an open accessible toilet and a step-free route there and back.';
    const [number, gap] = match;
    const label = 'Marker ' + number + (gap ? ' is about ' + gap + ' m away in a straight line.' :
      ' shares the cable car base pin. Marker 8 is 23 m away in a straight line. These may be the same facility.');
    if (accessible) return label + ' The map indicates wheelchair access. Ask whether the toilet is open and the path and entrance are step-free.';
    if (place === 'pass') return label + ' It is marked unsuitable for wheelchairs. Ask about the steps and the way back.';
    if (number >= 10) return label + ' Ask whether it’s open, which stairs to use and whether you can come back through any gate.';
    return label + ' Check the signs and ask which entrance is open before you join the queue.';
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {find,groups};
  if (typeof document === 'undefined') return;
  const el = id => document.getElementById(id);
  const box = el('toilet-check');
  if (!box) return;
  const place = el('toilet-place'), need = el('toilet-type');
  const show = () => { el('toilet-result').textContent = find(place.value,need.value); };
  for (const input of [place,need]) input.addEventListener('change',show);
  el('toilet-reset').addEventListener('click', () => {
    place.value = '';
    need.value = 'any';
    show();
    place.focus();
  });
  show();
  box.hidden = false;
})();
