// Value Object: ein Symbol, das kurz aufblitzt.
export class Symbol_ {
  constructor(schluessel, zeichen) {
    Object.assign(this, { schluessel, zeichen });
    Object.freeze(this);
  }
}

export const SYMBOLE = Object.freeze([
  new Symbol_('kreis', '●'),
  new Symbol_('dreieck', '▲'),
  new Symbol_('quadrat', '■'),
  new Symbol_('raute', '◆'),
  new Symbol_('stern', '★'),
  new Symbol_('kreuz', '✚')
]);
