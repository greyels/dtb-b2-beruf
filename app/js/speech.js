/**
 * Text-to-speech for the Hören parts, built on the browser's speechSynthesis API.
 *
 * Speech.configure({ voiceF, voiceM, rate }) sets the preferred voices (by voice name) and rate.
 * Speech.createPlayer() returns a player that reads a script (list of { s, g, t } lines)
 * line by line. Each speaker name gets its own voice: the first woman and the first man use the
 * chosen voices, further speakers of the same gender use other German voices of that gender. When
 * there are not enough voices, a voice is reused with another pitch and a slightly other rate.
 *
 * Voice quality: the voice list is sorted by quality. Natural, neural and premium voices come
 * first, then Google voices, then other voices. de-DE comes before de-AT and de-CH. The joke and
 * retro voices of macOS (Grandma, Rocko ...) come last.
 *
 * What the voice reads differs a little from the transcript (speechText): phone numbers are read
 * in groups and dates like "am 9." are written out as ordinals ("am neunten").
 *
 * A line is read in chunks of whole sentences (chunks). Chrome stops online voices after about
 * 15 seconds of one utterance, and short utterances also make pause and resume reliable: pause
 * cancels the speech and resume starts the current chunk again.
 */
window.Speech = (() => {
  const synth = window.speechSynthesis || null;
  const available = !!synth && typeof window.SpeechSynthesisUtterance === "function";
  const FEMALE_HINT = /(anna|katja|hedda|petra|marlene|vicki|helena|ingrid|amala|seraphina|katharina|louisa|maja|elke|leni|kerstin|ramona|\beva\b|\bflo\b|grandma|sandy|shelley|female|weiblich|google deutsch)/i;
  const MALE_HINT = /(stefan|conrad|markus|yannick|hans|killian|florian|ralf|jonas|bernd|christoph|kasper|martin|\bjan\b|thorsten|karlsson|eddy|grandpa|reed|rocko|\bmale|männlich)/i;
  // Voices that sound natural: Edge "Online (Natural)", Safari "Premium" / "Enhanced" / "Erweitert", cloud voices.
  const NATURAL_HINT = /(natural|neural|premium|enhanced|erweitert|wavenet|studio|journey)/i;
  // macOS joke and retro (Eloquence) voices: robotic, use them only when nothing else exists.
  const NOVELTY_HINT = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;

  let voices = [];
  let config = { voiceF: "", voiceM: "", rate: 0.95, recorded: true };
  const listeners = new Set();

  /** Higher is better. Used to sort the voice list and to pick voices automatically. */
  function quality(v) {
    let q = 0;
    if (NATURAL_HINT.test(v.name)) q += 40;
    else if (/google/i.test(v.name)) q += 25;
    if (NOVELTY_HINT.test(v.name)) q -= 50;
    if (/^de[-_]de$/i.test(v.lang)) q += 10;
    if (v.localService === false) q += 3;
    if (/multilingual/i.test(v.name)) q -= 2;
    return q;
  }
  const isNatural = (v) => quality(v) >= 35;

  function loadVoices() {
    if (!available) return;
    voices = synth.getVoices().filter((v) => /^de([-_]|$)/i.test(v.lang));
    voices.sort((a, b) => quality(b) - quality(a) || a.name.localeCompare(b.name));
    listeners.forEach((fn) => fn(voices));
  }
  if (available) {
    loadVoices();
    synth.addEventListener?.("voiceschanged", loadVoices);
    if (!synth.addEventListener) synth.onvoiceschanged = loadVoices;
  }

  /** Voices whose name suggests gender g, best first. */
  function ofGender(g) {
    const hint = g === "m" ? MALE_HINT : FEMALE_HINT;
    const other = g === "m" ? FEMALE_HINT : MALE_HINT;
    return voices.filter((v) => hint.test(v.name) && !other.test(v.name));
  }

  function voiceFor(g) {
    const wanted = g === "m" ? config.voiceM : config.voiceF;
    const byName = wanted && voices.find((v) => v.name === wanted);
    return byName || ofGender(g)[0] || voices[0] || null;
  }

  /**
   * Voices for one gender: the chosen one first, then other German voices of that gender.
   * When the chosen voice is a natural one, only other natural voices follow: a robotic second
   * voice next to a natural one sounds worse than the same natural voice with another pitch.
   */
  function voicesFor(g) {
    const first = voiceFor(g);
    let rest = ofGender(g).filter((v) => v !== first);
    if (first && isNatural(first) && rest.some(isNatural)) rest = rest.filter(isNatural);
    else if (first && isNatural(first)) rest = [];
    return first ? [first, ...rest] : rest;
  }

  // Pitch and rate changes for a reused voice (2nd, 3rd ... use of the same voice in one script).
  const PITCH_SHIFT = [0, -0.12, 0.12, -0.22, 0.22];
  const RATE_FACTOR = [1, 0.96, 1.04, 0.93, 1.07];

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

  // ------------------------------------------------------------------ text for the voice

  const DIGIT = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
  const ORDINAL = [null, "erst", "zweit", "dritt", "viert", "fünft", "sechst", "siebt", "acht", "neunt", "zehnt",
    "elft", "zwölft", "dreizehnt", "vierzehnt", "fünfzehnt", "sechzehnt", "siebzehnt", "achtzehnt", "neunzehnt", "zwanzigst",
    "einundzwanzigst", "zweiundzwanzigst", "dreiundzwanzigst", "vierundzwanzigst", "fünfundzwanzigst", "sechsundzwanzigst",
    "siebenundzwanzigst", "achtundzwanzigst", "neunundzwanzigst", "dreißigst", "einunddreißigst"];
  const MONTH = /^(Januar|Jänner|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b/;
  const spell = (digits) => digits.split("").map((d) => DIGIT[+d]).join(" ");

  /**
   * The text the voice reads for one transcript line. The transcript itself does not change.
   * - Phone numbers "0228 41 77 30": the area code digit by digit, then the groups with a short
   *   pause ("null zwei zwei acht, 41, 77, 30"). A group with a leading zero is spelled too.
   * - Days "am 9." / "vom 3. bis zum 17." / "der 4. oder der 5.": written out as ordinals, so every
   *   voice reads "am neunten" and not "am neun".
   */
  function speechText(text) {
    let t = String(text || "");
    t = t.replace(/\b0\d{2,5}(?: \d{2,4}){1,4}\b/g, (m) => {
      const [area, ...groups] = m.split(" ");
      return [spell(area), ...groups.map((x) => (x.startsWith("0") ? spell(x) : x))].join(", ");
    });
    // The period stays when it also ends the sentence ("am 18. Unser ..."): not before a month,
    // a lowercase word or a comma ("am 1. Januar", "vom 3. bis", "am 21., um halb neun").
    t = t.replace(/\b(am|vom|zum|dem|den|der)\s+([1-9]|[12]\d|3[01])\.(?=([\s,;:!?)]|$)\s*(\S*))/gi, (m, word, n, _sep, next) =>
      `${word} ${ORDINAL[+n]}${/^der$/i.test(word) ? "e" : "en"}` + (MONTH.test(next) || /^[a-zäöüß,;:!?)]/.test(next) ? "" : "."));
    return t;
  }

  const MAX_CHUNK = 180;

  /** Split one line into chunks of whole sentences, each at most about MAX_CHUNK characters. */
  function chunks(text) {
    // A sentence ends at . ! ? or … before a capital letter or a quote. "Linie 2. Uns" is not split:
    // after a digit the period can be part of a date ("am 1. Januar").
    const sentences = text.split(/(?<=[^\d\s][.!?…]|[!?…])\s+(?=[A-ZÄÖÜ„"»])/).filter((s) => s.trim());
    const parts = [];
    sentences.forEach((s) => {
      // A very long sentence is split at commas, so no utterance gets near Chrome's 15-second limit.
      while (s.length > MAX_CHUNK + 40) {
        const cut = s.lastIndexOf(", ", MAX_CHUNK);
        if (cut < 40) break;
        parts.push(s.slice(0, cut + 1));
        s = s.slice(cut + 2);
      }
      parts.push(s);
    });
    const out = [];
    parts.forEach((p) => {
      const last = out.length - 1;
      if (last >= 0 && out[last].length + 1 + p.length <= MAX_CHUNK) out[last] += " " + p;
      else out.push(p);
    });
    return out.length ? out : [text];
  }

  // ------------------------------------------------------------------ playback

  function utterance(line, slot = 0, text = line.t) {
    const u = new SpeechSynthesisUtterance(text);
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

  function createTtsPlayer({ onLine, onState } = {}) {
    let lines = [];
    let cast = new Map();
    let index = 0;
    let part = 0;
    let parts = [];
    let state = "idle";
    let current = null;
    let gapTimer = null;
    let token = 0;

    const setState = (s) => { state = s; onState && onState(s, index, lines.length); };

    /** Speak chunk p of line i, then the next chunk or the next line. */
    function speakAt(i, p, myToken) {
      if (myToken !== token) return;
      if (i >= lines.length) { index = lines.length; current = null; setState("ended"); return; }
      const l = lines[i];
      if (i !== index || p === 0) parts = chunks(speechText(l.t));
      index = i;
      part = p;
      if (p === 0) onLine && onLine(i);
      current = utterance(l, cast.get(`${l.s || ""}|${l.g === "m" ? "m" : "f"}`) || 0, parts[p]);
      current.onend = () => {
        if (myToken !== token) return;
        if (p + 1 < parts.length) { speakAt(i, p + 1, myToken); return; }
        const nextSpeakerChanges = lines[i + 1] && lines[i + 1].s !== lines[i].s;
        gapTimer = setTimeout(() => speakAt(i + 1, 0, myToken), nextSpeakerChanges ? 450 : 150);
      };
      current.onerror = (e) => {
        if (myToken !== token || e.error === "interrupted" || e.error === "canceled") return;
        setState("error");
      };
      synth.speak(current);
      if (state !== "playing") setState("playing");
    }

    /** Start at line i, chunk p, after a short wait: Safari drops an utterance spoken right after cancel(). */
    function startAt(i, p) {
      token++;
      const myToken = token;
      setTimeout(() => speakAt(i, p, myToken), 60);
    }

    return {
      get state() { return state; },
      get index() { return index; },
      play(script, from = 0) {
        if (!available) { setState("error"); return; }
        this.stop(true);
        lines = script || [];
        cast = castFor(lines);
        index = -1;
        startAt(from, 0);
      },
      // synth.pause() does not work with online voices in Chrome and not at all on Android.
      // Pause cancels the speech instead, and resume reads the current chunk (a sentence or two) again.
      pause() {
        if (state !== "playing") return;
        this.stop(true);
        setState("paused");
      },
      resume() {
        if (state !== "paused") return;
        setState("playing");
        startAt(index, part);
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

  // ------------------------------------------------------------------ recorded audio

  /**
   * Recorded audio: tools/gen-audio.py renders every script line with Microsoft neural voices
   * (edge-tts) into app/audio/<key>.mp3 and lists the keys in app/audio/index.js
   * (window.DTB_AUDIO). The key is a hash of the voice and the spoken text, so an edited line has
   * no file any more. A script plays from files only when every line has one; otherwise the
   * browser voices read it.
   *
   * Voices: the first woman and the first man of a script speak de-DE. A second speaker of the
   * same gender speaks Austrian German (the closest to de-DE), a third one Swiss German.
   */
  const RECORDED_VOICES = {
    f: ["de-DE-TanjaNeural", "de-AT-IngridNeural", "de-CH-LeniNeural"],
    m: ["de-DE-ChristophNeural", "de-AT-JonasNeural", "de-CH-JanNeural"],
  };
  const AUDIO_DIR = "audio/";
  const recordedKeys = () => window.DTB_AUDIO || null;

  /** 64-bit FNV-1a (two 32-bit halves) over the UTF-8 bytes, as 16 hex digits. */
  function hash64(str) {
    const bytes = new TextEncoder().encode(str);
    let a = 0x811c9dc5, b = 0x9747b28c;
    for (const x of bytes) {
      a = Math.imul(a ^ x, 16777619) >>> 0;
      b = Math.imul(b ^ x, 16777619) >>> 0;
    }
    return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
  }

  const recordedVoice = (line, slot) => {
    const pool = RECORDED_VOICES[line.g === "m" ? "m" : "f"];
    return pool[Math.min(slot, pool.length - 1)];
  };

  /** File jobs for one script: [{ key, voice, text }] in line order. */
  function recordingJobs(script) {
    const cast = castFor(script);
    return (script || []).map((l) => {
      const voice = recordedVoice(l, cast.get(`${l.s || ""}|${l.g === "m" ? "m" : "f"}`) || 0);
      const text = speechText(l.t);
      return { key: hash64(`${voice}|${text}`), voice, text };
    });
  }

  function hasRecording(script) {
    const keys = recordedKeys();
    if (!keys || !script || !script.length || typeof Audio !== "function" || typeof TextEncoder !== "function") return false;
    return recordingJobs(script).every((j) => keys.has(j.key));
  }

  /** Plays a script from the recorded files. onFail(i) is called when the file of line i cannot play. */
  function createFilePlayer({ onLine, onState, onFail } = {}) {
    let lines = [];
    let files = [];
    let index = 0;
    let state = "idle";
    let audio = null;
    let next = null;
    let gapTimer = null;
    let token = 0;

    const setState = (s) => { state = s; onState && onState(s, index, lines.length); };
    const load = (i) => {
      const a = new Audio(AUDIO_DIR + files[i].key + ".mp3");
      a.preload = "auto";
      return a;
    };

    function playAt(i, myToken) {
      if (myToken !== token) return;
      if (i >= lines.length) { index = lines.length; audio = null; setState("ended"); return; }
      index = i;
      onLine && onLine(i);
      audio = next && next.i === i ? next.a : load(i);
      next = i + 1 < lines.length ? { i: i + 1, a: load(i + 1) } : null;
      audio.playbackRate = config.rate;
      audio.onended = () => {
        if (myToken !== token) return;
        const nextSpeakerChanges = lines[i + 1] && lines[i + 1].s !== lines[i].s;
        gapTimer = setTimeout(() => playAt(i + 1, myToken), nextSpeakerChanges ? 450 : 150);
      };
      const fail = () => { if (myToken === token) { token++; onFail ? onFail(i) : setState("error"); } };
      audio.onerror = fail;
      const p = audio.play();
      if (p && p.catch) p.catch((e) => { if (!e || e.name !== "AbortError") fail(); });
      if (state !== "playing") setState("playing");
    }

    return {
      get state() { return state; },
      get index() { return index; },
      play(script, from = 0) {
        this.stop(true);
        lines = script || [];
        files = recordingJobs(lines);
        next = null;
        token++;
        playAt(from, token);
      },
      pause() {
        if (state !== "playing") return;
        clearTimeout(gapTimer);
        if (audio) audio.pause();
        setState("paused");
      },
      resume() {
        if (state !== "paused") return;
        setState("playing");
        // Paused in the gap between two lines: the current line has ended, go on with the next.
        if (audio && audio.ended) audio.onended();
        else if (audio) audio.play().catch(() => {});
      },
      stop(silent) {
        token++;
        clearTimeout(gapTimer);
        if (audio) { audio.onended = audio.onerror = null; audio.pause(); }
        audio = null;
        if (!silent) setState("stopped");
      },
    };
  }

  /**
   * The player for the Hören parts: recorded files when the script has them (and they are not
   * switched off), the browser voices otherwise. When a file fails, the browser voices go on
   * from that line.
   */
  const players = new Set();

  function createPlayer({ onLine, onState } = {}) {
    const tts = createTtsPlayer({ onLine, onState });
    let active = tts;
    let script = [];
    const file = createFilePlayer({
      onLine, onState,
      onFail: (i) => { active = tts; tts.play(script, i); },
    });
    const player = {
      get state() { return active.state; },
      get index() { return active.index; },
      get recorded() { return active === file; },
      play(s, from = 0) {
        file.stop(true);
        tts.stop(true);
        script = s || [];
        active = config.recorded !== false && hasRecording(script) ? file : tts;
        active.play(script, from);
      },
      pause() { active.pause(); },
      resume() { active.resume(); },
      stop(silent) { active.stop(silent); },
    };
    players.add(player);
    return player;
  }

  /** Speak a single short text (e.g. one examiner question). */
  function say(text, g = "f") {
    if (!available) return;
    synth.cancel();
    synth.speak(utterance({ s: "", g, t: text }, 0, speechText(text)));
  }

  return {
    available,
    voices: () => voices.slice(),
    onVoices: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    configure: (c) => { config = { ...config, ...c }; },
    voiceFor,
    isNatural,
    hasRecording,
    recordingJobs,
    canSpeak: (script) => (available && voices.length > 0) || (config.recorded !== false && hasRecording(script)),
    castFor,
    speechText,
    chunks,
    createPlayer,
    say,
    stopAll: () => {
      players.forEach((p) => p.stop(true));
      players.clear();
      if (available) synth.cancel();
    },
  };
})();
