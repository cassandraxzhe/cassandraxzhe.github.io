// The workshop game on the home page.
// Five sleeping robots, five parts. The helper fetches a part and delivers it;
// a robot that gets the right part wakes up and opens the door to its page.
(function () {
  var room = document.getElementById('room');
  if (!room) return;
  var helper = document.getElementById('helper');
  var carrying = document.getElementById('carrying');
  var msg = document.getElementById('game-msg');

  var PARTS = {
    gripper: { label: 'Gripper', robot: 'arm' },
    spring: { label: 'Spring leg', robot: 'hopper' },
    wheel: { label: 'Wheel', robot: 'rover' },
    brush: { label: 'Paintbrush', robot: 'painter' },
    chalk: { label: 'Chalk', robot: 'teacher' }
  };
  var NAMES = { arm: 'picker arm', hopper: 'tiny hopper', rover: 'contest rover', painter: 'painter bot', teacher: 'teacher bot' };

  // Positions in % of the room. Two layouts: wide (desktop) and tall (phones).
  var LAYOUTS = {
    wide: {
      lane: { x0: 5, x1: 95, y0: 47, y1: 52 }, start: { x: 50, y: 50 },
      bots: { arm: [13, 21], hopper: [50, 21], rover: [87, 21], painter: [22, 78], teacher: [78, 78] },
      parts: { gripper: [67, 52], spring: [33, 52], wheel: [50, 88], brush: [7, 52], chalk: [93, 52] }
    },
    tall: {
      lane: { x0: 12, x1: 88, y0: 36, y1: 64 }, start: { x: 50, y: 50 },
      bots: { arm: [17, 14], hopper: [50, 14], rover: [83, 14], painter: [30, 86], teacher: [70, 86] },
      parts: { gripper: [25, 36], spring: [75, 36], brush: [25, 50], chalk: [75, 50], wheel: [50, 66] }
    }
  };
  var mq = window.matchMedia('(max-width: 700px)');
  var L = mq.matches ? LAYOUTS.tall : LAYOUTS.wide;

  var state = { x: L.start.x, y: L.start.y, held: null, awake: {} };
  try {
    var saved = JSON.parse(sessionStorage.getItem('workshop-awake') || '{}');
    if (saved && typeof saved === 'object') state.awake = saved;
  } catch (e) { /* storage unavailable: start fresh */ }

  function save() {
    try { sessionStorage.setItem('workshop-awake', JSON.stringify(state.awake)); } catch (e) {}
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function laneOf(p) { return { x: clamp(p[0], L.lane.x0, L.lane.x1), y: clamp(p[1], L.lane.y0, L.lane.y1) }; }
  function dist(a, b) {
    var r = room.clientHeight / Math.max(1, room.clientWidth);
    return Math.hypot(a.x - b.x, (a.y - b.y) * r);
  }
  function say(t) { msg.textContent = t; }

  function layout() {
    L = mq.matches ? LAYOUTS.tall : LAYOUTS.wide;
    room.querySelectorAll('.station').forEach(function (el) {
      var p = L.bots[el.dataset.robot];
      el.style.left = p[0] + '%'; el.style.top = p[1] + '%';
    });
    room.querySelectorAll('.part').forEach(function (el) {
      var p = L.parts[el.dataset.part];
      el.style.left = p[0] + '%'; el.style.top = p[1] + '%';
    });
    state.x = clamp(state.x, L.lane.x0, L.lane.x1);
    state.y = clamp(state.y, L.lane.y0, L.lane.y1);
    render();
  }

  function render() {
    helper.style.left = state.x + '%';
    helper.style.top = state.y + '%';
    carrying.hidden = !state.held;
    carrying.textContent = state.held ? PARTS[state.held].label : '';
    room.querySelectorAll('.part').forEach(function (el) {
      var id = el.dataset.part;
      el.hidden = state.held === id || !!state.awake[PARTS[id].robot];
    });
    room.querySelectorAll('.station').forEach(function (el) {
      var on = !!state.awake[el.dataset.robot];
      el.classList.toggle('awake', on);
      el.querySelector('.station-btn').hidden = on;
      el.querySelector('.station-link').hidden = !on;
    });
  }

  function pick(id, at) {
    var p = at || laneOf(L.parts[id]);
    state.x = p.x; state.y = p.y; state.held = id;
    say('Carrying the ' + PARTS[id].label.toLowerCase() + '. Which robot needs it?');
    render();
  }

  function deliver(robot, at) {
    var p = at || laneOf(L.bots[robot]);
    state.x = p.x; state.y = p.y;
    var name = NAMES[robot];
    if (state.awake[robot]) { say('The ' + name + ' is already awake.'); }
    else if (!state.held) { say('The ' + name + ' is fast asleep. It needs a part.'); }
    else if (PARTS[state.held].robot !== robot) {
      say('The ' + PARTS[state.held].label.toLowerCase() + ' does not fit the ' + name + '.');
    } else {
      state.awake[robot] = true; state.held = null; save();
      var all = Object.keys(NAMES).every(function (k) { return state.awake[k]; });
      say(all ? 'Everyone is awake. Thanks for the help!' : 'The ' + name + ' is awake. Its door is open.');
    }
    render();
  }

  function step(dx, dy) {
    var p = { x: clamp(state.x + dx, L.lane.x0, L.lane.x1), y: clamp(state.y + dy, L.lane.y0, L.lane.y1) };
    if (!state.held) {
      var part = Object.keys(PARTS).find(function (id) {
        return !state.awake[PARTS[id].robot] && dist(p, laneOf(L.parts[id])) < 5;
      });
      if (part) { pick(part, p); return; }
    } else {
      var bot = Object.keys(NAMES).find(function (k) {
        return !state.awake[k] && dist(p, laneOf(L.bots[k])) < 5;
      });
      if (bot) { deliver(bot, p); return; }
    }
    state.x = p.x; state.y = p.y; render();
  }

  var MOVES = { left: [-4, 0], right: [4, 0], up: [0, -4], down: [0, 4] };
  var KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };

  room.addEventListener('keydown', function (e) {
    var d = KEYS[e.key];
    if (d && e.target === room) { e.preventDefault(); step(MOVES[d][0], MOVES[d][1]); }
  });
  room.querySelectorAll('.part').forEach(function (el) {
    el.addEventListener('click', function () { pick(el.dataset.part); });
  });
  room.querySelectorAll('[data-give]').forEach(function (el) {
    el.addEventListener('click', function () { deliver(el.dataset.give); });
  });
  document.querySelectorAll('[data-move]').forEach(function (el) {
    el.addEventListener('click', function () { var m = MOVES[el.dataset.move]; step(m[0], m[1]); });
  });
  document.getElementById('reset').addEventListener('click', function () {
    state = { x: L.start.x, y: L.start.y, held: null, awake: {} }; save();
    say('The helper is waiting. Tap a part to fetch it.');
    render();
  });
  if (mq.addEventListener) mq.addEventListener('change', layout); else if (mq.addListener) mq.addListener(layout);

  if (Object.keys(state.awake).length) say('Welcome back. The robots you woke are still awake.');
  layout();
})();
