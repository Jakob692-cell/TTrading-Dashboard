// Tiny leveled logger with an in-memory ring buffer (exposed via /api/logs for the diagnostics panel).
const ring = [];
const MAX = 500;
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
let threshold = LEVELS[process.env.ATLAS_LOG ?? 'info'] ?? 20;

function emit(level, msg) {
  const rec = { t: Date.now(), level, msg: String(msg) };
  ring.push(rec); if (ring.length > MAX) ring.shift();
  if (LEVELS[level] >= threshold) {
    const line = `${new Date(rec.t).toISOString().slice(11, 19)} ${level.toUpperCase().padEnd(5)} ${rec.msg}`;
    (level === 'error' || level === 'warn' ? console.error : console.log)(line);
  }
}

export const log = {
  debug: (m) => emit('debug', m),
  info: (m) => emit('info', m),
  warn: (m) => emit('warn', m),
  error: (m) => emit('error', m),
  recent: (n = 200) => ring.slice(-n),
  setLevel: (l) => { threshold = LEVELS[l] ?? threshold; },
};
