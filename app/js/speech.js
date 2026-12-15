/**
 * Text-to-speech for the Hören parts, built on the browser's speechSynthesis API.
 *
 * Speech.configure({ voiceF, voiceM, rate }) sets the preferred voices (by voice name) and rate.
 * Speech.createPlayer() returns a player that reads a script (list of { s, g, t } lines)
 * line by line. Each speaker name gets its own voice: the first woman and the first man use the
 * chosen voices, further speakers of the same gender use other German voices of that gender. When
 * there are not enough voices, a voice is reused with another pitch and a slightly other rate.
 */
window.Speech = (() => {
  const synth = window.speechSynthesis || null;
  const available = !!synth && typeof window.SpeechSynthesisUtterance === "function";
  const FEMALE_HINT = /(anna|katja|hedda|petra|marlene|vicki|helena|ingrid|amala|seraphina|katharina|louisa|maja|elke|female|weiblich|google deutsch)/i;
  const MALE_HINT = /(stefan|conrad|markus|yannick|hans|killian|florian|ralf|jonas|bernd|christoph|kasper|male|männlich)/i;

  let voices = [];
  let config = { voiceF: "", voiceM: "", rate: 0.95 };
  const listeners = new Set();

  function loadVoices() {
    if (!available) return;
    voices = synth.getVoices().filter((v) => /^de([-_]|$)/i.test(v.lang));
    voices.sort((a, b) => Number(b.localService === false) - Number(a.localService === false) || a.name.localeCompare(b.name));
    listeners.forEach((fn) => fn(voices));
  }
  if (available) {
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    if (!synth.addEventListener) synth.onvoiceschanged = loadVoices;
  }

  function guess(g) {
    const hint = g === "m" ? MALE_HINT : FEMALE_HINT;
    const other = g === "m" ? FEMALE_HINT : MALE_HINT;
    return voices.find((v) => hint.test(v.name) && !other.test(v.name)) || null;
  }

  function voiceFor(g) {
    const wanted = g === "m" ? config.voiceM : config.voiceF;
    const byName = wanted && voices.find((v) => v.name === wanted);
    return byName || guess(g) || voices[0] || null;
  }

  /** Voices for one gender: the chosen one first, then other German voices whose name suggests that gender. */
  function voicesFor(g) {
    const hint = g === "m" ? MALE_HINT : FEMALE_HINT;
    const other = g === "m" ? FEMALE_HINT : MALE_HINT;
    const first = voiceFor(g);
    const rest = voices.filter((v) => v !== first && hint.test(v.name) && !other.test(v.name));
    return first ? [first, ...rest] : rest;
  }

  // Pitch and rate changes for a reused voice (2nd, 3rd ... use of the same voice in one script).
  const PITCH_SHIFT = [0, -0.18, 0.18, -0.3, 0.3];
  const RATE_FACTOR = [1, 0.94, 1.06, 0.9, 1.1];

  /**
   * Number the speakers of a script per gender in order of appearance: { "Frau Lenz|f": 0, "Frau Roth|f": 1, ... }.
   * Slot 0 of each gender is the chosen voice, so a two-person dialogue sounds as before.
   */
  function castFor(script) {
    const cast = new Map();
    const count = { f: 0, m: 0 };
    (script || []).forEach((l) => {
      const g = l.g === "m" ? "m" : "f";
      const key = `${l.s || ""}|${g}`;
      if (!cast.has(key)) cast.set(key, count[g]++);
    });
    return cast;
  }

  function utterance(line, slot = 0) {
    const u = new SpeechSynthesisUtterance(line.t);
    const g = line.g === "m" ? "m" : "f";
    const pool = voicesFor(g);
    const v = pool.length ? pool[slot % pool.length] : null;
    const reuse = pool.length ? Math.floor(slot / pool.length) : slot;
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = "de-DE"; }
    // Only one voice for both genders: a lower pitch for men, a higher one for women.
    const other = voiceFor(g === "m" ? "f" : "m");
    let pitch = v && other && v.name === other.name ? (g === "m" ? 0.75 : 1.15) : 1;
    pitch += PITCH_SHIFT[reuse % PITCH_SHIFT.length];
    u.pitch = Math.min(2, Math.max(0.1, pitch));
    u.rate = config.rate * RATE_FACTOR[reuse % RATE_FACTOR.length];
    return u;
  }

  function createPlayer({ onLine, onState } = {}) {
    let lines = [];
    let cast = new Map();
    let index = 0;
    let state = "idle";
    let current = null;
    let gapTimer = null;
    let token = 0;

    const setState = (s) => { state = s; onState && onState(s, index, lines.length); };

    function speakFrom(i, myToken) {
      if (myToken !== token) return;
      if (i >= lines.length) { index = lines.length; current = null; setState("ended"); return; }
      index = i;
      onLine && onLine(i);
      const l = lines[i];
      current = utterance(l, cast.get(`${l.s || ""}|${l.g === "m" ? "m" : "f"}`) || 0);
      current.onend = () => {
        if (myToken !== token) return;
        const nextSpeakerChanges = lines[i + 1] && lines[i + 1].s !== lines[i].s;
        gapTimer = setTimeout(() => speakFrom(i + 1, myToken), nextSpeakerChanges ? 450 : 150);
      };
      current.onerror = (e) => {
        if (myToken !== token || e.error === "interrupted" || e.error === "canceled") return;
        setState("error");
      };
      synth.speak(current);
      setState("playing");
    }

    return {
      get state() { return state; },
      get index() { return index; },
      play(script, from = 0) {
        if (!available) { setState("error"); return; }
        this.stop(true);
        lines = script || [];
        cast = castFor(lines);
        token++;
        const myToken = token;
        setTimeout(() => speakFrom(from, myToken), 60);
      },
      pause() {
        if (state !== "playing") return;
        synth.pause();
        setState("paused");
      },
      resume() {
        if (state !== "paused") return;
        synth.resume();
        setState("playing");
      },
      stop(silent) {
        token++;
        clearTimeout(gapTimer);
        if (available) synth.cancel();
        current = null;
        if (!silent) setState("stopped");
      },
    };
  }

  /** Speak a single short text (e.g. one examiner question). */
  function say(text, g = "f") {
    if (!available) return;
    synth.cancel();
    synth.speak(utterance({ s: "", g, t: text }));
  }

  return {
    available,
    voices: () => voices.slice(),
    onVoices: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    configure: (c) => { config = { ...config, ...c }; },
    voiceFor,
    castFor,
    createPlayer,
    say,
    stopAll: () => { if (available) synth.cancel(); },
  };
})();
