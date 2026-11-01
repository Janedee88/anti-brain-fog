import { TippsService } from '../application/tipps-service.js';
import { FesteTippsammlung } from '../infrastructure/feste-tippsammlung.js';

// Eine gemeinsame Quelle für alle Seiten, damit derselbe Hack nicht an zwei Stellen gleichzeitig erscheint.
export const tipps = new TippsService({ sammlung: new FesteTippsammlung() });
