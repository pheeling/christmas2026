(function () {
  "use strict";

  // Note frequencies (Hz) for C major / holiday bells
  var NOTE = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.00,
    A4: 440.00,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.00,
    C6: 1046.50
  };

  // Jingle Bells chorus in beats (136 BPM)
  var MELODY = [
    // "Jingle bells, jingle bells, jingle all the way"
    { n: "E5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 2 },
    { n: "E5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 2 },
    { n: "E5", b: 1 }, { n: "G5", b: 1 }, { n: "C5", b: 1.5 }, { n: "D5", b: 0.5 },
    { n: "E5", b: 4 },

    // "Oh what fun it is to ride in a one-horse open sleigh"
    { n: "F5", b: 1 }, { n: "F5", b: 1 }, { n: "F5", b: 1.5 }, { n: "F5", b: 0.5 },
    { n: "F5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 0.5 }, { n: "E5", b: 0.5 },
    { n: "E5", b: 1 }, { n: "D5", b: 1 }, { n: "D5", b: 1 }, { n: "E5", b: 1 },
    { n: "D5", b: 2 }, { n: "G5", b: 2 },

    // "Jingle bells, jingle bells, jingle all the way"
    { n: "E5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 2 },
    { n: "E5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 2 },
    { n: "E5", b: 1 }, { n: "G5", b: 1 }, { n: "C5", b: 1.5 }, { n: "D5", b: 0.5 },
    { n: "E5", b: 4 },

    // "Oh what fun it is to ride in a one-horse open sleigh!"
    { n: "F5", b: 1 }, { n: "F5", b: 1 }, { n: "F5", b: 1.5 }, { n: "F5", b: 0.5 },
    { n: "F5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 1 }, { n: "E5", b: 0.5 }, { n: "E5", b: 0.5 },
    { n: "G5", b: 1 }, { n: "G5", b: 1 }, { n: "F5", b: 1 }, { n: "D5", b: 1 },
    { n: "C5", b: 4 }
  ];

  // Warm bass accompaniment on downbeats (1 note every 2 beats across the 64-beat chorus)
  var BASS_PATTERN = [
    "C4", "G4", "C4", "G4",
    "C4", "G4", "C4", "G4",
    "F4", "C4", "F4", "C4",
    "D4", "G4", "G4", "G4",
    "C4", "G4", "C4", "G4",
    "C4", "G4", "C4", "G4",
    "F4", "C4", "F4", "C4",
    "G4", "G4", "C4", "C4"
  ];

  var TEMPO_BPM = 136;
  var BEAT_SEC = 60 / TEMPO_BPM;

  var ctx = null;
  var masterGain = null;
  var isPlaying = false;
  var userMuted = false;
  var schedulerId = null;
  var noteIndex = 0;
  var bassStep = 0;
  var nextNoteTime = 0;
  var nextBassTime = 0;

  function ensureContext() {
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.42;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playBellNote(freq, startTime, duration, volume) {
    if (!ctx || !masterGain || !freq) return;
    var vol = volume || 0.22;
    var dur = Math.max(0.18, duration);

    // Fundamental sine wave for pure celesta/music-box tone
    var osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    // Gentle octave overtone for bright holiday bell shimmer
    var osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    var gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(0.0001, startTime);
    gain1.gain.linearRampToValueAtTime(vol, startTime + 0.012);
    gain1.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    var gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.0001, startTime);
    gain2.gain.linearRampToValueAtTime(vol * 0.22, startTime + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0005, startTime + dur * 0.55);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(masterGain);
    gain2.connect(masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + dur + 0.04);
    osc2.stop(startTime + dur + 0.04);
  }

  function playWarmBass(freq, startTime, duration) {
    if (!ctx || !masterGain || !freq) return;
    var osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 0.5, startTime);

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.09, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  function scheduleAhead() {
    if (!isPlaying || !ctx) return;

    var lookahead = 0.25;
    while (nextNoteTime < ctx.currentTime + lookahead) {
      var step = MELODY[noteIndex];
      var durSec = step.b * BEAT_SEC;
      playBellNote(NOTE[step.n], nextNoteTime, Math.max(0.32, durSec * 1.1), 0.22);

      nextNoteTime += durSec;
      noteIndex = (noteIndex + 1) % MELODY.length;
    }

    while (nextBassTime < ctx.currentTime + lookahead) {
      var bassName = BASS_PATTERN[bassStep];
      playWarmBass(NOTE[bassName], nextBassTime, BEAT_SEC * 1.85);
      nextBassTime += BEAT_SEC * 2;
      bassStep = (bassStep + 1) % BASS_PATTERN.length;
    }
  }

  function startLoop() {
    var audioCtx = ensureContext();
    if (!audioCtx || isPlaying) return;

    isPlaying = true;
    noteIndex = 0;
    bassStep = 0;
    var startAt = audioCtx.currentTime + 0.05;
    nextNoteTime = startAt;
    nextBassTime = startAt;

    scheduleAhead();
    schedulerId = window.setInterval(scheduleAhead, 60);
  }

  function stopLoop() {
    isPlaying = false;
    if (schedulerId !== null) {
      window.clearInterval(schedulerId);
      schedulerId = null;
    }
  }

  window.ChristmasAudio = {
    startOnInteraction: function () {
      if (userMuted || isPlaying) return isPlaying;
      startLoop();
      return isPlaying;
    },

    toggle: function () {
      if (isPlaying) {
        userMuted = true;
        stopLoop();
      } else {
        userMuted = false;
        startLoop();
      }
      return isPlaying;
    },

    isPlaying: function () {
      return isPlaying;
    },

    playTreeChime: function () {
      if (userMuted) return;
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime + 0.01;
      playBellNote(NOTE.E5, t, 0.35, 0.18);
      playBellNote(NOTE.G5, t + 0.08, 0.35, 0.18);
      playBellNote(NOTE.C6, t + 0.16, 0.55, 0.2);
    },

    playPresentOpen: function () {
      var audioCtx = ensureContext();
      if (!audioCtx) return;
      var t = audioCtx.currentTime + 0.01;
      var chord = ["C5", "E5", "G5", "C6"];
      for (var i = 0; i < chord.length; i++) {
        playBellNote(NOTE[chord[i]], t + i * 0.085, 0.75, 0.24);
      }
      playBellNote(NOTE.G5, t + 0.38, 0.65, 0.16);
      playBellNote(NOTE.C6, t + 0.48, 0.9, 0.22);
    }
  };
})();
