import type { Sprache } from '../types';

/** Hilfssprachen: Name in der eigenen Sprache und Kürzel. */
export const SPRACHEN: Record<Sprache, { name: string; kurz: string; deutsch: string }> = {
  sk: { name: 'Slovenčina', kurz: 'SK', deutsch: 'Slowakisch' },
  hu: { name: 'Magyar', kurz: 'HU', deutsch: 'Ungarisch' },
  ro: { name: 'Română', kurz: 'RO', deutsch: 'Rumänisch' },
};

export const SPRACH_IDS = Object.keys(SPRACHEN) as Sprache[];
