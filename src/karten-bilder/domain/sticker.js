// Die mitgelieferten Sticker. Schlicht gezeichnet, in den Pastellfarben der App, alle quadratisch (48 × 48).
const S = (id, name, inhalt) => ({ id, name, inhalt });

export const STICKER = Object.freeze([
  S('stern', 'Stern', '<path d="M24 5l5.6 12.2 13.3 1.5-9.9 9 2.8 13.1L24 34l-11.8 6.8 2.8-13.1-9.9-9 13.3-1.5z" fill="#f8dc86" stroke="#c18a00" stroke-width="2.4" stroke-linejoin="round"/>'),
  S('haken', 'Haken', '<circle cx="24" cy="24" r="19" fill="#c4ecd2" stroke="#2e9e6b" stroke-width="2.4"/><path d="M14 25l7 7 13-15" fill="none" stroke="#2e9e6b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'),
  S('achtung', 'Achtung', '<path d="M24 6L44 41H4z" fill="#ffdcb8" stroke="#e5812f" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 18v10" stroke="#b85c12" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="35" r="2.4" fill="#b85c12"/>'),
  S('frage', 'Frage', '<circle cx="24" cy="24" r="19" fill="#d3e5fb" stroke="#3a78d8" stroke-width="2.4"/><path d="M18 19a6 6 0 1 1 9 5c-2 1.2-3 2.2-3 4.5" fill="none" stroke="#2f5fae" stroke-width="3.6" stroke-linecap="round"/><circle cx="24" cy="35" r="2.4" fill="#2f5fae"/>'),
  S('pfeil', 'Pfeil', '<path d="M6 19h22V9l16 15-16 15V29H6z" fill="#e0d9f8" stroke="#8f6bd8" stroke-width="2.4" stroke-linejoin="round"/>'),
  S('idee', 'Idee', '<path d="M24 5a13 13 0 0 0-7 24c1.4 1 2 2.2 2 3.8V35h10v-2.2c0-1.6.6-2.8 2-3.8A13 13 0 0 0 24 5z" fill="#fff0a8" stroke="#c18a00" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 40h10M20.5 44h7" stroke="#c18a00" stroke-width="2.6" stroke-linecap="round"/>'),
  S('flagge', 'Flagge', '<path d="M10 43V6" stroke="#8a4b55" stroke-width="3.2" stroke-linecap="round"/><path d="M10 8h27l-6 9 6 9H10z" fill="#fbd0d6" stroke="#d4533f" stroke-width="2.4" stroke-linejoin="round"/>'),
  S('ort', 'Ort', '<path d="M24 44S10 30 10 19a14 14 0 0 1 28 0c0 11-14 25-14 25z" fill="#fcd9c6" stroke="#e5812f" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="19" r="5.5" fill="#fff" stroke="#e5812f" stroke-width="2.4"/>'),
  S('markierung', 'Markierung', '<ellipse cx="24" cy="24" rx="20" ry="13" fill="none" stroke="#d4533f" stroke-width="3.2" transform="rotate(-8 24 24)"/>')
]);

export function stickerSvg(id) {
  const sticker = STICKER.find(s => s.id === id);
  return sticker ? `<svg viewBox="0 0 48 48" role="img" aria-label="${sticker.name}">${sticker.inhalt}</svg>` : '';
}
