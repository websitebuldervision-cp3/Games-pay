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
const REWARD_PER_MINUTE_TZS = 400;

export function formatGameDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}Min`;
  }
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hours}hr` : `${hours}hr ${rem}Min`;
}

export function calculateRewardTZS(durationMinutes: number): number {
  return Math.min(MAX_GAME_REWARD_TZS, Math.round(durationMinutes * REWARD_PER_MINUTE_TZS));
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

const RAW_GAMES: RawGame[] = [
  {
    name: 'Fighting Gun',
    category: 'Action',
    durationMinutes: 60,
    image: '/images/fighting-gun.jpg',
    description: 'Pambana na maadui kwenye uwanja wa kisasa na ushinde zawadi za papo hapo.',
    conditions: 'Cheza na umalize misheni ndani ya 1hr.',
    gameplayBrief: 'Tumia silaha za kisasa kukabiliana na maadui.',
    isFeatured: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Drift Legends',
    category: 'Racing',
    durationMinutes: 34,
    image: '/images/drift-legends.jpg',
    description: 'Kimbia na magari ya drift kwenye barabara za usiku zenye mwanga wa neon.',
    conditions: 'Maliza mbio za drift ndani ya 34Min.',
    gameplayBrief: 'Dhibiti kona kali na utumie nitro kwa wakati sahihi.',
    isFeatured: true,
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Football Stars',
    category: 'Sports',
    durationMinutes: 67,
    image: '/images/football-stars.jpg',
    description: 'Cheza mechi kali za soka na ufunge mabao ya ushindi.',
    conditions: 'Cheza mashindano ya soka kwa 1hr 7Min.',
    gameplayBrief: 'Piga pasi za haraka na lenga goli kwa usahihi.',
    isFeatured: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Soccer Penalty',
    category: 'Sports',
    durationMinutes: 24,
    image: '/images/soccer-penalty.jpg',
    description: 'Piga penalti za ushindi kwenye uwanja uliojaa mashabiki usiku.',
    conditions: 'Funga penalti bora ndani ya 24Min.',
    gameplayBrief: 'Chagua pembe ya goli na piga mpira kwa usahihi.',
    isNew: true,
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Racing Challenge',
    category: 'Racing',
    durationMinutes: 45,
    image: '/images/racing-challenge.jpg',
    description: 'Endesha magari ya kasi kwenye barabara zenye ushindani mkubwa.',
    conditions: 'Shika nafasi ya juu katika mbio za 45Min.',
    gameplayBrief: 'Chagua gari lenye kasi na tumia turbo kwa wakati sahihi.',
    isFeatured: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Sky Pilot',
    category: 'Action',
    durationMinutes: 52,
    image: '/images/sky-pilot.jpg',
    description: 'Rusha ndege ya kivita juu ya mawingu na visiwa vya bahari.',
    conditions: 'Kamilisha misheni za angani kwa 52Min.',
    gameplayBrief: 'Epuka makombora na shinda maadui angani.',
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Adventure Quest',
    category: 'Adventure',
    durationMinutes: 30,
    image: '/images/adventure-quest.jpg',
    description: 'Gundua maeneo mapya ya siri na kukusanya hazina zilizofichwa.',
    conditions: 'Kusanya funguo za dhahabu ndani ya 30Min.',
    gameplayBrief: 'Vuka vikwazo na tatua mafumbo njiani.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Jungle Runner',
    category: 'Adventure',
    durationMinutes: 36,
    image: '/images/jungle-runner.jpg',
    description: 'Kimbia na ruka juu ya maporomoko ya maji ndani ya msitu wa kale.',
    conditions: 'Kusanya sarafu za dhahabu kwa 36Min.',
    gameplayBrief: 'Ruka kwa wakati sahihi kuepuka mitego ya msituni.',
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Puzzle Master',
    category: 'Puzzle',
    durationMinutes: 15,
    image: '/images/puzzle-master.jpg',
    description: 'Pima akili yako kwa kupanga vipande vya rangi na namba.',
    conditions: 'Kamilisha hatua za mafumbo kwa 15Min.',
    gameplayBrief: 'Panga vipande vinavyofanana kabla muda haujaisha.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Block Blast',
    category: 'Puzzle',
    durationMinutes: 18,
    image: '/images/block-blast.jpg',
    description: 'Vunja vito vya neon na panga vizuizi kupata pointi nyingi.',
    conditions: 'Pata alama lengwa ndani ya 18Min.',
    gameplayBrief: 'Linganisha rangi na vizuizi vinavyofanana.',
    isNew: true,
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Sniper Elite',
    category: 'Action',
    durationMinutes: 65,
    image: '/images/sniper-elite.jpg',
    description: 'Lenga shabaha kwa umakini kutoka mbali katika misheni maalum.',
    conditions: 'Kamilisha misheni zote ndani ya 1hr 5Min.',
    gameplayBrief: 'Tulia, vuta pumzi, na lenga kwa usahihi.',
    isNew: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Strategy Battle',
    category: 'Strategy',
    durationMinutes: 54,
    image: '/images/strategy-battle.jpg',
    description: 'Panga jeshi lako na linda ngome yako dhidi ya mashambulizi.',
    conditions: 'Tetea ngome yako kwa 54Min.',
    gameplayBrief: 'Weka askari na minara sehemu za kimkakati.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Castle Defense',
    category: 'Strategy',
    durationMinutes: 58,
    image: '/images/castle-defense.jpg',
    description: 'Linda ngome ya kifalme kwa minara ya mishale ya moto.',
    conditions: 'Zuia mashambulizi ya maadui kwa 58Min.',
    gameplayBrief: 'Boresha minara ya ulinzi kila baada ya raundi.',
    isNew: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Chess Arena',
    category: 'Strategy',
    durationMinutes: 46,
    image: '/images/chess-arena.jpg',
    description: 'Pambana kwenye ubao wa chess wa dhahabu na fuwele za buluu.',
    conditions: 'Cheza mechi za kimkakati kwa 46Min.',
    gameplayBrief: 'Panga hatua zako mapema kumzidi mpinzani.',
    isNew: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'City Driving',
    category: 'Simulation',
    durationMinutes: 28,
    image: '/images/city-driving.jpg',
    description: 'Endesha gari katikati ya jiji ukifuata sheria na ratiba ya safari.',
    conditions: 'Fikisha abiria salama kwa 28Min.',
    gameplayBrief: 'Zingatia taa za barabarani na mwendo salama.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Truck Highway',
    category: 'Simulation',
    durationMinutes: 48,
    image: '/images/truck-highway.jpg',
    description: 'Endesha lori kubwa kwenye barabara kuu za milimani.',
    conditions: 'Fikisha mizigo kwa muda wa 48Min.',
    gameplayBrief: 'Dhibiti mwendo kwenye kona na miteremko mikali.',
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Farm Tycoon',
    category: 'Simulation',
    durationMinutes: 20,
    image: '/images/farm-tycoon.jpg',
    description: 'Lima mazao, vuna na uuze bidhaa za shamba lako.',
    conditions: 'Kamilisha mavuno ya siku ndani ya 20Min.',
    gameplayBrief: 'Pandisha mavuno na boresha zana za kilimo.',
    isNew: true,
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Tennis Pro',
    category: 'Sports',
    durationMinutes: 38,
    image: '/images/tennis-pro.jpg',
    description: 'Onyesha ufundi wako wa tenisi kwenye mashindano ya kimataifa.',
    conditions: 'Shinda seti za mechi ndani ya 38Min.',
    gameplayBrief: 'Piga mpira kwa nguvu na pembe za ushindi.',
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Pirate Voyage',
    category: 'Adventure',
    durationMinutes: 50,
    image: '/images/pirate-voyage.jpg',
    description: 'Safiri baharini kutafuta visiwa vya hazina zilizofichwa.',
    conditions: 'Gundua hazina ya kisiwa ndani ya 50Min.',
    gameplayBrief: 'Ongoza meli yako kupita mawimbi makali.',
    isNew: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Magic Play Quest',
    category: 'Puzzle',
    durationMinutes: 14,
    image: '/images/word-quest.jpg',
    description: 'Unda maneno ya kichawi kutoka kwenye herufi za dhahabu.',
    conditions: 'Tatua mafumbo ya maneno kwa 14Min.',
    gameplayBrief: 'Unganisha herufi kwa haraka kuunda maneno sahihi.',
    isNew: true,
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Moto Drift',
    category: 'Racing',
    durationMinutes: 32,
    image: '/images/moto-drift.jpg',
    description: 'Kimbia na pikipiki kali za mashindano kwenye kona ngumu.',
    conditions: 'Maliza mizunguko ya mbio kwa 32Min.',
    gameplayBrief: 'Dhibiti usawa wa pikipiki kwenye kona kali.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Temple Escape',
    category: 'Adventure',
    durationMinutes: 25,
    image: '/images/temple-escape.jpg',
    description: 'Kimbia kuepuka mitego ya kale ndani ya hekalu la siri.',
    conditions: 'Endelea kukimbia na kukusanya alama kwa 25Min.',
    gameplayBrief: 'Ruka na teleza kuepuka vikwazo vinavyokujia.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Basketball Legends',
    category: 'Sports',
    durationMinutes: 40,
    image: '/images/basketball-legends.jpg',
    description: 'Onyesha ufundi wako wa kikapu na ufunge pointi nyingi.',
    conditions: 'Funga vikapu vingi ndani ya 40Min.',
    gameplayBrief: 'Chagua pembe nzuri na rusha mpira kwa nguvu sahihi.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Space Shooter',
    category: 'Action',
    durationMinutes: 42,
    image: '/images/space-shooter.jpg',
    description: 'Linda sayari dhidi ya meli za anga za wavamizi.',
    conditions: 'Haribu meli za maadui kwa 42Min.',
    gameplayBrief: 'Sogeza chombo chako kulia na kushoto ukiepuka risasi.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Cyber Hunter',
    category: 'Action',
    durationMinutes: 64,
    image: '/images/cyber-hunter.jpg',
    description: 'Pambana kwenye jiji la teknolojia ya baadaye.',
    conditions: 'Shinda wakala wa adui ndani ya 1hr 4Min.',
    gameplayBrief: 'Tumia uwezo wa siri na silaha za leza.',
    isNew: true,
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Bike Racing',
    category: 'Racing',
    durationMinutes: 22,
    image: '/images/bike-racing.jpg',
    description: 'Mashindano ya kasi ya baiskeli milimani na barabarani.',
    conditions: 'Maliza mbio za vilima ndani ya 22Min.',
    gameplayBrief: 'Tumia njia fupi na ruka vizuri kwenye vilima.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Dungeon Crawler',
    category: 'Adventure',
    durationMinutes: 55,
    image: '/images/dungeon-crawler.jpg',
    description: 'Ingia kwenye mapango ya giza na ushinde majini walinzi.',
    conditions: 'Maliza ghorofa za pango ndani ya 55Min.',
    gameplayBrief: 'Kusanya ngao na upanga imara njiani.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Boxing Champion',
    category: 'Sports',
    durationMinutes: 44,
    image: '/images/boxing-champion.jpg',
    description: 'Ingia ulingoni na umshinde mpinzani wako kwa KO.',
    conditions: 'Pambana raundi zote ndani ya 44Min.',
    gameplayBrief: 'Jilinde dhidi ya ngumi na piga kwa wakati sahihi.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Alien Invasion',
    category: 'Strategy',
    durationMinutes: 63,
    image: '/images/alien-invasion.jpg',
    description: 'Ongoza kikosi chako kuzuia uvamizi kutoka anga za mbali.',
    conditions: 'Okoa vituo vya ulinzi kwa 1hr 3Min.',
    gameplayBrief: 'Boresha silaha za ulinzi kila baada ya wimbi moja.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Galaxy Wars',
    category: 'Strategy',
    durationMinutes: 62,
    image: '/images/galaxy-wars.jpg',
    description: 'Vita vikali vya himaya za anga kwa ajili ya rasilimali.',
    conditions: 'Teka kituo kikuu cha adui ndani ya 1hr 2Min.',
    gameplayBrief: 'Jenga meli nyingi na shambulia kwa mpangilio.',
    active: true,
    difficulty: 'Ngumu',
  },
  {
    name: 'Neon Rider',
    category: 'Racing',
    durationMinutes: 35,
    image: '/images/neon-rider.jpg',
    description: 'Endesha kwa kasi kwenye barabara za mwanga wa neon usiku.',
    conditions: 'Kimbia umbali mrefu kwa 35Min.',
    gameplayBrief: 'Kusanya betri za nyongeza za kasi njiani.',
    isFeatured: true,
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Ninja Shadow',
    category: 'Action',
    durationMinutes: 56,
    image: '/images/ninja-shadow.jpg',
    description: 'Tumia mbinu za ninja kupita ngome zenye ulinzi mkali.',
    conditions: 'Kamilisha operesheni ya siri kwa 56Min.',
    gameplayBrief: 'Tembea gizani na shambulia kwa ukimya.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Speed Boat',
    category: 'Racing',
    durationMinutes: 16,
    image: '/images/speed-boat.jpg',
    description: 'Mashindano ya boti za kasi juu ya mawimbi ya bahari.',
    conditions: 'Shinda mbio za baharini ndani ya 16Min.',
    gameplayBrief: 'Epuka miamba na tumia mawimbi kuruka mbele.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Tank Assault',
    category: 'Strategy',
    durationMinutes: 26,
    image: '/images/tank-assault.jpg',
    description: 'Endesha kifaru kizito na shinda vita vya jangwani.',
    conditions: 'Teketeza vifaru vya adui kwa 26Min.',
    gameplayBrief: 'Tumia majabali kujikinga kabla ya kupiga mzinga.',
    active: true,
    difficulty: 'Wastani',
  },
  {
    name: 'Treasure Hunt',
    category: 'Puzzle',
    durationMinutes: 10,
    image: '/images/treasure-hunt.jpg',
    description: 'Tatua ramani ya kale na gundua sanduku la hazina.',
    conditions: 'Pata hazina zilizofichwa ndani ya 10Min.',
    gameplayBrief: 'Linganisha alama za ramani ili kufungua njia.',
    active: true,
    difficulty: 'Rahisi',
  },
  {
    name: 'Zombie Survival',
    category: 'Simulation',
    durationMinutes: 12,
    image: '/images/zombie-survival.jpg',
    description: 'Okoa maisha yako na jenga kambi salama dhidi ya maadui.',
    conditions: 'Baki hai na linda kambi kwa 12Min.',
    gameplayBrief: 'Kusanya vifaa na linda lango la kambi yako.',
    active: true,
    difficulty: 'Wastani',
  },
];

const POOL_COUNT = 7;
const GAMES_PER_POOL = RAW_GAMES.length; // 36 unique games visible every day

export const DAILY_GAME_POOLS: Game[][] = Array.from({ length: POOL_COUNT }, (_, poolIndex) => {
  const shift = poolIndex * 4;
  return Array.from({ length: GAMES_PER_POOL }, (__, slotIndex) => {
    const raw = RAW_GAMES[(shift + slotIndex) % RAW_GAMES.length];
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
