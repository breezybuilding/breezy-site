/* Breezy Buildings - "Find your building" quiz.
   Adapted from the teammate "Find your building" quiz flow (landing-v2), rebranded for Breezy.
   Leads post to the same Formspree endpoint the Breezy home-page quote form uses. No prices anywhere. */
(function () {
  'use strict';

  // ---- CONFIG -------------------------------------------------------------------------
  // Same endpoint as the quote form on https://breezybuilding.github.io/breezy-site/
  var FORM_ENDPOINT = 'https://formspree.io/f/maeogvvb';
  var LEAD_TAG = 'Breezy Quiz';
  var PHONE_DISPLAY = '972-763-5775', PHONE_TEL = '+19727635775';
  // -------------------------------------------------------------------------------------

  var STATES = {AL:'Alabama',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'Washington, DC',FL:'Florida',GA:'Georgia',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};
  var SNOW = 'CO CT ID IA IL IN MA ME MI MN MT ND NE NH NY OH OR PA RI SD UT VT WI WY WV NJ'.split(' ');
  var WIND = 'FL LA MS AL GA SC NC VA TX'.split(' ');

  // Question 2 options depend on question 1. w/l/h are suggested ranges in feet.
  var SIZES = {
    vehicles: { q: 'How many vehicles need to fit?', hint: 'Count cars, trucks, boats and trailers.', opts: [
      { id: 'v1', label: '1 vehicle', sub: 'Car, truck or SUV', w: [12, 14], l: [21, 25], h: [7, 9], bays: 1 },
      { id: 'v2', label: '2 vehicles', sub: 'Side by side', w: [20, 24], l: [21, 30], h: [8, 10], bays: 2 },
      { id: 'v3', label: '3 vehicles', sub: 'Or 2 plus a project or boat', w: [30, 36], l: [25, 30], h: [9, 10], bays: 3 },
      { id: 'v4', label: '4 or more vehicles', sub: 'Family fleet or collection', w: [30, 40], l: [36, 50], h: [9, 12], bays: 4 },
      { id: 'boat', label: 'A boat or trailer', sub: 'Needs extra length', w: [12, 16], l: [26, 36], h: [10, 12], bays: 1, kind: 'boat' },
      { id: 'unsure', label: 'I\u2019m not sure yet', sub: 'We\u2019ll start with a two-vehicle size', pick: 'v2' }
    ] },
    rv: { q: 'What kind of RV or camper?', hint: 'RVs need extra height for roof AC units and vents.', opts: [
      { id: 'r1', label: 'Travel trailer or camper', sub: 'Bumper-pull or small fifth wheel', w: [14, 18], l: [30, 40], h: [12, 13], kind: 'rv' },
      { id: 'r2', label: 'Large fifth wheel or motorhome', sub: 'Tallest rigs', w: [16, 20], l: [40, 50], h: [13, 15], kind: 'rv' },
      { id: 'r3', label: 'RV plus a truck or car', sub: 'Side-by-side cover', w: [24, 30], l: [36, 50], h: [13, 15], kind: 'rv', bays: 2 },
      { id: 'unsure', label: 'I\u2019m not sure yet', sub: 'We\u2019ll start with a standard RV cover size', pick: 'r1' }
    ] },
    equipment: { q: 'How much equipment needs to fit?', hint: 'Think tractors, implements and trailers.', opts: [
      { id: 'e1', label: 'One tractor or a few implements', sub: 'Compact tractor, mower, small trailer', w: [18, 24], l: [25, 35], h: [10, 12] },
      { id: 'e2', label: 'A few pieces of equipment', sub: 'Tractor plus implements or trailers', w: [24, 30], l: [35, 45], h: [12, 14] },
      { id: 'e3', label: 'Large equipment', sub: 'Bigger tractors, combines, multiple machines', w: [30, 40], l: [45, 60], h: [14, 16] },
      { id: 'unsure', label: 'I\u2019m not sure yet', sub: 'We\u2019ll start with a mid-size equipment building', pick: 'e2' }
    ] },
    workshop: { q: 'How big is the work you do?', hint: 'Think about benches, equipment and vehicles.', opts: [
      { id: 'w1', label: 'Hobby bench and tools', sub: 'One or two people, a few projects', w: [20, 24], l: [24, 30], h: [10, 12] },
      { id: 'w2', label: 'A full shop', sub: 'Vehicle or equipment plus workspace', w: [30, 36], l: [40, 50], h: [12, 14] },
      { id: 'w3', label: 'Big shop', sub: 'Multiple bays or larger equipment', w: [36, 40], l: [50, 60], h: [14, 16] },
      { id: 'unsure', label: 'I\u2019m not sure yet', sub: 'We\u2019ll start with a mid-size shop', pick: 'w2' }
    ] },
    storage: { q: 'How much do you need to store?', hint: 'Choose the closest size.', opts: [
      { id: 's1', label: 'Shed-size', sub: 'Mower, tools, yard gear', w: [10, 12], l: [16, 24], h: [7, 8] },
      { id: 's2', label: 'Garage-size overflow', sub: 'Seasonal gear, boxes, toys', w: [20, 24], l: [24, 30], h: [9, 10] },
      { id: 's3', label: 'Large storage', sub: 'Equipment, boats or inventory', w: [30, 36], l: [40, 50], h: [12, 14] },
      { id: 'unsure', label: 'I\u2019m not sure yet', sub: 'We\u2019ll start with a garage-size building', pick: 's2' }
    ] },
    animals: { q: 'What will the barn be used for?', hint: 'Pick what is closest. We can adjust.', opts: [
      { id: 'a1', label: 'A small animal shelter', sub: 'Run-in style for a few animals', w: [12, 18], l: [20, 30], h: [8, 10], open: true },
      { id: 'a2', label: 'Hay plus animals or a tractor', sub: 'The typical small farm', w: [24, 30], l: [30, 40], h: [12, 14] },
      { id: 'a3', label: 'Hay for a herd or larger animals', sub: 'More stacking room, taller openings', w: [30, 40], l: [40, 60], h: [14, 16] },
      { id: 'unsure', label: 'I\u2019m not sure yet', sub: 'We\u2019ll start with a mid-size barn', pick: 'a2' }
    ] }
  };

  var USE_NAMES = { vehicles: 'Vehicles', rv: 'RV or camper', equipment: 'Equipment', workshop: 'Workshop', storage: 'Storage', animals: 'Animals or hay' };
  var STYLE_NAMES = { open: 'Open carport', enclosed: 'Fully enclosed', leanto: 'With a lean-to', unsure: 'Not sure yet' };
  var DOOR_NAMES = { rollup: 'Roll-up door(s)', walkin: 'Walk-in door', both: 'Roll-up and walk-in doors', none: 'No doors', unsure: 'Not sure yet' };
  var TIME_NAMES = { asap: 'As soon as possible', '1-3': 'In the next 1 to 3 months', '3-6': 'In 3 to 6 months', research: 'Just researching for now' };
  var QUESTIONS = ['use', 'size', 'style', 'doors', 'where', 'when'];
  var ORDER = ['start'].concat(QUESTIONS, ['contact', 'result']);

  var form = document.getElementById('quizForm');
  var steps = {};
  Array.prototype.forEach.call(form.querySelectorAll('.step'), function (el) { steps[el.getAttribute('data-step')] = el; });
  var state = { use: '', sizeId: '', style: '', doors: '', st: '', zip: '', timeline: '' };
  var current = 'start', sending = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function range(a) { return a[0] === a[1] ? a[0] + ' ft' : a[0] + '\u2013' + a[1] + ' ft'; }
  function firstName(n) { return (n || '').trim().split(/\s+/)[0] || ''; }

  // ---- navigation -----------------------------------------------------------------------
  function go(name, noScroll) {
    current = name;
    Object.keys(steps).forEach(function (k) { steps[k].classList.toggle('on', k === name); });
    var qi = QUESTIONS.indexOf(name);
    var head = $('qhead');
    head.hidden = (name === 'start');
    document.body.classList.toggle('in-quiz', name !== 'start');
    var pct = 0;
    if (qi > -1) {
      pct = Math.round((qi / QUESTIONS.length) * 100);
      $('stepLabel').textContent = 'Question ' + (qi + 1) + ' of ' + QUESTIONS.length;
      $('stepName').textContent = steps[name].getAttribute('data-name');
    } else if (name === 'contact') {
      pct = 100; $('stepLabel').textContent = 'Last step'; $('stepName').textContent = 'See your match';
    } else if (name === 'result') {
      pct = 100; $('stepLabel').textContent = 'All set'; $('stepName').textContent = 'Your building match';
    }
    $('bar').style.width = pct + '%';
    $('prog').setAttribute('aria-valuenow', pct);
    if (!noScroll) {
      var top = form.getBoundingClientRect().top + window.pageYOffset - 12;
      window.scrollTo(0, Math.max(0, top));
      var h = steps[name].querySelector('h2');
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  function prev(name) { var i = ORDER.indexOf(name); return i > 0 ? ORDER[i - 1] : name; }

  Array.prototype.forEach.call(form.querySelectorAll('[data-back]'), function (b) {
    b.addEventListener('click', function () { go(prev(current)); });
  });
  $('startBtn').addEventListener('click', function () { go('use'); });

  // ---- one-tap answers ------------------------------------------------------------------
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'use') {
      if (state.use !== t.value) state.sizeId = '';
      state.use = t.value; buildSizes(); setTimeout(function () { go('size'); }, 200);
    } else if (t.name === 'size') {
      state.sizeId = t.value; setTimeout(function () { go('style'); }, 200);
    } else if (t.name === 'style') {
      state.style = t.value; setTimeout(function () { go('doors'); }, 200);
    } else if (t.name === 'doors') {
      state.doors = t.value; setTimeout(function () { go('where'); }, 200);
    } else if (t.name === 'timeline') {
      state.timeline = t.value; setTimeout(function () { go('contact'); }, 200);
    }
  });

  function buildSizes() {
    var cfg = SIZES[state.use]; var h = '';
    $('sizeQ').textContent = cfg.q; $('sizeHint').textContent = cfg.hint;
    cfg.opts.forEach(function (o) {
      h += '<div class="opt"><input type="radio" name="size" id="size-' + o.id + '" value="' + o.id + '"' + (state.sizeId === o.id ? ' checked' : '') + '><label for="size-' + o.id + '"><span>' + esc(o.label) + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</span></label></div>';
    });
    $('sizeOpts').innerHTML = h;
  }

  // ---- location -------------------------------------------------------------------------
  $('whereNext').addEventListener('click', function () {
    var st = $('state').value, zip = $('zip').value.trim(), err = $('whereErr');
    if (!st) { err.textContent = 'Choose your state.'; $('state').focus(); return; }
    if (!/^\d{5}$/.test(zip)) { err.textContent = 'Enter a 5-digit ZIP code.'; $('zip').focus(); return; }
    err.textContent = ''; state.st = st; state.zip = zip; go('when');
  });
  $('zip').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 5); });
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && current === 'where') { e.preventDefault(); $('whereNext').click(); }
  });

  // ---- recommender ----------------------------------------------------------------------
  function selectedSize() {
    var cfg = SIZES[state.use] || SIZES.vehicles; var o = null, id = state.sizeId, unsure = false;
    cfg.opts.forEach(function (x) { if (x.id === id) o = x; });
    if (o && o.pick) { unsure = true; var p = o.pick; cfg.opts.forEach(function (x) { if (x.id === p) o = x; }); }
    return { o: o || cfg.opts[1], unsure: unsure };
  }

  function recommend() {
    var u = state.use, sel = selectedSize(), o = sel.o;
    var wantsDoors = state.doors === 'rollup' || state.doors === 'walkin' || state.doors === 'both';
    var lean = state.style === 'leanto';
    var enclosed;
    if (state.style === 'enclosed') enclosed = true;
    else if (state.style === 'open') enclosed = false;
    else if (state.style === 'leanto') enclosed = state.doors !== 'none';
    else enclosed = wantsDoors || u === 'workshop' || u === 'storage';
    if (o.open && state.style !== 'enclosed' && !wantsDoors) enclosed = false;

    var r = { enclosed: enclosed, lean: lean, notes: [], bays: o.bays || 1 };
    var type, why, doors, photo, alt;
    if (u === 'vehicles') {
      if (o.kind === 'boat') {
        type = enclosed ? 'Enclosed boat and trailer garage' : 'Boat and trailer cover';
        why = 'A boat on a trailer needs more length than width, plus height for a tower or windshield. This size leaves room to walk around it.';
      } else {
        var n = o.bays || 2;
        type = enclosed ? (n >= 3 ? 'Enclosed metal garage with ' + (n >= 4 ? 'multiple bays' : 'three bays') : 'Enclosed metal garage') : 'Metal carport';
        why = n === 1 ? 'A single vehicle fits comfortably in this footprint with room to open the doors.' : ({ 2: 'Two', 3: 'Three', 4: 'Four or more' })[n] + ' vehicles fit side by side at this width, and the length leaves space to open doors and keep a little storage at the back.';
      }
      photo = enclosed ? 'img/garage-3bay.jpg' : 'img/carport-2car.jpg'; alt = enclosed ? 'Black metal three-bay garage' : 'Two-car metal carport';
    } else if (u === 'rv') {
      type = enclosed ? 'Enclosed RV garage' : 'RV cover';
      why = 'RVs are taller than they look once you count the roof AC and vents, so this match gives you extra height and length. Measure your rig from the ground to its highest point and allow a foot or two more.';
      photo = enclosed ? 'img/shop-rollups.jpg' : 'img/rv-cover.jpg'; alt = enclosed ? 'Metal building with tall roll-up doors' : 'Metal RV cover over a camper';
    } else if (u === 'equipment') {
      type = enclosed ? 'Enclosed metal equipment barn' : 'Equipment carport';
      why = 'This gives equipment room to drive in and turn, with enough eave height for tractor cabs and raised implements.';
      photo = enclosed ? 'img/barn-leanto.jpg' : 'img/carport-2car.jpg'; alt = enclosed ? 'Metal barn with a lean-to' : 'Open metal carport';
    } else if (u === 'workshop') {
      type = enclosed ? 'Enclosed metal workshop' : 'Open-sided workshop cover';
      why = o.id === 'w1' ? 'Roomy enough for a workbench, tool storage and a project or two without feeling cramped.' : o.id === 'w2' ? 'A vehicle or equipment bay plus real workspace along the wall, with height for shelving.' : 'Supports multiple bays or larger equipment, and the extra eave height helps with tall doors.';
      photo = 'img/shop-rollups.jpg'; alt = 'Blue metal shop with two roll-up doors';
    } else if (u === 'storage') {
      type = enclosed ? (o.id === 's1' ? 'Enclosed metal storage building' : o.id === 's3' ? 'Large enclosed metal storage building' : 'Enclosed metal storage garage') : 'Open-sided storage cover';
      why = o.id === 's1' ? 'Enough floor space and headroom to keep yard tools and a mower out of the weather.' : o.id === 's2' ? 'About the size of a two-car garage, a good fit for seasonal gear, boxes and toys.' : 'Plenty of floor space and height for stacked items, boats or larger equipment.';
      photo = enclosed ? 'img/tan-shop.jpg' : 'img/carport-2car.jpg'; alt = enclosed ? 'Tan enclosed metal building' : 'Open metal carport';
    } else {
      if (!enclosed) { type = 'Open-sided metal barn'; why = 'An open-sided barn keeps animals, hay or a tractor dry and shaded with the easiest access.'; }
      else { type = o.id === 'a3' ? 'Large metal barn' : 'Metal barn'; why = o.id === 'a3' ? 'Stacking height for hay and room for bigger equipment to move around inside.' : 'A good fit for a small farm: floor space for animals, a tractor or implements, with a tall enough sidewall to stack hay.'; }
      photo = 'img/barn-leanto.jpg'; alt = 'Metal barn with a lean-to';
    }
    if (lean) { type += ' with a lean-to'; }

    if (state.doors === 'none' || (!enclosed && state.doors !== 'unsure' && !wantsDoors)) {
      doors = enclosed ? 'You picked no doors. An enclosed building usually gets at least a walk-in door, and we can plan that with you.' : 'Open sides, no doors needed. Side or end panels can be added later for more weather cover.';
    } else if (state.doors === 'rollup') {
      doors = enclosed ? 'Roll-up door' + ((o.bays || 1) > 1 ? 's, one per bay' : '') + ', sized to clear what you drive in.' : 'Open sides. A roll-up door works best on an enclosed end, and we can talk through that layout.';
    } else if (state.doors === 'walkin') {
      doors = 'Walk-in door for quick access' + (enclosed ? '.' : '. On an open building, this pairs with a closed-in end or side.');
    } else if (state.doors === 'both') {
      doors = 'Roll-up door' + ((o.bays || 1) > 1 ? 's' : '') + ' for drive-in access plus a walk-in door so you don\u2019t have to open the big door for a quick trip.';
    } else {
      doors = enclosed ? 'One roll-up door' + ((o.bays || 1) > 1 ? ' per bay' : '') + ' plus a walk-in door is the usual setup. We\u2019ll confirm with you.' : 'Open sides with no doors is the usual setup. Panels or an enclosed end can be added.';
    }

    r.typeName = type; r.why = why; r.doors = doors; r.photo = photo; r.photoAlt = alt;
    r.sizeText = range(o.w) + ' wide \u00d7 ' + range(o.l) + ' long \u00d7 ' + range(o.h) + ' tall (eave)';
    r.unsure = sel.unsure;
    r.stateName = STATES[state.st] || state.st;
    r.place = r.stateName + (state.zip ? ' ' + state.zip : '');

    if (lean) r.notes.push('<b>Lean-to:</b> a roof section along one side adds covered space for another vehicle, a tractor or firewood without making the main building bigger.');
    if (state.style === 'open' && wantsDoors) r.notes.push('<b>Style and doors:</b> you picked an open carport but want doors, so we can look at enclosing one end or the sides when we quote.');
    if (state.style === 'enclosed' && state.doors === 'none') r.notes.push('<b>Doors:</b> tell us how you want to get in and out, and we\u2019ll plan the openings.');
    var cl = [];
    if (SNOW.indexOf(state.st) > -1) cl.push('snow');
    if (WIND.indexOf(state.st) > -1) cl.push('high wind');
    r.notes.push('<b>Your area:</b> ' + (cl.length ? esc(r.stateName) + ' can see ' + cl.join(' and ') + '. ' : '') + 'Your ZIP code sets the wind and snow requirements for the building, and we match the quote to them.');
    r.summary = r.typeName + ' | ' + r.sizeText + ' | ' + r.doors;
    return r;
  }

  // ---- contact + submit -----------------------------------------------------------------
  function digits(s) { return s.replace(/\D/g, ''); }
  function params() { var q = {}; try { new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; }); } catch (e) {} return q; }
  function sizeLabel() {
    var l = ''; (SIZES[state.use] || { opts: [] }).opts.forEach(function (x) { if (x.id === state.sizeId) l = x.label + (x.sub ? ' (' + x.sub + ')' : ''); });
    return l;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (current !== 'contact' || sending) return;
    var nm = $('name').value.trim(), ph = digits($('phone').value), em = $('email').value.trim(), err = $('contactErr');
    if ($('gotcha').value) return; // bot
    if (nm.length < 2) { err.textContent = 'Please enter your name.'; $('name').focus(); return; }
    if (ph.length === 11 && ph.charAt(0) === '1') ph = ph.slice(1);
    if (ph.length !== 10) { err.textContent = 'Enter a 10-digit phone number so we can reach you.'; $('phone').focus(); return; }
    if (em && !/^\S+@\S+\.\S+$/.test(em)) { err.textContent = 'That email doesn\u2019t look right. Fix it or leave it blank.'; $('email').focus(); return; }
    err.textContent = '';
    var r = recommend(), q = params();
    var phoneFmt = '(' + ph.slice(0, 3) + ') ' + ph.slice(3, 6) + '-' + ph.slice(6);
    // Field names match the home-page quote form where they overlap (name, phone, email, zip).
    var payload = {
      _subject: LEAD_TAG + ': ' + r.typeName + ' in ' + r.stateName + ' (' + nm + ')',
      lead_source: LEAD_TAG,
      name: nm,
      phone: phoneFmt,
      email: em,
      zip: state.zip,
      state: r.stateName,
      building_for: USE_NAMES[state.use] || state.use,
      size_needed: sizeLabel(),
      style: STYLE_NAMES[state.style] || state.style,
      doors: DOOR_NAMES[state.doors] || state.doors,
      timeline: TIME_NAMES[state.timeline] || state.timeline,
      recommended_building: r.typeName,
      recommended_size: r.sizeText,
      recommended_doors: r.doors,
      page: location.href.split('#')[0],
      utm_source: q.utm_source || '', utm_medium: q.utm_medium || '', utm_campaign: q.utm_campaign || '', ref: q.ref || ''
    };
    if (em) payload._replyto = em;
    payload.quiz_summary = LEAD_TAG + ' | For: ' + payload.building_for + ' | Size: ' + payload.size_needed + ' | Style: ' + payload.style + ' | Doors: ' + payload.doors + ' | ' + payload.state + ' ' + payload.zip + ' | Timeline: ' + payload.timeline + ' | Suggested: ' + r.summary;
    sending = true; var btn = $('submitBtn'); btn.disabled = true; btn.textContent = 'Sending\u2026';
    fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (res) { if (!res.ok) throw new Error('bad status'); })
      .then(function () { sending = false; btn.disabled = false; btn.textContent = 'Show my building match'; showResult(nm, r); })
      .catch(function () {
        sending = false; btn.disabled = false; btn.textContent = 'Show my building match';
        err.innerHTML = 'We couldn\u2019t send that just now. Please try again, or call or text <a href="tel:' + PHONE_TEL + '">' + PHONE_DISPLAY + '</a>.';
      });
  });

  function showResult(nm, r) {
    var fn = firstName(nm);
    var sms = 'sms:' + PHONE_TEL + '?&body=' + encodeURIComponent('Hi, I just finished the Breezy building quiz. My match: ' + r.typeName + ', ' + r.place + '.');
    var html = '<p class="kicker">Your building match</p>' +
      '<h2 tabindex="-1">' + (fn ? esc(fn) + ', here\u2019s' : 'Here\u2019s') + ' what we recommend</h2>' +
      '<div class="rgrid"><figure class="rphoto"><img src="' + r.photo + '" alt="' + esc(r.photoAlt) + '"></figure>' +
      '<div><h3 style="font-size:1.8rem">' + esc(r.typeName) + '</h3><p>' + esc(r.why) + (r.unsure ? ' You weren\u2019t sure on size, so this is a middle-of-the-road starting point we can adjust.' : '') + '</p></div></div>' +
      '<ul class="spec"><li><b>Building</b><span>' + esc(r.typeName) + '</span></li><li><b>Size range</b><span>' + esc(r.sizeText) + '</span></li><li><b>Doors</b><span>' + esc(r.doors) + '</span></li><li><b>Location</b><span>' + esc(r.place) + '</span></li></ul>' +
      '<ul class="notes">' + r.notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' +
      '<ul class="included"><li>Installation included</li><li>No delivery fee</li><li>Free quote</li></ul>' +
      '<div class="next"><h3>Want your free quote?</h3><p>We have your answers and will reach out to talk through the size and your free quote. Installation is included and there is no delivery fee. Want to talk sooner? Call or text us.</p>' +
      '<div class="acts"><a class="cta" href="tel:' + PHONE_TEL + '">Call ' + PHONE_DISPLAY + '</a><a class="cta alt-cta" href="' + sms + '">Text ' + PHONE_DISPLAY + '</a></div></div>' +
      '<p class="fine">The building type and size range are suggestions based on your answers. We confirm the final details with you when we quote.</p>';
    steps.result.innerHTML = html;
    go('result');
  }

  // expose for local testing only (no network)
  window.__breezyQuizRecommend = recommend;
  window.__breezyQuizState = state;
})();
