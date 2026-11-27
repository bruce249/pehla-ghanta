const INDIC_DIGITS: Record<string, string> = {};

function mapDigits(chars: string) {
  for (let index = 0; index < chars.length; index += 1) {
    INDIC_DIGITS[chars[index]] = String(index);
  }
}

mapDigits("०१२३४५६७८९");
mapDigits("০১২৩৪৫৬৭৮৯");
mapDigits("௦௧௨௩௪௫௬௭௮௯");
mapDigits("౦౧౨౩౪౫౬౭౮౯");
mapDigits("೦೧೨೩೪೫೬೭೮೯");
mapDigits("൦൧൨൩൪൫൬൭൮൯");
mapDigits("૦૧૨૩૪૫૬૭૮૯");
mapDigits("੦੧੨੩੪੫੬੭੮੯");

const UNITS: Record<string, number> = {
  shunya: 0,
  zero: 0,
  oh: 0,
  ek: 1,
  one: 1,
  do: 2,
  two: 2,
  teen: 3,
  tin: 3,
  three: 3,
  chaar: 4,
  char: 4,
  four: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  chhe: 6,
  che: 6,
  chhah: 6,
  six: 6,
  saat: 7,
  sat: 7,
  seven: 7,
  aath: 8,
  aat: 8,
  ath: 8,
  eight: 8,
  nau: 9,
  nine: 9,
  das: 10,
  ten: 10,
  gyarah: 11,
  gyara: 11,
  eleven: 11,
  barah: 12,
  bara: 12,
  twelve: 12,
  terah: 13,
  tera: 13,
  thirteen: 13,
  chaudah: 14,
  chauda: 14,
  fourteen: 14,
  pandrah: 15,
  pandra: 15,
  fifteen: 15,
  solah: 16,
  sola: 16,
  sixteen: 16,
  satrah: 17,
  satra: 17,
  seventeen: 17,
  atharah: 18,
  aatharah: 18,
  eighteen: 18,
  unnees: 19,
  unnis: 19,
  nineteen: 19,
  bees: 20,
  bis: 20,
  twenty: 20,
  ikkees: 21,
  ikkis: 21,
  baees: 22,
  baais: 22,
  bais: 22,
  teis: 23,
  chaubis: 24,
  pachchis: 25,
  pachis: 25,
  chhabbis: 26,
  chabbis: 26,
  sattaais: 27,
  sattais: 27,
  aththaais: 28,
  athais: 28,
  aathais: 28,
  unnatees: 29,
  untis: 29,
  tees: 30,
  thirty: 30,
  ikatees: 31,
  ikattis: 31,
  battees: 32,
  battis: 32,
  taintees: 33,
  tentis: 33,
  chauntees: 34,
  chautis: 34,
  paintees: 35,
  paintis: 35,
  chhattees: 36,
  chhattis: 36,
  saintees: 37,
  saintis: 37,
  adhtees: 38,
  artis: 38,
  untalis: 39,
  untaalis: 39,
  chalis: 40,
  chaalis: 40,
  forty: 40,
  iktalis: 41,
  iktaalis: 41,
  bayalis: 42,
  bayaalis: 42,
  taintalis: 43,
  tentaalis: 43,
  chauwalis: 44,
  chavalis: 44,
  chawalis: 44,
  paintalis: 45,
  paintaalis: 45,
  chhiyalis: 46,
  saintalis: 47,
  adtalis: 48,
  artalis: 48,
  unchaas: 49,
  unchas: 49,
  pachaas: 50,
  pachas: 50,
  fifty: 50,
  ikyaavan: 51,
  ikyavan: 51,
  baavan: 52,
  bawan: 52,
  tirpan: 53,
  chauvan: 54,
  chawan: 54,
  pachpan: 55,
  chhappan: 56,
  chappan: 56,
  satavan: 57,
  athaavan: 58,
  athavan: 58,
  unsath: 59,
  unsaath: 59,
  saath: 60,
  sath: 60,
  sixty: 60,
  iksath: 61,
  baasath: 62,
  basath: 62,
  tirsath: 63,
  chausath: 64,
  painsath: 65,
  chhiyasath: 66,
  sadsath: 67,
  sarsath: 67,
  adsath: 68,
  arsath: 68,
  unhattar: 69,
  sattar: 70,
  seventy: 70,
  ikhattar: 71,
  bahattar: 72,
  tihattar: 73,
  chauhattar: 74,
  pachhattar: 75,
  chhihattar: 76,
  satattar: 77,
  athattar: 78,
  unasi: 79,
  unaasi: 79,
  assi: 80,
  eighty: 80,
  ikyaasi: 81,
  ikyasi: 81,
  bayaasi: 82,
  bayasi: 82,
  tiraasi: 83,
  tirasi: 83,
  chaurasi: 84,
  pachasi: 85,
  chhiyasi: 86,
  sataasi: 87,
  satasi: 87,
  athaasi: 88,
  athasi: 88,
  navasi: 89,
  navaasi: 89,
  nabbe: 90,
  ninety: 90,
  ikyaanve: 91,
  ikyanve: 91,
  baanve: 92,
  banve: 92,
  tiraanve: 93,
  tiranve: 93,
  chauraanve: 94,
  chauranve: 94,
  pachaanve: 95,
  pachanve: 95,
  chhiyaanve: 96,
  chhiyanve: 96,
  sataanve: 97,
  satanve: 97,
  athanve: 98,
  ninyaanve: 99,
  ninyanve: 99,
  ninanve: 99,
  एक: 1,
  दो: 2,
  तीन: 3,
  चार: 4,
  पाँच: 5,
  पांच: 5,
  छह: 6,
  सात: 7,
  आठ: 8,
  नौ: 9,
  दस: 10,
};

const MULTIPLIERS: Record<string, number> = {
  hundred: 100,
  hundreds: 100,
  sau: 100,
  सौ: 100,
  thousand: 1000,
  thousands: 1000,
  hazaar: 1000,
  hazar: 1000,
  hajaar: 1000,
  hajar: 1000,
  हजार: 1000,
  lakh: 100000,
  lakhs: 100000,
  laakh: 100000,
  lac: 100000,
  लाख: 100000,
  crore: 10000000,
  crores: 10000000,
  karod: 10000000,
  करोड़: 10000000,
  करोड: 10000000,
};

const SAWA = new Set(["sawa", "sava", "सवा"]);
const SAADE = new Set(["saade", "sade", "saadhe", "sadhe", "साढे"]);
const SKIP = new Set([
  "and",
  "a",
  "the",
  "of",
  "rs",
  "inr",
  "rupee",
  "rupees",
  "rupaye",
  "rupay",
  "rupiya",
  "ka",
  "ki",
  "ke",
  "hai",
  "tha",
  "only",
  "around",
  "lagbhag",
  "kareeb",
  "number",
  "utr",
]);

type Piece =
  | { kind: "num"; value: number; digits: boolean }
  | { kind: "mult"; value: number }
  | { kind: "sawa" }
  | { kind: "saade" }
  | { kind: "repeat"; times: number }
  | { kind: "skip" };

export function normalizeDigits(input: string): string {
  let out = "";
  for (const char of input) out += INDIC_DIGITS[char] ?? char;
  return out.normalize("NFD").replace(/\u093c/g, "").normalize("NFC");
}

function prepare(input: string): string {
  let text = normalizeDigits(input).toLowerCase();
  text = text.replace(/(\d{1,3}(?:,\d{2,3})+)/g, (group) => group.replace(/,/g, ""));
  text = text.replace(/\b(\d{1,3})\s(\d{2})\s(\d{3})\b/g, "$1$2$3");
  text = text.replace(/\b(\d{1,2})\s(\d{3})\b/g, "$1$2");
  return text;
}

function tokenize(input: string): string[] {
  return prepare(input)
    .replace(/₹/g, " ")
    .split(/[^0-9a-z\u0900-\u097F\u0980-\u09FF]+/i)
    .map((token) => token.trim())
    .filter(Boolean);
}

function classify(token: string): Piece {
  if (token === "double") return { kind: "repeat", times: 2 };
  if (token === "triple") return { kind: "repeat", times: 3 };
  if (SAWA.has(token)) return { kind: "sawa" };
  if (SAADE.has(token)) return { kind: "saade" };
  if (token === "dedh" || token === "derh" || token === "डेढ") return { kind: "num", value: 1.5, digits: false };
  if (token === "dhai" || token === "dhaai" || token === "ढाई") return { kind: "num", value: 2.5, digits: false };
  if (token === "aadha" || token === "adha" || token === "आधा") return { kind: "num", value: 0.5, digits: false };
  if (MULTIPLIERS[token]) return { kind: "mult", value: MULTIPLIERS[token] };
  if (/^\d+$/.test(token)) {
    if (token.length >= 10) return { kind: "skip" };
    return { kind: "num", value: Number(token), digits: token.length === 1 };
  }
  if (UNITS[token] !== undefined) {
    const value = UNITS[token];
    return { kind: "num", value, digits: value <= 9 };
  }
  if (SKIP.has(token)) return { kind: "skip" };
  return { kind: "skip" };
}

function piecesOf(input: string): Piece[] {
  return tokenize(input).map(classify);
}

function isDigitTalk(pieces: Piece[]): boolean {
  const nums = pieces.filter((piece) => piece.kind === "num");
  if (nums.length === 0) return false;
  if (pieces.some((piece) => piece.kind === "mult" || piece.kind === "sawa" || piece.kind === "saade")) {
    return false;
  }
  return nums.every((piece) => piece.kind === "num" && piece.digits);
}

function expandDigits(pieces: Piece[]): string {
  let out = "";
  let times = 1;
  for (const piece of pieces) {
    if (piece.kind === "repeat") {
      times = piece.times;
      continue;
    }
    if (piece.kind === "num" && piece.digits) {
      out += String(piece.value).repeat(times);
      times = 1;
    }
  }
  return out;
}

function finish(value: number): number {
  if (Math.abs(value - Math.round(value)) < 1e-6) return Math.round(value);
  return value;
}

function foldAmount(pieces: Piece[]): number | null {
  let total = 0;
  let current = 0;
  let saw = false;
  let frac: "sawa" | "saade" | null = null;

  for (const piece of pieces) {
    if (piece.kind === "skip" || piece.kind === "repeat") continue;
    if (piece.kind === "sawa") {
      frac = "sawa";
      continue;
    }
    if (piece.kind === "saade") {
      frac = "saade";
      continue;
    }
    if (piece.kind === "num") {
      let value = piece.value;
      if (frac === "sawa") {
        value *= 1.25;
        frac = null;
      } else if (frac === "saade") {
        value += 0.5;
        frac = null;
      }
      if (current > 0 && value < 100 && value > 0 && current % 100 === 0) current += value;
      else if (current > 0 && value < 10 && value > 0 && current % 10 === 0) current += value;
      else current = value;
      saw = true;
      continue;
    }
    let base = current;
    if (base === 0) {
      if (frac === "sawa") {
        base = 1.25;
        frac = null;
      } else if (frac === "saade") {
        base = 0.5;
        frac = null;
      } else {
        base = 1;
      }
    }
    const product = base * piece.value;
    if (piece.value >= 1000) {
      total += product;
      current = 0;
    } else {
      current = product;
    }
    saw = true;
  }

  if (!saw) return null;
  const value = finish(total + current);
  return value > 0 ? value : null;
}

export function parseSpokenDigits(input: string): string | null {
  const pieces = piecesOf(input);
  if (isDigitTalk(pieces)) {
    const spoken = expandDigits(pieces);
    if (spoken.length > 0) return spoken;
  }
  const runs = prepare(input).match(/\d{6,18}/g);
  if (!runs || runs.length === 0) return null;
  return runs.sort((a, b) => b.length - a.length)[0];
}

export function parseAmount(input: string): number | null {
  const pieces = piecesOf(input);
  if (isDigitTalk(pieces) && pieces.some((piece) => piece.kind === "repeat")) {
    const spoken = expandDigits(pieces);
    const value = Number(spoken);
    return value > 0 ? value : null;
  }
  if (isDigitTalk(pieces) && pieces.filter((piece) => piece.kind === "num").length > 1) {
    const spoken = expandDigits(pieces);
    const value = Number(spoken);
    if (value > 0) return value;
  }
  const folded = foldAmount(pieces);
  if (folded !== null) return folded;
  const match = prepare(input).match(/\d{1,9}/);
  if (!match) return null;
  const value = Number(match[0]);
  return value > 0 ? value : null;
}

/** Groups of 4, or 3-3-4 for a 10 digit phone, for read-back. */
export function groupDigits(raw: string): string {
  const chars = raw.replace(/\s+/g, "").split("");
  if (chars.length === 0) return "";
  if (chars.length === 10) {
    return [chars.slice(0, 3), chars.slice(3, 6), chars.slice(6)]
      .map((part) => part.join(" "))
      .join(" . ");
  }
  const groups: string[] = [];
  for (let index = 0; index < chars.length; index += 4) {
    groups.push(chars.slice(index, index + 4).join(" "));
  }
  return groups.join(" . ");
}
