'use strict';
// Talking to the app with their own voice: the browser's speech recognition, which asks for the microphone itself the first time.
// Where the words can be worked out on the device, that is used. Some browsers have none (Brave), or only on a safe address
// (https or localhost); then the sentences to choose from are there as before, and one line says why.
const Ear = {
  SR: window.SpeechRecognition || window.webkitSpeechRecognition, r: null, no: '', el: id => document.getElementById(id),
  WHY: {http: 'The microphone needs an address that begins with https.', none: 'This browser can’t turn speech into words. Choose or type it.', refused: 'The microphone isn’t allowed. You can allow it in the browser’s site settings.'},
  /** [use].heard: what they said. */
  init(use) { this.use = use; if (!isSecureContext) this.no = 'http'; else if (!this.SR || navigator.brave) this.no = 'none'; else try { this.SR.available?.({langs: ['en-IN'], processLocally: true})?.then(q => { this.near = q === 'available'; }, () => {}); } catch {} },
  tell(t, live = false) { const e = this.el('hear'); e.textContent = t; e.classList.toggle('live', live); },
  start() {
    this.stop(); if (this.no) { this.tell(this.WHY[this.no]); return; } const r = this.r = new this.SR(); r.lang = 'en-IN'; r.interimResults = true; if (this.near) r.processLocally = true; this.tell('Allow the microphone, then just talk.');
    r.onstart = () => { if (this.r === r) this.tell('Listening. Just talk.', true); };
    r.onresult = e => { if (this.r !== r) return; const q = e.results[e.results.length - 1], t = q[0].transcript.trim(); if (!t) return; this.tell(t, true); if (q.isFinal) { this.r = null; this.use.heard(t); } };
    r.onerror = e => { if (this.r !== r) return; if (/not-allowed/.test(e.error)) this.tell(this.WHY.refused); else if (/network|service|language|audio-capture/.test(e.error)) { if (e.error !== 'audio-capture') this.no = 'none'; this.tell(e.error === 'audio-capture' ? 'There is no microphone here.' : this.WHY.none); } else this.tell('I heard nothing. Press the microphone and try again.'); this.r = null; };
    r.onend = () => { if (this.r !== r) return; this.r = null; this.tell('I heard nothing. Press the microphone and try again.'); }; try { r.start(); } catch { this.r = null; this.no = 'none'; this.tell(this.WHY.none); }
  },
  stop() { const r = this.r; this.r = null; try { r?.abort(); } catch {} },
};
