import { Game, GameCategory } from '../types/game';

export const REGISTRATION_URL = 'http://tenomixx.com/r/9398D28H';
export const REGISTRATION_FEE_TZS = 13500;
export const CUSTOMER_CARE_PHONE = '0670379405';
export const CUSTOMER_CARE_SMS_URL =
  'sms:+255670379405?body=hellow%20customer%20care%20naomba%20muongozo%20wa%20gamespay.site';
export const WHATSAPP_CHANNEL_URL =
  'https://whatsapp.com/channel/0029VbENKpFBVJlAlX40Kh2p';

export const DEFAULT_EXCHANGE_RATE = 2650;
export const MAX_GAME_REWARD_TZS = 27000;

export interface PlayDurationOption {
  minutes: number;
  label: string;
  rewardTZS: number;
}

export function formatGameDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}Min`;
  }
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hours}hr` : `${hours}hr ${rem}Min`;
}

/**
 * Calculates the top-tier (Option 3) payout in TZS for a given duration.
 * Strictly increases with duration from 15Min (15,000 TSH) up to 1hr 2Min (27,000 TSH max).
 */
export function calculateRewardTZS(durationMinutes: number): number {
  const clamped = Math.max(15, Math.min(62, durationMinutes));
  const scaled = 15000 + ((clamped - 15) * (MAX_GAME_REWARD_TZS - 15000)) / (62 - 15);
  return Math.min(MAX_GAME_REWARD_TZS, Math.round(scaled / 500) * 500);
}

/**
 * Returns the 3 playable duration choices shown when a user taps "PLAY GAME":
 * Option 1: 5Min -> 5,000 TSH
 * Option 2: 10Min -> 10,000 TSH
 * Option 3: Game's top tier (15Min, 25Min, 34Min, 45Min, 55Min, up to 1hr / 1hr 2Min) -> up to 27,000 TSH
 */
export function getPlayDurationOptions(game: Game): PlayDurationOption[] {
  const topMinutes = Math.max(15, game.durationMinutes);
  const topReward = Math.min(MAX_GAME_REWARD_TZS, Math.max(15000, game.rewardTZS));
  return [
    { minutes: 5, label: '5Min', rewardTZS: 5000 },
    { minutes: 10, label: '10Min', rewardTZS: 10000 },
    { minutes: topMinutes, label: formatGameDuration(topMinutes), rewardTZS: topReward },
  ];
}

export const GAME_CATEGORIES: ('Zote' | GameCategory)[] = [
  'Zote',
  'Action',
  'Racing',
  'Adventure',
  'Puzzle',
  'Sports',
  'Strategy',
  'Simulation',
];

type RawGame = Omit<
  Game,
  'id' | 'publishDate' | 'playCount' | 'rewardUSD' | 'rewardTZS' | 'durationLabel'
>;

// First 6 flagship games are PINNED at positions 1-6 (GTA 5 #1, GTA 6 #2, Cyber Truck #3, ...)
// All first 30 games use crisp 640px HD cover images for sharp instant loading.
const RAW_GAMES: RawGame[] = [
  {
    name: 'GTA 5',
    category: 'Action',
    durationMinutes: 60,
    image: '/images/gta-5.jpg',
    description: 'Cheza misheni za Los Santos, endesha magari ya kifahari na shinda zawadi.',
    conditions: 'Chagua muda wa kucheza (5Min, 10Min au 1hr) na kamilisha misheni.',
    gameplayBrief: 'Endesha supercars na kamilisha operesheni mjini.',
    isFeatured: true,
    isNew: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'GTA 6',
    category: 'Action',
    durationMinutes: 62,
    image: '/images/gta-6.jpg',
    description: 'Karibu Vice Beach! Endesha magari ya neon na ufanye misheni za usiku.',
    conditions: 'Chagua muda wa kucheza (5Min, 10Min au 1hr 2Min) na shinda.',
    gameplayBrief: 'Gundua jiji la Vice Beach na kamilisha misheni kali.',
    isFeatured: true,
    isNew: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Cyber Truck',
    category: 'Racing',
    durationMinutes: 55,
    image: '/images/cyber-truck.jpg',
    description: 'Endesha lori la umeme la kisasa kwenye barabara za jangwa na neon.',
    conditions: 'Chagua 5Min, 10Min au 55Min na shinda hadi 25,000 TSH.',
    gameplayBrief: 'Tumia kasi ya umeme na uvuke vizuizi vikali.',
    isFeatured: true,
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Warzone Strike',
    category: 'Action',
    durationMinutes: 58,
    image: '/images/warzone-strike.jpg',
    description: 'Pambana na kikosi chako kwenye uwanja wa mapambano usiku.',
    conditions: 'Chagua muda wako wa kucheza na kamilisha malengo.',
    gameplayBrief: 'Tumia mbinu za kijeshi na silaha za kisasa.',
    isFeatured: true,
    isNew: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Apex Street Race',
    category: 'Racing',
    durationMinutes: 48,
    image: '/images/apex-street-race.jpg',
    description: 'Mbio za hypercars kwenye barabara zenye mwanga wa neon usiku.',
    conditions: 'Maliza mbio ndani ya muda uliochagua.',
    gameplayBrief: 'Tumia nitro kwenye kona kali kuwashinda wapinzani.',
    isFeatured: true,
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'FC Football Pro',
    category: 'Sports',
    durationMinutes: 52,
    image: '/images/fc-football-pro.jpg',
    description: 'Cheza soka la kiwango cha dunia chini ya taa za uwanja usiku.',
    conditions: 'Funga mabao ya ushindi ndani ya muda wako.',
    gameplayBrief: 'Piga pasi za haraka na shuti kali langoni.',
    isFeatured: true,
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Drift Legends',
    category: 'Racing',
    durationMinutes: 34,
    image: '/images/drift-legends.jpg',
    description: 'Kimbia na magari ya drift kwenye barabara za usiku zenye mwanga wa neon.',
    conditions: 'Maliza mbio za drift ndani ya 34Min.',
    gameplayBrief: 'Dhibiti kona kali na utumie nitro kwa wakati sahihi.',
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Soccer Penalty',
    category: 'Sports',
    durationMinutes: 25,
    image: '/images/soccer-penalty.jpg',
    description: 'Piga penalti za ushindi kwenye uwanja uliojaa mashabiki usiku.',
    conditions: 'Funga penalti bora ndani ya muda uliochagua.',
    gameplayBrief: 'Chagua pembe ya goli na piga mpira kwa usahihi.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Sky Pilot',
    category: 'Action',
    durationMinutes: 45,
    image: '/images/sky-pilot.jpg',
    description: 'Rusha ndege ya kivita juu ya mawingu na visiwa vya bahari.',
    conditions: 'Kamilisha misheni za angani.',
    gameplayBrief: 'Epuka makombora na shinda maadui angani.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Jungle Runner',
    category: 'Adventure',
    durationMinutes: 32,
    image: '/images/jungle-runner.jpg',
    description: 'Kimbia na ruka juu ya maporomoko ya maji ndani ya msitu wa kale.',
    conditions: 'Kusanya sarafu za dhahabu.',
    gameplayBrief: 'Ruka kwa wakati sahihi kuepuka mitego ya msituni.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Block Blast',
    category: 'Puzzle',
    durationMinutes: 15,
    image: '/images/block-blast.jpg',
    description: 'Vunja vito vya neon na panga vizuizi kupata pointi nyingi.',
    conditions: 'Pata alama lengwa ndani ya 15Min.',
    gameplayBrief: 'Linganisha rangi na vizuizi vinavyofanana.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Pirate Voyage',
    category: 'Adventure',
    durationMinutes: 42,
    image: '/images/pirate-voyage.jpg',
    description: 'Safiri baharini kutafuta visiwa vya hazina zilizofichwa.',
    conditions: 'Gundua hazina ya kisiwa.',
    gameplayBrief: 'Ongoza meli yako kupita mawimbi makali.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Chess Arena',
    category: 'Strategy',
    durationMinutes: 38,
    image: '/images/chess-arena.jpg',
    description: 'Pambana kwenye ubao wa chess wa dhahabu na fuwele za buluu.',
    conditions: 'Cheza mechi za kimkakati.',
    gameplayBrief: 'Panga hatua zako mapema kumzidi mpinzani.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Truck Highway',
    category: 'Simulation',
    durationMinutes: 40,
    image: '/images/truck-highway.jpg',
    description: 'Endesha lori kubwa kwenye barabara kuu za milimani.',
    conditions: 'Fikisha mizigo kwa wakati.',
    gameplayBrief: 'Dhibiti mwendo kwenye kona na miteremko mikali.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Tennis Pro',
    category: 'Sports',
    durationMinutes: 30,
    image: '/images/tennis-pro.jpg',
    description: 'Onyesha ufundi wako wa tenisi kwenye mashindano ya kimataifa.',
    conditions: 'Shinda seti za mechi.',
    gameplayBrief: 'Piga mpira kwa nguvu na pembe za ushindi.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Castle Defense',
    category: 'Strategy',
    durationMinutes: 50,
    image: '/images/castle-defense.jpg',
    description: 'Linda ngome ya kifalme kwa minara ya mishale ya moto.',
    conditions: 'Zuia mashambulizi ya maadui.',
    gameplayBrief: 'Boresha minara ya ulinzi kila baada ya raundi.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Farm Tycoon',
    category: 'Simulation',
    durationMinutes: 20,
    image: '/images/farm-tycoon.jpg',
    description: 'Lima mazao, vuna na uuze bidhaa za shamba lako.',
    conditions: 'Kamilisha mavuno ya siku.',
    gameplayBrief: 'Pandisha mavuno na boresha zana za kilimo.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Magic Play Quest',
    category: 'Puzzle',
    durationMinutes: 15,
    image: '/images/word-quest.jpg',
    description: 'Unda maneno ya kichawi kutoka kwenye herufi za dhahabu.',
    conditions: 'Tatua mafumbo ya maneno.',
    gameplayBrief: 'Unganisha herufi kwa haraka kuunda maneno sahihi.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Sniper Elite',
    category: 'Action',
    durationMinutes: 54,
    image: '/images/sniper-elite.jpg',
    description: 'Lenga shabaha kwa umakini kutoka mbali katika misheni maalum.',
    conditions: 'Kamilisha misheni zote za shabaha.',
    gameplayBrief: 'Tulia, vuta pumzi, na lenga kwa usahihi.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Football Stars',
    category: 'Sports',
    durationMinutes: 46,
    image: '/images/football-stars.jpg',
    description: 'Cheza mechi kali za soka na ufunge mabao ya ushindi.',
    conditions: 'Shinda mechi za ligi.',
    gameplayBrief: 'Piga pasi za haraka na lenga goli kwa usahihi.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Adventure Quest',
    category: 'Adventure',
    durationMinutes: 28,
    image: '/images/adventure-quest.jpg',
    description: 'Gundua maeneo mapya ya siri na kukusanya hazina zilizofichwa.',
    conditions: 'Kusanya funguo za dhahabu.',
    gameplayBrief: 'Vuka vikwazo na tatua mafumbo njiani.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Puzzle Master',
    category: 'Puzzle',
    durationMinutes: 18,
    image: '/images/puzzle-master.jpg',
    description: 'Pima akili yako kwa kupanga vipande vya rangi na namba.',
    conditions: 'Kamilisha hatua za mafumbo.',
    gameplayBrief: 'Panga vipande vinavyofanana kabla muda haujaisha.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Strategy Battle',
    category: 'Strategy',
    durationMinutes: 44,
    image: '/images/strategy-battle.jpg',
    description: 'Panga jeshi lako na linda ngome yako dhidi ya mashambulizi.',
    conditions: 'Tetea ngome yako.',
    gameplayBrief: 'Weka askari na minara sehemu za kimkakati.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'City Driving',
    category: 'Simulation',
    durationMinutes: 26,
    image: '/images/city-driving.jpg',
    description: 'Endesha gari katikati ya jiji ukifuata sheria na ratiba ya safari.',
    conditions: 'Fikisha abiria salama.',
    gameplayBrief: 'Zingatia taa za barabarani na mwendo salama.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Dungeon Crawler',
    category: 'Adventure',
    durationMinutes: 49,
    image: '/images/dungeon-crawler.jpg',
    description: 'Ingia kwenye mapango ya giza na ushinde majini walinzi.',
    conditions: 'Maliza ghorofa za pango.',
    gameplayBrief: 'Kusanya ngao na upanga imara njiani.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Alien Invasion',
    category: 'Strategy',
    durationMinutes: 56,
    image: '/images/alien-invasion.jpg',
    description: 'Ongoza kikosi chako kuzuia uvamizi kutoka anga za mbali.',
    conditions: 'Okoa vituo vya ulinzi.',
    gameplayBrief: 'Boresha silaha za ulinzi kila baada ya wimbi moja.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Speed Boat',
    category: 'Racing',
    durationMinutes: 22,
    image: '/images/speed-boat.jpg',
    description: 'Mashindano ya boti za kasi juu ya mawimbi ya bahari.',
    conditions: 'Shinda mbio za baharini.',
    gameplayBrief: 'Epuka miamba na tumia mawimbi kuruka mbele.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Tank Assault',
    category: 'Strategy',
    durationMinutes: 36,
    image: '/images/tank-assault.jpg',
    description: 'Endesha kifaru kizito na shinda vita vya jangwani.',
    conditions: 'Teketeza vifaru vya adui.',
    gameplayBrief: 'Tumia majabali kujikinga kabla ya kupiga mzinga.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Treasure Hunt',
    category: 'Puzzle',
    durationMinutes: 16,
    image: '/images/treasure-hunt.jpg',
    description: 'Tatua ramani ya kale na gundua sanduku la hazina.',
    conditions: 'Pata hazina zilizofichwa.',
    gameplayBrief: 'Linganisha alama za ramani ili kufungua njia.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Zombie Survival',
    category: 'Simulation',
    durationMinutes: 35,
    image: '/images/zombie-survival.jpg',
    description: 'Okoa maisha yako na jenga kambi salama dhidi ya maadui.',
    conditions: 'Baki hai na linda kambi.',
    gameplayBrief: 'Kusanya vifaa na linda lango la kambi yako.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Call of Duty Strike',
    category: 'Action',
    durationMinutes: 51,
    image: '/images/fighting-gun.jpg',
    description: 'Pambana na maadui kwenye uwanja wa kisasa wa kivita.',
    conditions: 'Maliza misheni ya kivita.',
    gameplayBrief: 'Tumia silaha za kisasa kukabiliana na maadui.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Space Shooter',
    category: 'Action',
    durationMinutes: 33,
    image: '/images/space-shooter.jpg',
    description: 'Linda sayari dhidi ya meli za anga za wavamizi.',
    conditions: 'Haribu meli za maadui.',
    gameplayBrief: 'Sogeza chombo chako kulia na kushoto ukiepuka risasi.',
    active: true,
    difficulty: 'Wastani',
  },
];

const PINNED_COUNT = 6; // GTA 5, GTA 6, Cyber Truck, Warzone Strike, Apex Street Race, FC Football Pro
const POOL_COUNT = 7;

export const DAILY_GAME_POOLS: Game[][] = Array.from({ length: POOL_COUNT }, (_, poolIndex) => {
  const pinned = RAW_GAMES.slice(0, PINNED_COUNT);
  const rotatable = RAW_GAMES.slice(PINNED_COUNT);
  const shift = poolIndex * 3;
  const ordered = [
    ...pinned,
    ...rotatable.map((__, idx) => rotatable[(shift + idx) % rotatable.length]),
  ];

  return ordered.map((raw, slotIndex) => {
    const rewardTZS = calculateRewardTZS(raw.durationMinutes);
    return {
      ...raw,
      rewardTZS,
      rewardUSD: Number((rewardTZS / DEFAULT_EXCHANGE_RATE).toFixed(2)),
      durationLabel: formatGameDuration(raw.durationMinutes),
      id: `pool-${poolIndex}-game-${slotIndex + 1}`,
      publishDate: new Date(Date.now() - poolIndex * 86400000).toISOString().split('T')[0],
      playCount: 420 + ((poolIndex * 97 + slotIndex * 53) % 900),
    };
  });
});

export const INITIAL_GAMES: Game[] = DAILY_GAME_POOLS[0];

export const ALL_DAILY_GAMES: Game[] = DAILY_GAME_POOLS.flat();

export function getDailyPoolIndex(date: Date = new Date()): number {
  const daysSinceEpoch = Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
  return ((daysSinceEpoch % POOL_COUNT) + POOL_COUNT) % POOL_COUNT;
}

export function getActiveGamesForDay(dayIndex: number = getDailyPoolIndex()): Game[] {
  const safeIndex = ((dayIndex % DAILY_GAME_POOLS.length) + DAILY_GAME_POOLS.length) % DAILY_GAME_POOLS.length;
  return DAILY_GAME_POOLS[safeIndex] || INITIAL_GAMES;
}
