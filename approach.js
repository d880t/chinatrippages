/* The mapped routes cover seven station pairs only. No timetable or location access. */
(function () {
  'use strict';
  const trips = {
  "wd": [
    {
      "line": "1",
      "names": [
        "Wangfujing",
        "Dongdan",
        "Jianguomen"
      ],
      "opposite": "Tian'anmen East"
    },
    {
      "line": "2",
      "names": [
        "Jianguomen",
        "Chaoyangmen",
        "Dongsi Shitiao",
        "Dongzhimen"
      ],
      "opposite": "Beijing Railway Station"
    }
  ],
  "dw": [
    {
      "line": "2",
      "names": [
        "Dongzhimen",
        "Dongsi Shitiao",
        "Chaoyangmen",
        "Jianguomen"
      ],
      "opposite": "Yonghegong Lama Temple"
    },
    {
      "line": "1",
      "names": [
        "Jianguomen",
        "Dongdan",
        "Wangfujing"
      ],
      "opposite": "Yonganli"
    }
  ],
  "wq": [
    {
      "line": "8",
      "names": [
        "Wangfujing",
        "Qianmen"
      ],
      "opposite": "Jinyu Hutong"
    }
  ],
  "qw": [
    {
      "line": "8",
      "names": [
        "Qianmen",
        "Wangfujing"
      ],
      "opposite": "Zhushikou"
    }
  ],
  "qd": [
    {
      "line": "2",
      "names": [
        "Qianmen",
        "Chongwenmen",
        "Beijing Railway Station",
        "Jianguomen",
        "Chaoyangmen",
        "Dongsi Shitiao",
        "Dongzhimen"
      ],
      "opposite": "Hepingmen"
    }
  ],
  "dq": [
    {
      "line": "2",
      "names": [
        "Dongzhimen",
        "Dongsi Shitiao",
        "Chaoyangmen",
        "Jianguomen",
        "Beijing Railway Station",
        "Chongwenmen",
        "Qianmen"
      ],
      "opposite": "Yonghegong Lama Temple"
    }
  ],
  "ed": [
    {
      "line": "1",
      "names": [
        "Tian'anmen East",
        "Wangfujing",
        "Dongdan",
        "Jianguomen"
      ],
      "opposite": "Tian'anmen West"
    },
    {
      "line": "2",
      "names": [
        "Jianguomen",
        "Chaoyangmen",
        "Dongsi Shitiao",
        "Dongzhimen"
      ],
      "opposite": "Beijing Railway Station"
    }
  ],
  "de": [
    {
      "line": "2",
      "names": [
        "Dongzhimen",
        "Dongsi Shitiao",
        "Chaoyangmen",
        "Jianguomen"
      ],
      "opposite": "Yonghegong Lama Temple"
    },
    {
      "line": "1",
      "names": [
        "Jianguomen",
        "Dongdan",
        "Wangfujing",
        "Tian'anmen East"
      ],
      "opposite": "Yonganli"
    }
  ],
  "eq": [
    {
      "line": "1",
      "names": [
        "Tian'anmen East",
        "Wangfujing"
      ],
      "opposite": "Tian'anmen West"
    },
    {
      "line": "8",
      "names": [
        "Wangfujing",
        "Qianmen"
      ],
      "opposite": "Jinyu Hutong"
    }
  ],
  "qe": [
    {
      "line": "8",
      "names": [
        "Qianmen",
        "Wangfujing"
      ],
      "opposite": "Zhushikou"
    },
    {
      "line": "1",
      "names": [
        "Wangfujing",
        "Tian'anmen East"
      ],
      "opposite": "Dongdan"
    }
  ],
  "xd": [
    {
      "line": "1",
      "names": [
        "Tian'anmen West",
        "Tian'anmen East",
        "Wangfujing",
        "Dongdan",
        "Jianguomen"
      ],
      "opposite": "Xidan"
    },
    {
      "line": "2",
      "names": [
        "Jianguomen",
        "Chaoyangmen",
        "Dongsi Shitiao",
        "Dongzhimen"
      ],
      "opposite": "Beijing Railway Station"
    }
  ],
  "dx": [
    {
      "line": "2",
      "names": [
        "Dongzhimen",
        "Dongsi Shitiao",
        "Chaoyangmen",
        "Jianguomen"
      ],
      "opposite": "Yonghegong Lama Temple"
    },
    {
      "line": "1",
      "names": [
        "Jianguomen",
        "Dongdan",
        "Wangfujing",
        "Tian'anmen East",
        "Tian'anmen West"
      ],
      "opposite": "Yonganli"
    }
  ],
  "xq": [
    {
      "line": "1",
      "names": [
        "Tian'anmen West",
        "Tian'anmen East",
        "Wangfujing"
      ],
      "opposite": "Xidan"
    },
    {
      "line": "8",
      "names": [
        "Wangfujing",
        "Qianmen"
      ],
      "opposite": "Jinyu Hutong"
    }
  ],
  "qx": [
    {
      "line": "8",
      "names": [
        "Qianmen",
        "Wangfujing"
      ],
      "opposite": "Zhushikou"
    },
    {
      "line": "1",
      "names": [
        "Wangfujing",
        "Tian'anmen East",
        "Tian'anmen West"
      ],
      "opposite": "Dongdan"
    }
  ]
};
  const pairs = Object.keys(trips);
  const signs = [...new Set(Object.values(trips).flat().flatMap(s => [s.names[1], s.opposite]))].sort();
  function plan(key) {
    if (!pairs.includes(key)) return null;
    const legs = trips[key];
    const count = legs.reduce((sum, leg) => sum + leg.names.length - 1, 0);
    const stop = count === 1 ? 'stop' : 'stops';
    const change = legs.length > 1 ? 'Change at ' + legs[1].names[0] + '.' : 'Stay on the same line.';
    const last = legs[legs.length - 1].names.slice(-1)[0];
    const arrival = {
      e: "At Tian’anmen East, confirm which exits are open before leaving the station.",
      x: "At Tian’anmen West, confirm which exits are open before leaving the station.",
      d: 'At Dongzhimen, look for Dongzhimen Hub for the 916 Express. For a coach, check the pickup pin on your booking.',
      q: 'At Qianmen, check the full exit code and the landmark on your booking. E1, E2 and E3 are separate exits.',
      w: 'At Wangfujing, check which exit is closest to your address.'
    }[key[1]];
    return {
      title: legs[0].names[0] + ' to ' + last + ' · ' + count + ' ' + stop + '. ' + change,
      lines: legs.map(leg => 'Line ' + leg.line + ' · ' + leg.names.join(' → ')),
      arrival,
      boards: legs.map(leg => leg.names[0] + ' · Line ' + leg.line)
    };
  }
  function compare(key, leg, sign) {
    if (!pairs.includes(key) || !Number.isInteger(leg) || leg < 0 || leg >= trips[key].length) return '';
    const {names, opposite, line} = trips[key][leg];
    const hint = 'On Line ' + line + ' at ' + names[0] + ', look for ' + names[1] + ' as the next stop.';
    if (!sign) return hint;
    if (sign === names[1]) return 'That matches the mapped direction. Check the service display before boarding.';
    if (sign === opposite) return 'That train goes the other way. ' + hint;
    if (names.slice(2).includes(sign)) return 'That station comes later. ' + hint;
    return 'The next stop doesn’t match this route. Check the line and direction with staff. ' + hint;
  }
  if (typeof module === 'object' && module.exports) module.exports = {plan, compare, signs};
  if (typeof document === 'undefined') return;
  const el = id => document.getElementById('subway-' + id);
  const panel = el('panel');
  if (!panel) return;
  const route = el('route'), board = el('board'), sign = el('sign');
  const option = (name, value) => {
    const node = document.createElement('option');
    node.textContent = name;
    node.value = value;
    return node;
  };
  function show() { el('match').textContent = compare(route.value, Number(board.value), sign.value); }
  function clearSign() { sign.value = ''; show(); }
  function changeRoute() {
    const view = plan(route.value);
    if (!view) return;
    el('title').textContent = view.title;
    el('first').textContent = view.lines[0];
    el('second').textContent = view.lines[1] || '';
    el('second').hidden = !view.lines[1];
    el('arrival').textContent = view.arrival;
    board.replaceChildren(...view.boards.map((name, i) => option(name, String(i))));
    board.value = '0';
    board.disabled = view.boards.length === 1;
    clearSign();
  }
  sign.replaceChildren(option('Select a name', ''), ...signs.map(s => option(s, s)), option('Another name', 'other'));
  route.addEventListener('change', changeRoute);
  board.addEventListener('change', clearSign);
  sign.addEventListener('change', show);
  el('reverse').addEventListener('click', () => { route.value = route.value[1] + route.value[0]; changeRoute(); });
  route.value = 'wd';
  changeRoute();
  panel.hidden = false;
})();
