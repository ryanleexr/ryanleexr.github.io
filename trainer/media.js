const $ = (id) => document.getElementById(id);
let audio, bus, animation;
function stopAudio() {
  if (bus) bus.disconnect();
  cancelAnimationFrame(animation);
  document
    .querySelectorAll(".lit,.playing")
    .forEach((el) => el.classList.remove("lit", "playing"));
  $("playHint").textContent = "Space to replay";
}
function tone(n, start, length, amp) {
  const freq = Number($("tuning").value) * 2 ** ((n - 69) / 12);
  const env = audio.createGain();
  env.connect(bus);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(amp, start + 0.012);
  env.gain.exponentialRampToValueAtTime(
    amp * ($("sound").value === "Keys" ? 0.28 : 0.85),
    start + Math.max(0.025, length),
  );
  env.gain.exponentialRampToValueAtTime(0.0001, start + length + 0.09);
  const osc = audio.createOscillator();
  osc.frequency.value = freq;
  if ($("sound").value === "Keys") {
    osc.setPeriodicWave(
      audio.createPeriodicWave(
        new Float32Array(7),
        new Float32Array([0, 1, 0.48, 0.24, 0.12, 0.08, 0.025]),
      ),
    );
  } else osc.type = $("sound").value === "Pure" ? "sine" : "triangle";
  osc.connect(env);
  osc.start(start);
  osc.stop(start + length + 0.1);
}
async function play(events, highlight = true) {
  audio ??= new AudioContext();
  await audio.resume();
  stopAudio();
  bus = audio.createGain();
  bus.connect(audio.destination);
  const beat = 60 / Math.min(300, Math.max(30, +$("tempo").value || 96));
  const start = audio.currentTime + 0.055,
    times = [];
  let time = start;
  for (const e of events) {
    times.push(time);
    const length = e.beats * beat;
    e.ns.forEach((n, j) => {
      const delay =
        $("attack").value === "Rolled"
          ? j * Math.min(0.035, (length * 0.45) / e.ns.length)
          : 0;
      tone(
        n,
        time + delay,
        length * 0.94 - delay,
        0.21 / Math.sqrt(e.ns.length),
      );
    });
    time += length;
  }
  const bars = [...$("wave").children];
  let last = -1;
  function tick() {
    const now = audio.currentTime;
    if (now >= time) {
      stopAudio();
      return;
    }
    $("playHint").textContent = "Playing…";
    bars.forEach((b, i) =>
      b.classList.toggle(
        "lit",
        i / bars.length < (now - start) / (time - start),
      ),
    );
    const idx = times.findLastIndex((t) => t <= now);
    if (highlight && idx !== last) {
      document
        .querySelectorAll(".playing")
        .forEach((el) => el.classList.remove("playing"));
      document
        .querySelectorAll("#score .abcjs-m" + idx + ".abcjs-note")
        .forEach((el) => el.classList.add("playing"));
      last = idx;
    }
    animation = requestAnimationFrame(tick);
  }
  tick();
}
function written(n, spelling) {
  const s = spelling?.[mod(n)] || note(n);
  const natural = "C D EF G A B".indexOf(s[0]);
  const octave =
    (n -
      natural -
      (s.match(/#/g) || []).length +
      (s.match(/b/g) || []).length) /
      12 -
    1;
  return { s, octave };
}
function abcNote(n, spelling) {
  const { s, octave } = written(n, spelling);
  return (
    s.slice(1).replaceAll("b", "_").replaceAll("#", "^") +
    s[0] +
    (octave < 4 ? "," : "'").repeat(Math.abs(octave - 4))
  );
}
function staff(events) {
  function voice(bass) {
    return events
      .map((e) => {
        const ns = unique(e.ns.filter((n) => n < 60 === bass));
        const notes = ns.map((n) => abcNote(n, e.spelling));
        const caption =
          !bass && e.caption ? '"' + chordNotation(e.caption) + '"' : "";
        return (
          caption +
          (notes.length > 1 ? "[" + notes.join("") + "]" : notes[0] || "x") +
          Math.round(e.beats * 8) +
          "|"
        );
      })
      .join(" ");
  }
  const abc =
    "X:1\nL:1/32\n%%score { (T) (B) }\nV:T clef=treble\nV:B clef=bass\nK:C\n[V:T] " +
    voice(false) +
    "\n[V:B] " +
    voice(true);
  $("score").innerHTML = "";
  ABCJS.renderAbc("score", abc, {
    add_classes: true,
    staffwidth: Math.max(280, $("score").clientWidth - 35, events.length * 100),
    paddingtop: 0,
    paddingbottom: 0,
    stretchlast: 1,
  });
}
function keyboard(h) {
  const low = 12 * Math.floor(h.ns[0] / 12),
    high = 12 * Math.ceil((h.ns.at(-1) + 1) / 12);
  let whites = 0;
  const keys = [];
  for (let n = low; n < high; n++) {
    const black = [1, 3, 6, 8, 10].includes(mod(n));
    const active = h.ns.includes(n);
    const label = pitch(n);
    keys.push(
      '<button aria-label="' +
        label +
        '" title="' +
        label +
        '" data-note="' +
        n +
        '" class="' +
        (black ? "black " : "white ") +
        (active ? "down" : "") +
        '" style="left:' +
        (whites - (black ? 0.31 : 0)) * 28 +
        'px">' +
        (!mod(n) ? label : "") +
        "</button>",
    );
    if (!black) whites++;
  }
  return (
    '<div class="piano"><div style="width:' +
    whites * 28 +
    'px">' +
    keys.join("") +
    "</div></div>"
  );
}
