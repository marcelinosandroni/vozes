/**
 * The faith path — pure domain. No framework, no DOM, no storage reached for:
 * storage is injected through `PathStorage`, exactly like the theme module.
 *
 * The rule that shapes this file: a missing day is not failure. `checkIn` never
 * resets `day` — a gap increments `returns` and the walk continues from where it
 * stopped. Silence pauses the counting, never the check-in.
 */

export type PathStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export const STATE_KEY = 'vozes.caminho';
export const SILENCE_KEY = 'vozes.caminho.silence';

export type PathState = {
  day: number;
  returns: number;
  lastDate: string | null;
};

export const EMPTY_STATE: PathState = { day: 0, returns: 0, lastDate: null };

/* ------------------------------------------------------------------ levels */

export type Level = 'gentil' | 'firme' | 'exigente';

export type LevelSpec = {
  label: string;
  /** Day of the path that unlocks the level. */
  threshold: number;
  ask: string;
  detail: string;
};

export const LEVELS: Record<Level, LevelSpec> = {
  gentil: {
    label: 'Gentil',
    threshold: 1,
    ask: 'Leia o texto da estação e fique um minuto em silêncio.',
    detail: 'Um passo por dia, sem cobrança.'
  },
  firme: {
    label: 'Firme',
    threshold: 7,
    ask: 'Leia o texto e escreva uma frase com as suas palavras.',
    detail: 'Um passo por dia, com uma frase sua.'
  },
  exigente: {
    label: 'Exigente',
    threshold: 30,
    ask: 'Leia, escreva a frase e ore pelo nome de uma pessoa.',
    detail: 'Um passo por dia, com nome e compromisso.'
  }
};

export const LEVEL_ORDER: Level[] = ['gentil', 'firme', 'exigente'];

/* ---------------------------------------------------------------- stations */

export type StationId = 'semente' | 'raiz' | 'ramo' | 'folha' | 'flor' | 'fruto' | 'casa';

export type Station = {
  id: StationId;
  name: string;
  reference: string;
  detail: string;
};

export const STATIONS: Station[] = [
  {
    id: 'semente',
    name: 'Semente',
    reference: 'Marcos 4:26-29',
    detail: 'A semente cresce sozinha, de noite, sem que ninguém explique como.'
  },
  {
    id: 'raiz',
    name: 'Raiz',
    reference: 'Jeremias 17:8',
    detail: 'A árvore plantada perto da água não sabe o que é seca.'
  },
  {
    id: 'ramo',
    name: 'Ramo',
    reference: 'João 15:5',
    detail: 'O ramo não produz nada separado da videira. Isso é botânica, não ameaça.'
  },
  {
    id: 'folha',
    name: 'Folha',
    reference: 'Salmo 1:3',
    detail: 'A folha não murcha porque tem raiz, não porque é forte.'
  },
  {
    id: 'flor',
    name: 'Flor',
    reference: 'Isaías 35:2',
    detail: 'O deserto floresce. A promessa não é sobre solo bom, é sobre quem passa por ali.'
  },
  {
    id: 'fruto',
    name: 'Fruto',
    reference: 'Gálatas 5:22',
    detail: 'Fruto é o que aparece depois de um tempo que ninguém viu.'
  },
  {
    id: 'casa',
    name: 'Casa',
    reference: 'Salmo 23:6',
    detail: 'O caminho não termina numa meta, termina numa casa onde se pode ficar.'
  }
];

export const DAYS_PER_STATION = 7;

/* ------------------------------------------------------------------- dates */

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Local calendar day as `YYYY-MM-DD` — the day the person actually lived. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function keyToUtc(key: string): number {
  const [year, month, day] = key.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((keyToUtc(to) - keyToUtc(from)) / 86_400_000);
}

function shiftKey(key: string, days: number): string {
  const shifted = new Date(keyToUtc(key) + days * 86_400_000);
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

/* ----------------------------------------------------------------- silence */

export type SilenceLength = 1 | 7 | 30;

export const SILENCE_LENGTHS: SilenceLength[] = [1, 7, 30];

export type Silence = {
  days: SilenceLength;
  /** Last silent day, inclusive. */
  until: string;
};

export function startSilence(days: SilenceLength, date: Date): Silence {
  return { days, until: shiftKey(dayKey(date), days - 1) };
}

export function isSilent(silence: Silence | null, date: Date): boolean {
  if (!silence) return false;
  return dayKey(date) <= silence.until;
}

/* --------------------------------------------------------------- check-in */

/**
 * Consecutive day → `day + 1`. Same day twice → unchanged, `returns` untouched.
 * A gap of one or more days → `day` unchanged, `returns + 1`. Never a reset.
 */
export function checkIn(state: PathState, date: Date): PathState {
  const today = dayKey(date);
  if (state.lastDate === today) return state;
  if (state.lastDate === null) return { ...state, day: 1, lastDate: today };

  const gap = daysBetween(state.lastDate, today);
  // Clock moved backwards: hold the progress instead of losing a day.
  if (gap <= 0) return state;
  if (gap === 1) return { day: state.day + 1, returns: state.returns, lastDate: today };

  return { day: state.day, returns: state.returns + 1, lastDate: today };
}

/* ---------------------------------------------------------------- stations */

export function stationIndexFor(day: number): number {
  if (day < 1) return 0;
  return Math.min(STATIONS.length - 1, Math.floor((day - 1) / DAYS_PER_STATION));
}

export function stationFor(day: number): Station {
  return STATIONS[stationIndexFor(day)];
}

export function levelFor(day: number): Level {
  let current: Level = LEVEL_ORDER[0];
  for (const candidate of LEVEL_ORDER) {
    if (day >= LEVELS[candidate].threshold) current = candidate;
  }
  return current;
}

export function unlockedLevels(day: number): Level[] {
  return LEVEL_ORDER.filter((candidate) => day >= LEVELS[candidate].threshold);
}

/* ------------------------------------------------------------------ status */

export type PathMessage = { title: string; detail: string };

export type PathStatus = {
  day: number;
  returns: number;
  checkedInToday: boolean;
  station: Station;
  stationIndex: number;
  daysToNextStation: number;
  level: Level;
  levels: Level[];
  silent: boolean;
  silenceUntil: string | null;
  /** False while silent: the count stays out of the interface. */
  showCount: boolean;
  welcomeBack: boolean;
  message: PathMessage;
};

export type StatusOptions = {
  silence?: Silence | null;
  /** The check-in that just happened followed a gap. */
  returned?: boolean;
  /** Length of the gap, in days, when `returned` is true. */
  gap?: number;
};

function pluralDays(count: number): string {
  return count === 1 ? '1 dia' : `${count} dias`;
}

export function statusAfter(state: PathState, date: Date, options: StatusOptions = {}): PathStatus {
  const silence = options.silence ?? null;
  const silent = isSilent(silence, date);
  const checkedInToday = state.lastDate === dayKey(date);
  const gap = state.lastDate === null ? null : daysBetween(state.lastDate, dayKey(date));

  const stationIndex = stationIndexFor(state.day);
  const stationDay = state.day === 0 ? 1 : ((state.day - 1) % DAYS_PER_STATION) + 1;
  const lastStation = stationIndex === STATIONS.length - 1;

  const level = levelFor(state.day);
  const returned = options.returned === true;
  const welcomeBack = returned || (state.returns > 0 && !checkedInToday);
  const gapDays = returned ? Math.max(1, options.gap ?? gap ?? 1) : 0;

  let message: PathMessage;
  if (silent) {
    message = {
      title: 'Em silêncio',
      detail: `Nada a contar até ${silence?.until ?? ''}. O check-in continua valendo e a contagem volta quando você voltar.`
    };
  } else if (state.day === 0) {
    message = {
      title: 'O primeiro dia é o único que existe agora',
      detail: 'Um check-in começa o caminho na Semente. Não há atraso a recuperar.'
    };
  } else if (welcomeBack) {
    message = {
      title: 'Bem-vindo de volta',
      detail:
        gapDays > 0
          ? `Faz ${pluralDays(gapDays)} desde o dia ${state.day}. O caminho continua daqui.`
          : `Faz tempo desde o dia ${state.day}. O caminho continua daqui.`
    };
  } else if (checkedInToday) {
    message = {
      title: `Dia ${state.day}`,
      detail: 'Um dia de cada vez. Amanhã o caminho continua deste ponto.'
    };
  } else {
    message = {
      title: `Dia ${state.day}`,
      detail: `O próximo passo é o dia ${state.day + 1}, quando você puder. Sem hora marcada.`
    };
  }

  return {
    day: state.day,
    returns: state.returns,
    checkedInToday,
    station: STATIONS[stationIndex],
    stationIndex,
    daysToNextStation: lastStation ? 0 : DAYS_PER_STATION - stationDay + 1,
    level,
    levels: unlockedLevels(state.day),
    silent,
    silenceUntil: silence?.until ?? null,
    showCount: !silent,
    welcomeBack,
    message
  };
}

/* ---------------------------------------------------------------- storage */

/** A corrupt or hostile store is never an error: it is a path about to start. */
export function parseState(raw: string | null): PathState {
  if (!raw) return EMPTY_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PathState>;
    const day = Number(parsed.day ?? 0);
    const returns = Number(parsed.returns ?? 0);
    if (!Number.isFinite(day) || !Number.isFinite(returns)) return EMPTY_STATE;
    if (day < 0 || returns < 0) return EMPTY_STATE;
    const lastDate = typeof parsed.lastDate === 'string' ? parsed.lastDate : null;
    return { day: Math.trunc(day), returns: Math.trunc(returns), lastDate };
  } catch {
    return EMPTY_STATE;
  }
}

export function parseSilence(raw: string | null): Silence | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Silence>;
    const days = Number(parsed.days ?? 0);
    if (!SILENCE_LENGTHS.includes(days as SilenceLength)) return null;
    if (typeof parsed.until !== 'string' || parsed.until.length !== 10) return null;
    return { days: days as SilenceLength, until: parsed.until };
  } catch {
    return null;
  }
}

export function readState(storage: PathStorage | null): PathState {
  return parseState(read(storage, STATE_KEY));
}

export function writeState(storage: PathStorage | null, state: PathState): void {
  write(storage, STATE_KEY, JSON.stringify(state));
}

export function readSilence(storage: PathStorage | null): Silence | null {
  return parseSilence(read(storage, SILENCE_KEY));
}

/** `null` writes an empty string: the interface offers get/set, not remove. */
export function writeSilence(storage: PathStorage | null, silence: Silence | null): void {
  write(storage, SILENCE_KEY, silence ? JSON.stringify(silence) : '');
}

function read(storage: PathStorage | null, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(storage: PathStorage | null, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // A blocked store is not an error: the session keeps working in memory.
  }
}
