/**
 * Chrome's speech recognition returns native script for Indian locales:
 * hi-IN gives "एसबीआई से 49,999 कट गए", not "SBI se 49,999 kat gaye".
 * The extractor and scam rules are written against romanized Hinglish, so
 * every transcript passes through romanize() first.
 *
 * Two layers:
 * 1. A dictionary of the words the rules actually look for (banks, fraud
 *    terms, time words, yes/no, skip phrases), mapped to the exact spelling
 *    the rules expect. English loanwords are the common case ("केवाईसी" -> kyc).
 * 2. A generic Devanagari transliterator with schwa deletion for everything
 *    else, so names and Hindi number words come out readable
 *    ("रमेश कुमार" -> "ramesh kumaar", "उनचास" -> "unchaas").
 *
 * Tamil, Bengali and other scripts get the dictionary layer only. Unknown
 * words in those scripts are left as they are. Latin text passes through.
 */

const WORDS: Record<string, string> = {
  // money and debit verbs
  रुपये: "rupaye", रुपए: "rupaye", रुपया: "rupaye", रुपय: "rupaye", रूपये: "rupaye", रूपए: "rupaye", रुपी: "rupaye",
  रु: "rs", "रु.": "rs",
  कट: "kat", कटे: "kat gaye", कटा: "kat gaya", कटी: "kat gayi",
  गया: "gaya", गए: "gaye", गये: "gaye", गई: "gayi", गयी: "gayi", गेले: "gaye", गेला: "gaya",
  चले: "chale", चला: "chale",
  डेबिट: "debit", डिडक्ट: "deduct",
  भेजा: "bheja", भेजे: "bheje", भेज: "bhej", भेजो: "bhejo", भेजिए: "bhejo", भेजी: "bheji", भेजने: "bhejne",
  पैसे: "paise", पैसा: "paisa", पेमेंट: "payment", ट्रांसफर: "transfer", ट्रांसफ़र: "transfer",
  फीस: "fee", फ़ीस: "fee", फाइन: "fine", जुर्माना: "fine", टैक्स: "tax", चार्ज: "charge",
  // time
  मिनट: "minute", मिनिट: "minute", पहले: "pehle", पहिले: "pehle", पूर्वी: "pehle",
  आधा: "aadha", घंटा: "ghanta", घंटे: "ghante", घण्टे: "ghante", घंटों: "ghante",
  अभी: "abhi", कल: "kal", रात: "raat", सुबह: "subah", सुबे: "subah", आज: "aaj", शाम: "shaam", बजे: "baje", वाजता: "baje",
  // fraud types
  केवाईसी: "kyc", "के.वाई.सी": "kyc", केवायसी: "kyc",
  ओटीपी: "otp", "ओ.टी.पी": "otp", यूपीआई: "upi", "यू.पी.आई": "upi", पिन: "pin",
  सीबीआई: "cbi", पुलिस: "police", कस्टम: "customs", कस्टम्स: "customs", नारकोटिक्स: "narcotics", ईडी: "ed",
  पार्सल: "parcel", ड्रग्स: "drugs", ड्रग: "drugs", अरेस्ट: "arrest", गिरफ्तार: "arrest", गिरफ़्तार: "arrest",
  डिजिटल: "digital", वीडियो: "video", विडियो: "video", कॉल: "call", काल: "call", कोर्ट: "court", जज: "judge",
  ऑफिसर: "officer", अफसर: "officer",
  ब्लैकमेल: "blackmail", एनीडेस्क: "anydesk", एनी: "any", डेस्क: "desk", टीमव्यूअर: "teamviewer",
  स्क्रीन: "screen", शेयर: "share", रिमोट: "remote", एक्सेस: "access",
  बिजली: "bijli", लाइट: "light", इलेक्ट्रिसिटी: "electricity", बिल: "bill",
  लॉटरी: "lottery", लाटरी: "lottery", इनाम: "prize", प्राइज: "prize", जैकपॉट: "jackpot", केबीसी: "kbc", जीती: "jeeti", जीता: "jeeti",
  गलती: "galti", ग़लती: "galti", गलत: "galat", ग़लत: "galat", वापस: "wapas",
  टास्क: "task", लाइक: "like", लाइक्स: "likes", रिव्यू: "review", रिव्यु: "review", रेटिंग: "rating",
  पार्ट: "part", टाइम: "time", जॉब: "job", नौकरी: "job",
  ट्रेडिंग: "trading", स्टॉक: "stock", शेयर्स: "stock", क्रिप्टो: "crypto", आईपीओ: "ipo",
  गारंटी: "guaranteed", गारंटीड: "guaranteed", रिटर्न: "return", ग्रुप: "group", रिफंड: "refund",
  लिंक: "link", क्लिक: "click", एपीके: "apk", ऐप: "app", एप: "app", मैसेज: "message", अनजान: "unknown",
  // banks and wallets
  एसबीआई: "sbi", "एस.बी.आई": "sbi", स्टेट: "state", बैंक: "bank", एचडीएफसी: "hdfc", आईसीआईसीआई: "icici",
  एक्सिस: "axis", पीएनबी: "pnb", पंजाब: "punjab", नेशनल: "national", बड़ौदा: "baroda", बडौदा: "baroda", बीओबी: "bob",
  केनरा: "canara", कैनरा: "canara", यूनियन: "union", कोटक: "kotak", इंडसइंड: "indusind", यस: "yes",
  आईडीएफसी: "idfc", इंडिया: "india", इंडियन: "indian", सेंट्रल: "central",
  पेटीएम: "paytm", फोनपे: "phonepe", फ़ोनपे: "phonepe", फोन: "phone", फ़ोन: "phone",
  गूगल: "google", जीपे: "gpay", अमेज़न: "amazon", अमेजन: "amazon", भीम: "bhim",
  // transaction ids and accounts
  यूटीआर: "utr", रेफरेंस: "ref", रेफ़रेंस: "ref", एनईएफटी: "neft", आरटीजीएस: "rtgs", आईएमपीएस: "imps",
  अकाउंट: "account", एकाउंट: "account", खाता: "khata", खाते: "khata", लोन: "loan", ट्रांजैक्शन: "transaction", आईडी: "id",
  // people and phones
  मेरा: "mera", मेरी: "meri", मेरे: "mere", माझा: "mera", नंबर: "number", नम्बर: "number", आया: "aaya", आई: "aayi",
  उस: "us", उनका: "unka", उसका: "uska", स्कैमर: "scammer", नाम: "naam", है: "hai", हैं: "hain", था: "tha", थी: "thi", थे: "the",
  // state and safety
  ब्लॉक: "block", ब्लाक: "block", बंद: "band", और: "aur", जा: "ja", रहे: "rahe", रहा: "raha", रही: "rahi",
  भी: "bhi", लाइन: "line", पर: "par", पे: "pe", हूँ: "hoon", हूं: "hoon", हू: "hu",
  // yes, no and skip
  हाँ: "haan", हां: "haan", जी: "ji", सही: "sahi", ठीक: "theek", नहीं: "nahi", नही: "nahi", ना: "na",
  दिया: "diya", दिए: "diye", डाला: "daala", डाल: "daal", डाले: "daale", किया: "kiya", मैंने: "maine", मैने: "maine",
  पता: "pata", मालूम: "malum", याद: "yaad", छोड़ो: "skip", छोड़ें: "skip", छोड़िए: "skip",
  // language switch
  हिंदी: "hindi", हिन्दी: "hindi", इंग्लिश: "english", अंग्रेज़ी: "english", अंग्रेजी: "english", तमिल: "tamil",
  तेलुगु: "telugu", बंगाली: "bengali", बांग्ला: "bangla", मराठी: "marathi", कन्नड़: "kannada", मलयालम: "malayalam",
  गुजराती: "gujarati", पंजाबी: "punjabi", में: "mein", बोलिए: "boliye", बोलो: "bolo", बोला: "bola", बोली: "boli",
  // numbers the generic layer gets wrong
  छह: "chhah", छः: "chhah", पाँच: "paanch", पांच: "paanch", तीन: "teen", चार: "chaar", हज़ार: "hazaar", हजार: "hazaar",
  करोड़: "crore", करोड: "crore", डेढ़: "dedh", डेढ: "dedh", ढाई: "dhai", सवा: "sawa", साढ़े: "saade", साढे: "saade",
  ज़ीरो: "zero", जीरो: "zero", डबल: "double", ट्रिपल: "triple",

  // Tamil key terms (ta-IN recognition)
  லிங்க்: "link", லிங்க: "link", கிளிக்: "click", போயிடுச்சு: "poiduchu", போச்சு: "poiduchu", போயிருச்சு: "poiduchu",
  ஓடிபி: "otp", கேஒய்சி: "kyc", பின்: "pin", பேங்க்: "bank", வங்கி: "bank", எஸ்பிஐ: "sbi", ரூபாய்: "rupay",
  போலீஸ்: "police", சிபிஐ: "cbi", கஸ்டம்ஸ்: "customs", பார்சல்: "parcel", வீடியோ: "video", கால்: "call",
  ஆமாம்: "aamam", ஆம்: "aamam", இல்லை: "illai", சரி: "sari", நிமிஷம்: "minute", நிமிடம்: "minute", முன்னாடி: "ago",
  // Bengali key terms (bn-IN recognition)
  লিংক: "link", লিঙ্ক: "link", ওটিপি: "otp", কেওয়াইসি: "kyc", টাকা: "rupay", ব্যাংক: "bank", পুলিশ: "police",
  হ্যাঁ: "haan", না: "na",
};

const VOWELS: Record<string, string> = {
  अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o", ऍ: "e",
};

const SIGNS: Record<string, string> = {
  "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e",
};

const CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", ळ: "l", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
};

const NUKTA: Record<string, string> = { क: "q", ख: "kh", ग: "g", ज: "z", ड: "r", ढ: "rh", फ: "f", य: "y" };

// Precomposed nukta letters (U+0958 to U+095F) decompose under NFD.
const DEVANAGARI = /[ऀ-ॿ]/;
const INDIC = /[ऀ-෿]/;

interface Unit {
  text: string;
  consonant: boolean;
  schwa: boolean;
}

/** Generic Devanagari to Latin, with the usual Hindi schwa deletion. */
export function transliterateDevanagari(word: string): string {
  const chars = Array.from(word.normalize("NFD"));
  const units: Unit[] = [];
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (CONSONANTS[ch]) {
      let text = CONSONANTS[ch];
      if (chars[i + 1] === "़") {
        text = NUKTA[ch] ?? text;
        i += 1;
      }
      units.push({ text, consonant: true, schwa: true });
      continue;
    }
    const last = units[units.length - 1];
    if (ch === "्") {
      if (last?.consonant) last.schwa = false;
      continue;
    }
    if (SIGNS[ch]) {
      if (last?.consonant) {
        last.schwa = false;
        units.push({ text: SIGNS[ch], consonant: false, schwa: false });
      }
      continue;
    }
    if (VOWELS[ch]) {
      units.push({ text: VOWELS[ch], consonant: false, schwa: false });
      continue;
    }
    if (ch === "ं" || ch === "ँ") {
      units.push({ text: "n", consonant: false, schwa: false });
      continue;
    }
    if (ch === "ः") {
      units.push({ text: "h", consonant: false, schwa: false });
      continue;
    }
    if (ch === "़") continue;
    units.push({ text: ch, consonant: false, schwa: false });
  }

  // Word-final schwa drops: "नाम" -> naam, not naama.
  const lastConsonant = units.length - 1;
  if (units[lastConsonant]?.consonant && lastConsonant > 0) units[lastConsonant].schwa = false;

  // Medial schwa drops in V C(a) C V: "उनचास" -> unchaas, "रमेश" keeps ra-.
  const isVowel = (unit: Unit | undefined) => Boolean(unit && !unit.consonant && /^[aeiou]/.test(unit.text));
  const voiced = (index: number) => {
    const unit = units[index];
    if (!unit?.consonant) return false;
    return unit.schwa || isVowel(units[index + 1]);
  };
  for (let i = units.length - 2; i >= 1; i -= 1) {
    const unit = units[i];
    if (!unit.consonant || !unit.schwa) continue;
    const prev = units[i - 1];
    const prevVowel = prev.consonant ? prev.schwa : isVowel(prev);
    if (prevVowel && units[i + 1]?.consonant && voiced(i + 1)) unit.schwa = false;
  }

  return units.map((unit) => unit.text + (unit.consonant && unit.schwa ? "a" : "")).join("");
}

/**
 * Names read better in the usual Indian English spelling: "Ramesh Kumar",
 * "Sunita", not "Kumaar", "Suneetaa". Only for names that came from
 * Devanagari; a name the person typed in Latin is kept as typed.
 */
export function plainName(latin: string): string {
  return latin.replace(/aa/gi, "a").replace(/ee/gi, "i").replace(/oo/gi, "u");
}

export function hasDevanagari(text: string): boolean {
  return DEVANAGARI.test(text);
}

function romanizeWord(word: string): string {
  const known = WORDS[word] ?? WORDS[word.normalize("NFC")];
  if (known) return known;
  if (DEVANAGARI.test(word) && !/^[०-९]+$/.test(word)) return transliterateDevanagari(word);
  return word;
}

function romanizeToken(token: string): string {
  // Keep punctuation and digits around the word: "गया," -> "gaya,".
  return token.replace(/[ऀ-ॣ॰-෿‌‍.]+/g, (word) => {
    const core = word.replace(/^\.+|\.+$/g, "");
    if (!core) return word;
    return word.replace(core, romanizeWord(core));
  });
}

/**
 * Turn a native-script transcript into the romanized form the rules read.
 * Digits are left alone (normalizeDigits handles Indic digits). Latin text
 * and mixed tokens like "49,999" pass through unchanged.
 */
export function romanize(text: string): string {
  if (!INDIC.test(text)) return text;
  return text
    .replace(/।/g, ".")
    .split(/(\s+)/)
    .map((piece) => (INDIC.test(piece) ? romanizeToken(piece) : piece))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}
