// Each pair of levels belongs to this fictional profile and its illustrative cap.
export const player = {
  name: "Iron Atlas",
  tag: "#8YQ2UPLJ",
  clan: "Obsidian Guard",
  townHall: 17,
  builderHall: 10,
  experience: 246,
  trophies: 5824,
  bestTrophies: 6102,
  warStars: 1648,
  donations: 3240,
  received: 1816,
};

export const villages = [
  { id: "home", name: "Home Village", hall: `Town Hall ${player.townHall}` },
  { id: "builder", name: "Builder Base", hall: `Builder Hall ${player.builderHall}` },
];

export const categories = [
  {
    id: "heroes", village: "home", name: "Heroes", units: [
      ["Barbarian King", 98, 100],
      ["Archer Queen", 100, 100],
      ["Grand Warden", 74, 75],
      ["Royal Champion", 46, 50],
      ["Minion Prince", 85, 90],
    ],
  },
  {
    id: "troops", village: "home", name: "Troops", units: [
      ["Barbarian", 12, 12],
      ["Archer", 12, 12],
      ["Giant", 12, 13],
      ["Goblin", 9, 9],
      ["Wall Breaker", 12, 13],
      ["Balloon", 11, 12],
      ["Wizard", 13, 13],
      ["Healer", 9, 10],
      ["Dragon", 12, 12],
      ["P.E.K.K.A", 11, 12],
      ["Baby Dragon", 10, 11],
      ["Miner", 10, 11],
      ["Electro Dragon", 8, 8],
      ["Yeti", 6, 7],
      ["Dragon Rider", 4, 5],
      ["Electro Titan", 4, 4],
      ["Root Rider", 3, 4],
      ["Thrower", 2, 3],
      ["Minion", 12, 13],
      ["Hog Rider", 13, 13],
      ["Valkyrie", 11, 12],
      ["Golem", 13, 14],
      ["Witch", 7, 7],
      ["Lava Hound", 6, 7],
      ["Bowler", 8, 9],
      ["Ice Golem", 8, 8],
      ["Headhunter", 3, 3],
      ["Apprentice Warden", 4, 5],
      ["Druid", 4, 4],
      ["Furnace", 2, 4],
    ],
  },
  {
    id: "super-troops", village: "home", name: "Super Troops", units: [
      ["Super Barbarian", 12, 12],
      ["Super Archer", 12, 12],
      ["Super Giant", 12, 13],
      ["Sneaky Goblin", 9, 9],
      ["Super Wall Breaker", 12, 13],
      ["Rocket Balloon", 11, 12],
      ["Super Wizard", 13, 13],
      ["Super Dragon", 12, 12],
      ["Inferno Dragon", 10, 11],
      ["Super Miner", 10, 11],
      ["Super Yeti", 6, 7],
      ["Super Minion", 12, 13],
      ["Super Hog Rider", 13, 13],
      ["Super Valkyrie", 11, 12],
      ["Super Witch", 7, 7],
      ["Ice Hound", 6, 7],
      ["Super Bowler", 8, 9],
    ],
  },
  {
    id: "spells", village: "home", name: "Spells", units: [
      ["Lightning Spell", 11, 12],
      ["Healing Spell", 10, 10],
      ["Rage Spell", 6, 6],
      ["Jump Spell", 5, 5],
      ["Freeze Spell", 7, 7],
      ["Clone Spell", 8, 9],
      ["Invisibility Spell", 4, 4],
      ["Recall Spell", 5, 6],
      ["Revive Spell", 3, 4],
      ["Poison Spell", 10, 11],
      ["Earthquake Spell", 5, 5],
      ["Haste Spell", 5, 5],
      ["Skeleton Spell", 8, 9],
      ["Bat Spell", 6, 7],
      ["Overgrowth Spell", 4, 4],
      ["Ice Block Spell", 3, 4],
    ],
  },
  {
    id: "siege", village: "home", name: "Siege Machines", units: [
      ["Wall Wrecker", 5, 5],
      ["Battle Blimp", 4, 5],
      ["Stone Slammer", 5, 5],
      ["Siege Barracks", 5, 5],
      ["Log Launcher", 5, 5],
      ["Flame Flinger", 4, 5],
      ["Battle Drill", 4, 5],
      ["Troop Launcher", 3, 4],
    ],
  },
  {
    id: "pets", village: "home", name: "Pets", units: [
      ["L.A.S.S.I", 12, 15],
      ["Electro Owl", 13, 15],
      ["Mighty Yak", 11, 15],
      ["Unicorn", 15, 15],
      ["Frosty", 8, 10],
      ["Diggy", 10, 10],
      ["Poison Lizard", 7, 10],
      ["Phoenix", 10, 10],
      ["Spirit Fox", 9, 10],
      ["Angry Jelly", 8, 10],
      ["Sneezy", 6, 10],
    ],
  },
  {
    id: "equipment", village: "home", name: "Hero Equipment", units: [
      ["Barbarian Puppet", 15, 18, "Barbarian King"],
      ["Rage Vial", 18, 18, "Barbarian King"],
      ["Earthquake Boots", 15, 18, "Barbarian King"],
      ["Vampstache", 18, 18, "Barbarian King"],
      ["Giant Gauntlet", 24, 27, "Barbarian King"],
      ["Spiky Ball", 23, 27, "Barbarian King"],
      ["Snake Bracelet", 18, 27, "Barbarian King"],
      ["Archer Puppet", 15, 18, "Archer Queen"],
      ["Invisibility Vial", 18, 18, "Archer Queen"],
      ["Giant Arrow", 18, 18, "Archer Queen"],
      ["Healer Puppet", 18, 18, "Archer Queen"],
      ["Frozen Arrow", 24, 27, "Archer Queen"],
      ["Magic Mirror", 22, 27, "Archer Queen"],
      ["Action Figure", 18, 27, "Archer Queen"],
      ["Eternal Tome", 18, 18, "Grand Warden"],
      ["Life Gem", 15, 18, "Grand Warden"],
      ["Rage Gem", 18, 18, "Grand Warden"],
      ["Healing Tome", 18, 18, "Grand Warden"],
      ["Fireball", 25, 27, "Grand Warden"],
      ["Lavaloon Puppet", 15, 27, "Grand Warden"],
      ["Heroic Torch", 18, 27, "Grand Warden"],
      ["Royal Gem", 15, 18, "Royal Champion"],
      ["Seeking Shield", 18, 18, "Royal Champion"],
      ["Hog Rider Puppet", 18, 18, "Royal Champion"],
      ["Haste Vial", 18, 18, "Royal Champion"],
      ["Rocket Spear", 22, 27, "Royal Champion"],
      ["Electro Boots", 24, 27, "Royal Champion"],
      ["Dark Orb", 18, 18, "Minion Prince"],
      ["Henchmen Puppet", 15, 18, "Minion Prince"],
      ["Metal Pants", 15, 18, "Minion Prince"],
      ["Noble Iron", 12, 18, "Minion Prince"],
      ["Dark Crown", 18, 27, "Minion Prince"],
    ],
  },
  {
    id: "builder-heroes", village: "builder", name: "Heroes", units: [
      ["Battle Machine", 34, 35],
      ["Battle Copter", 31, 35],
    ],
  },
  {
    id: "builder-troops", village: "builder", name: "Troops", units: [
      ["Raged Barbarian", 20, 20],
      ["Sneaky Archer", 20, 20],
      ["Boxer Giant", 19, 20],
      ["Beta Minion", 20, 20],
      ["Bomber", 18, 20],
      ["Baby Dragon", 20, 20],
      ["Cannon Cart", 19, 20],
      ["Night Witch", 18, 20],
      ["Drop Ship", 18, 20],
      ["Power P.E.K.K.A", 20, 20],
      ["Hog Glider", 18, 20],
      ["Electrofire Wizard", 17, 20],
    ],
  },
];

export const achievements = [
  { name: "War Hero", value: player.warStars, goal: 1000, description: "Clan war stars" },
  { name: "Friend in Need", value: 24382, goal: 25000, description: "Lifetime troop donations" },
  { name: "Games Champion", value: 53760, goal: 100000, description: "Clan Games points" },
];

export const history = {
  period: "November 2026",
  trophies: [
    { date: "Nov 1", total: 5486 },
    { date: "Nov 5", total: 5562 },
    { date: "Nov 9", total: 5528 },
    { date: "Nov 13", total: 5681 },
    { date: "Nov 17", total: 5649 },
    { date: "Nov 21", total: 5740 },
    { date: "Nov 25", total: 5698 },
    { date: "Nov 30", total: player.trophies },
  ],
  donations: [
    { date: "Nov 1–7", sent: 620, received: 340 },
    { date: "Nov 8–14", sent: 780, received: 420 },
    { date: "Nov 15–21", sent: 890, received: 486 },
    { date: "Nov 22–30", sent: 950, received: 570 },
  ],
  upgrades: [
    { date: "Nov 29", category: "heroes", unit: "Grand Warden", before: 73, after: 74 },
    { date: "Nov 26", category: "equipment", unit: "Fireball", before: 24, after: 25 },
    { date: "Nov 22", category: "pets", unit: "Spirit Fox", before: 8, after: 9 },
    { date: "Nov 18", category: "troops", unit: "Dragon", before: 11, after: 12 },
    { date: "Nov 14", category: "spells", unit: "Recall Spell", before: 4, after: 5 },
    { date: "Nov 9", category: "builder-heroes", unit: "Battle Machine", before: 33, after: 34 },
    { date: "Nov 5", category: "siege", unit: "Battle Drill", before: 3, after: 4 },
  ],
};

const numberFormat = new Intl.NumberFormat("en-US");

export function formatNumber(value) {
  return numberFormat.format(value);
}

export function summarizeUnits(units) {
  let maxed = 0;
  let current = 0;
  let maximum = 0;

  for (const [, level, cap] of units) {
    current += level;
    maximum += cap;
    if (level === cap) maxed += 1;
  }

  return {
    count: units.length,
    maxed,
    remaining: maximum - current,
    percent: Math.round((100 * current) / maximum),
  };
}
