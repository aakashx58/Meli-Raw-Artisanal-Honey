export type VarietyId = 'wildflower' | 'acacia' | 'buckwheat';

export interface HoneyVariety {
  id: VarietyId;
  name: string;
  eyebrow: string;
  subtitle: string;
  paragraph: string;
  gamma: number;
  multiply: [number, number, number];
  desaturate: number;
  accent: string;
  price: number;
  weight: string;
  origin: string;
  notes: string;
  pairing: string;
}

export const HONEY_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261207_063151_ca6033b8-8ca9-453f-af87-b8cfc22aab3a.mp4';

export const HONEY_VARIETIES: HoneyVariety[] = [
  {
    id: 'wildflower',
    name: 'Wildflower',
    eyebrow: 'RAW WILDFLOWER',
    subtitle: 'SLOW BY NATURE',
    paragraph:
      "Pure, raw honey, harvested from wildflowers in untouched landscapes. Rich in flavor, full of nature's goodness, and crafted the slow, natural way.",
    gamma: 1.0,
    multiply: [1.0, 1.0, 1.0],
    desaturate: 0.0,
    accent: '#E89A1C',
    price: 24,
    weight: '350 g',
    origin: 'High-meadow summer bloom',
    notes: 'Warm amber, orchard blossom, soft beeswax finish',
    pairing: 'Aged sheep cheese, sourdough toast, chamomile infusion',
  },
  {
    id: 'acacia',
    name: 'Acacia',
    eyebrow: 'RAW ACACIA',
    subtitle: 'LIGHT AS MORNING',
    paragraph:
      'Pale, delicate and slow to crystallise. Gathered from acacia blossom in early spring, with a clean floral sweetness that melts into tea and fruit.',
    gamma: 0.62,
    multiply: [1.1, 1.16, 1.32],
    desaturate: 0.12,
    accent: '#F0CD64',
    price: 28,
    weight: '350 g',
    origin: 'Early-spring woodland groves',
    notes: 'Translucent gold, white blossom, crisp vanilla nectar',
    pairing: 'Oolong tea, poached pears, fresh ricotta',
  },
  {
    id: 'buckwheat',
    name: 'Buckwheat',
    eyebrow: 'RAW BUCKWHEAT',
    subtitle: 'DEEP AND MALTY',
    paragraph:
      'Dark, bold and almost savoury. Late-summer buckwheat honey with notes of molasses and toasted grain, made for warm bread, cheese and dark rye.',
    gamma: 1.5,
    multiply: [0.62, 0.4, 0.3],
    desaturate: 0.0,
    accent: '#703610',
    price: 26,
    weight: '350 g',
    origin: 'Late-summer hillside fields',
    notes: 'Mahogany amber, roasted malt, spiced dark caramel',
    pairing: 'Dark rye, blue-veined cheese, roasted figs',
  },
];
