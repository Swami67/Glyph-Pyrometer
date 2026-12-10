/**
 * Level definitions for G1266: Glyph Pyrometer.
 * Level 1: Introductory Two-Node Court (no active desert winds).
 * Level 2: Windward Multi-Node Network (4 nodes, 3 rails, 3 kilns, eroding winds).
 */
export const LEVELS = [
  {
    id: 1,
    title: 'Level 1: Two-Node Court',
    subtitle: 'Match filament colors to regulate both kilns before fragile cores melt.',
    windEnabled: false,
    playerSpawn: { x: 545, y: 530 },
    platforms: [
      { id: 'l1-ground', x: 0, y: 584, w: 1120, h: 56, kind: 'ground' },
      { id: 'l1-plinth', x: 455, y: 500, w: 210, h: 20, kind: 'stone' },
      { id: 'l1-west', x: 90, y: 480, w: 290, h: 24, kind: 'monolith' },
      { id: 'l1-east', x: 740, y: 480, w: 290, h: 24, kind: 'monolith' },
      { id: 'l1-bridge', x: 345, y: 382, w: 430, h: 24, kind: 'obelisk' },
    ],
    pillars: [],
    rails: [
      {
        id: 'r1-west',
        label: 'West Kiln Rail',
        x1: 120,
        x2: 345,
        y: 422,
        slotIds: ['s1-w1', 's1-w2'],
      },
      {
        id: 'r1-bridge',
        label: 'Sun Bridge Rail',
        x1: 390,
        x2: 730,
        y: 324,
        slotIds: ['s1-b1', 's1-b2'],
      },
      {
        id: 'r1-east',
        label: 'East Kiln Rail',
        x1: 775,
        x2: 1000,
        y: 422,
        slotIds: ['s1-e1', 's1-e2'],
      },
    ],
    slots: [
      { id: 's1-w1', railId: 'r1-west', x: 165, y: 422, kilnId: 'k1-west', neighbors: ['s1-w2'] },
      { id: 's1-w2', railId: 'r1-west', x: 305, y: 422, kilnId: null, neighbors: ['s1-w1', 's1-b1'] },
      { id: 's1-b1', railId: 'r1-bridge', x: 435, y: 324, kilnId: null, neighbors: ['s1-w2', 's1-b2'] },
      { id: 's1-b2', railId: 'r1-bridge', x: 685, y: 324, kilnId: null, neighbors: ['s1-b1', 's1-e1'] },
      { id: 's1-e1', railId: 'r1-east', x: 815, y: 422, kilnId: null, neighbors: ['s1-b2', 's1-e2'] },
      { id: 's1-e2', railId: 'r1-east', x: 955, y: 422, kilnId: 'k1-east', neighbors: ['s1-e1'] },
    ],
    nodes: [
      { id: 'n1', label: 'Node 1', charge: 'positive', filament: 'amber', slotId: 's1-b1' },
      { id: 'n2', label: 'Node 2', charge: 'negative', filament: 'cyan', slotId: 's1-b2' },
    ],
    kilns: [
      {
        id: 'k1-west',
        label: 'West Kiln',
        x: 68,
        y: 416,
        w: 58,
        h: 64,
        slotId: 's1-w1',
        targetFilament: 'emerald',
        initialHeat: 14,
        heatRate: 3.6,
      },
      {
        id: 'k1-east',
        label: 'East Kiln',
        x: 994,
        y: 416,
        w: 58,
        h: 64,
        slotId: 's1-e2',
        targetFilament: 'amber',
        initialHeat: 18,
        heatRate: 3.9,
      },
    ],
  },
];
