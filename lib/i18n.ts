// UI copy for Hindi, English, Tamil, Bengali and Marathi.
// Telugu, Kannada, Malayalam, Gujarati and Punjabi use English text
// with their own speech recognition language.
// Translations should be checked by a native speaker.

import { LANG_CODES, type LangCode } from "./types";

export const SPEECH_LOCALE: Record<LangCode, string> = {
  hi: "hi-IN",
  en: "en-IN",
  ta: "ta-IN",
  te: "te-IN",
  bn: "bn-IN",
  mr: "mr-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  gu: "gu-IN",
  pa: "pa-IN",
};

export const LANG_LABELS: Record<LangCode, string> = {
  hi: "हिन्दी",
  en: "English",
  ta: "தமிழ்",
  te: "తెలుగు",
  bn: "বাংলা",
  mr: "मराठी",
  kn: "ಕನ್ನಡ",
  ml: "മലയാളം",
  gu: "ગુજરાતી",
  pa: "ਪੰਜਾਬੀ",
};

const UI_LANGS = ["hi", "en", "ta", "bn", "mr"] as const;
type UiLang = (typeof UI_LANGS)[number];

export type MessageKey =
  | "tagline"
  | "micCta"
  | "scamCheck"
  | "myCases"
  | "tryDemo"
  | "footer"
  | "listenPrompt"
  | "done"
  | "listening"
  | "typeInstead"
  | "typePlaceholder"
  | "send"
  | "repeatCloser"
  | "offlineBanner"
  | "offlineSpeech"
  | "voiceBestInChrome"
  | "micDenied"
  | "offlineExtract"
  | "call1930"
  | "readForMe"
  | "share"
  | "copy"
  | "copied"
  | "ackPrompt"
  | "ackSaved"
  | "notFiledYet"
  | "rightNowTitle"
  | "blockNow"
  | "blockFallback"
  | "bankSite"
  | "noOtp"
  | "hangRefund"
  | "hangUpNow"
  | "iHungUp"
  | "iDidThis"
  | "continueBtn"
  | "callFamily"
  | "scamLikely"
  | "scamMaybe"
  | "scamUnsure"
  | "edit"
  | "skip"
  | "sahiHai"
  | "invalidNumber"
  | "minutesSince"
  | "qName"
  | "qBank"
  | "qAmount"
  | "qTime"
  | "qUtr"
  | "qWhere"
  | "qHow"
  | "qSafety"
  | "checkName"
  | "checkBank"
  | "checkAmount"
  | "checkTime"
  | "checkUtr"
  | "checkWhere"
  | "checkHow"
  | "checkSafety"
  | "documents"
  | "downloadTxt"
  | "deleteCase"
  | "confirmDelete"
  | "cancel"
  | "statusDraft"
  | "statusReady"
  | "statusReported"
  | "noCases"
  | "back"
  | "chooseLanguage"
  | "scamPrompt"
  | "amountLabel"
  | "bankLabel"
  | "timeLabel"
  | "whereLabel"
  | "howLabel"
  | "nameLabel"
  | "phoneLabel"
  | "ackLabel"
  | "blockedLabel"
  | "moreDebitsLabel"
  | "scammerLabel"
  | "docComplaint"
  | "docStatement"
  | "docEmail"
  | "docEvidence"
  | "home"
  | "openCase";

const STRINGS: Record<UiLang, Record<MessageKey, string>> = {
  hi: {
    tagline: "Bolo, kya hua. Baaki hum likh denge.",
    micCta: "Paise gaye? Boliye",
    scamCheck: "Kya ye scam hai?",
    myCases: "Mere cases",
    tryDemo: "Demo case dekhein",
    footer: "Yeh sarkari seva nahi hai. 1930 par bhi zaroor call karein.",
    listenPrompt: "Ghabraiye mat. Jo hua, apne shabdon mein bataiye.",
    done: "Bas",
    listening: "Sun rahe hain",
    typeInstead: "Type karein",
    typePlaceholder: "Yahan likhiye",
    send: "Bhejein",
    repeatCloser: "Thoda paas aakar dobara boliye",
    offlineBanner: "Internet nahi hai. Aap likh kar bata sakte hain.",
    offlineSpeech: "Internet ke bina awaaz nahi chalegi. Likh kar bataiye.",
    voiceBestInChrome: "Awaaz Chrome mein sabse sahi chalti hai.",
    micDenied: "Mic band hai. Chrome mein lock par click karke microphone allow karein.",
    offlineExtract: "AI key nahi hai, offline extraction chal raha hai.",
    call1930: "1930 par call karein",
    readForMe: "Mere liye boliye",
    share: "Share",
    copy: "Copy",
    copied: "Copy ho gaya",
    ackPrompt: "Acknowledgement number boliye",
    ackSaved: "Number save ho gaya. Case report ho chuka hai.",
    notFiledYet: "Jab tak acknowledgement number nahi milta, complaint filed nahi maani jayegi.",
    rightNowTitle: "Abhi yeh karein",
    blockNow: "UPI ya card abhi block karein",
    blockFallback: "Card ya passbook ke peeche likha number call karein.",
    bankSite: "Bank ki website",
    noOtp: "Kisi ko OTP ya PIN mat batayein, aur koi app mat lagwayein.",
    hangRefund: "Jo refund ka waada kare, phone kaat dijiye. Yeh doosra scam hai.",
    hangUpNow: "Phone kaat dijiye",
    iHungUp: "Maine phone kaat diya",
    iDidThis: "Ho gaya",
    continueBtn: "Aage badhein",
    callFamily: "Parivar ko call karein",
    scamLikely: "Lagta hai scam hai",
    scamMaybe: "Shayad theek hai, phir bhi dhyan rakhein",
    scamUnsure: "Pakka nahi",
    edit: "Badlein",
    skip: "Pata nahi",
    sahiHai: "sahi hai?",
    invalidNumber: "Yeh number sahi nahi lagta. Ek baar aur boliye.",
    minutesSince: "Debit ke {n} minute",
    qName: "Aapka naam aur ek safe phone number batayiye.",
    qBank: "Paise kis bank ya app se gaye?",
    qAmount: "Kitne rupaye kate?",
    qTime: "Paisa kis samay kata?",
    qUtr: "Bank SMS mein 12 ankhon ka number kya hai?",
    qWhere: "Paise kahan gaye? UPI ID ya account number.",
    qHow: "Ek line mein batayiye, hua kya.",
    qSafety: "Kya UPI ya card block ho gaya? Aur paisa kat to nahi raha?",
    checkName: "Naam aur phone number",
    checkBank: "Bank ya wallet",
    checkAmount: "Rashi",
    checkTime: "Tarikh aur samay",
    checkUtr: "SMS ka 12 ankon ka number",
    checkWhere: "Paise kahan gaye",
    checkHow: "Hua kaise",
    checkSafety: "Block kiya, aur kat raha hai?",
    documents: "Kagaz",
    downloadTxt: "txt mein download",
    deleteCase: "Mita dein",
    confirmDelete: "Pakka is case ko mita dein?",
    cancel: "Rehne dein",
    statusDraft: "Draft",
    statusReady: "Taiyar",
    statusReported: "Report ho chuka",
    noCases: "Abhi koi case nahi.",
    back: "Wapas",
    chooseLanguage: "Bhasha badlein",
    scamPrompt: "Call ya message kya tha? Bataiye.",
    amountLabel: "Rashi",
    bankLabel: "Bank",
    timeLabel: "Samay",
    whereLabel: "Kahan gaye",
    howLabel: "Kya hua",
    nameLabel: "Naam",
    phoneLabel: "Phone number",
    ackLabel: "Acknowledgement number",
    blockedLabel: "Block ho gaya",
    moreDebitsLabel: "Aur paisa kat raha hai",
    scammerLabel: "Unka number",
    docComplaint: "cybercrime.gov.in ke liye likha hua",
    docStatement: "Samay ke hisaab se bayan",
    docEmail: "Bank ko email",
    docEvidence: "Saboot ki list",
    home: "Home",
    openCase: "Kholen",
  },
  en: {
    tagline: "Tell us what happened. We will write the rest.",
    micCta: "Lost money? Tell us",
    scamCheck: "Is this a scam?",
    myCases: "My cases",
    tryDemo: "Try a demo case",
    footer: "Not a government service. Always also call 1930.",
    listenPrompt: "Do not panic. Tell us what happened, in your own words.",
    done: "Done",
    listening: "Listening",
    typeInstead: "Type it",
    typePlaceholder: "Type here",
    send: "Send",
    repeatCloser: "Come a little closer and say it again",
    offlineBanner: "You are offline. You can still type what happened.",
    offlineSpeech: "Voice needs internet. Please type instead.",
    voiceBestInChrome: "Voice works best in Chrome.",
    micDenied: "Mic is blocked. In Chrome, click the lock and allow the microphone.",
    offlineExtract: "AI key not set, using offline extraction",
    call1930: "Call 1930",
    readForMe: "Read it for me",
    share: "Share",
    copy: "Copy",
    copied: "Copied",
    ackPrompt: "Say the acknowledgement number",
    ackSaved: "Number saved. This case is marked reported.",
    notFiledYet: "A complaint is not filed until you have an acknowledgement number.",
    rightNowTitle: "Do this now",
    blockNow: "Block UPI or your card now",
    blockFallback: "Call the number on the back of your card or passbook.",
    bankSite: "Bank website",
    noOtp: "Share no OTP or PIN with anyone, and install no app anyone asks for.",
    hangRefund: "Hang up on anyone offering a refund. That is a second scam.",
    hangUpNow: "Hang up the phone",
    iHungUp: "I hung up",
    iDidThis: "Done",
    continueBtn: "Continue",
    callFamily: "Call family",
    scamLikely: "This looks like a scam",
    scamMaybe: "Maybe fine, but stay careful",
    scamUnsure: "Not sure",
    edit: "Edit",
    skip: "I do not know",
    sahiHai: "is that right?",
    invalidNumber: "That number does not look right. Please say it once more.",
    minutesSince: "{n} minutes since the debit",
    qName: "Tell us your name and a safe phone number.",
    qBank: "Which bank or app did the money leave?",
    qAmount: "How many rupees were taken?",
    qTime: "When was the money taken?",
    qUtr: "What is the 12 digit number in your bank SMS?",
    qWhere: "Where did the money go? A UPI id or account number.",
    qHow: "In one line, what happened?",
    qSafety: "Is UPI or the card blocked, and is money still leaving?",
    checkName: "Name and phone number",
    checkBank: "Bank or wallet",
    checkAmount: "Amount",
    checkTime: "Date and time",
    checkUtr: "12 digit number in the SMS",
    checkWhere: "Where the money went",
    checkHow: "What happened",
    checkSafety: "Blocked, and still being debited?",
    documents: "Documents",
    downloadTxt: "Download as txt",
    deleteCase: "Delete",
    confirmDelete: "Delete this case?",
    cancel: "Keep it",
    statusDraft: "Draft",
    statusReady: "Ready",
    statusReported: "Reported",
    noCases: "No cases yet.",
    back: "Back",
    chooseLanguage: "Change language",
    scamPrompt: "What did the call or message say?",
    amountLabel: "Amount",
    bankLabel: "Bank",
    timeLabel: "Time",
    whereLabel: "Where it went",
    howLabel: "What happened",
    nameLabel: "Name",
    phoneLabel: "Phone number",
    ackLabel: "Acknowledgement number",
    blockedLabel: "Blocked",
    moreDebitsLabel: "Money still leaving",
    scammerLabel: "Their number",
    docComplaint: "Text for cybercrime.gov.in",
    docStatement: "Statement in time order",
    docEmail: "Email to the bank",
    docEvidence: "Evidence list",
    home: "Home",
    openCase: "Open",
  },
  ta: {
    tagline: "Enna nadanthudhu sollunga. Micham naanga ezhuthu vidrom.",
    micCta: "Panam poyacha? Sollunga",
    scamCheck: "Idhu scam-a?",
    myCases: "En case",
    tryDemo: "Demo case paakalam",
    footer: "Idhu arasa seva illa. 1930-kum call pannunga.",
    listenPrompt: "Bayapadatheenga. Enna nadanthudhu, unga vaarthaila sollunga.",
    done: "Pothum",
    listening: "Kekkurom",
    typeInstead: "Type pannunga",
    typePlaceholder: "Inga ezhuthunga",
    send: "Anuppu",
    repeatCloser: "Konjam pakkathula vandhu thirumba sollunga",
    offlineBanner: "Internet illa. Type panni sollalam.",
    offlineSpeech: "Internet illana voice velakkaadhu. Type pannunga.",
    voiceBestInChrome: "Voice Chrome-la nalla velakkum.",
    micDenied: "Mic permission illa. Chrome-la lock-a click panni microphone allow pannunga.",
    offlineExtract: "AI key illa, offline extraction dhaan.",
    call1930: "1930-ku call pannunga",
    readForMe: "Enakkaga sollunga",
    share: "Share",
    copy: "Copy",
    copied: "Copy aayiduchu",
    ackPrompt: "Acknowledgement number sollunga",
    ackSaved: "Number save aayiduchu. Case report aayiduchu.",
    notFiledYet: "Acknowledgement number varra varaikkum complaint file aagala.",
    rightNowTitle: "Ippove idha pannunga",
    blockNow: "UPI illa card-a ippove block pannunga",
    blockFallback: "Card illa passbook pinnaadi irukkura number-ku call pannunga.",
    bankSite: "Bank website",
    noOtp: "Yaarkittaiyum OTP, PIN sollatheenga. App install pannatheenga.",
    hangRefund: "Refund promise panna phone-a cut pannunga. Adhu rendavathu scam.",
    hangUpNow: "Phone-a cut pannunga",
    iHungUp: "Phone cut pannitten",
    iDidThis: "Aayiduchu",
    continueBtn: "Aduthu",
    callFamily: "Kudumbathai call pannunga",
    scamLikely: "Scam maari theriyudhu",
    scamMaybe: "Sariya irukkalam, aana kavanam",
    scamUnsure: "Urruthi illa",
    edit: "Maathunga",
    skip: "Theriyadhu",
    sahiHai: "sariya?",
    invalidNumber: "Indha number sari illa. Innoru thadava sollunga.",
    minutesSince: "Debit aayi {n} nimisham",
    qName: "Unga peyarum oru safe phone numberum sollunga.",
    qBank: "Panam edhu bank illa app-la irundhu pochchu?",
    qAmount: "Evvalavu panam pochchu?",
    qTime: "Eppo panam pochchu?",
    qUtr: "Bank SMS-la irukkura 12 anka enna?",
    qWhere: "Panam enga pochchu? UPI ID illa account number.",
    qHow: "Oru varthaila enna nadanthudhu sollunga.",
    qSafety: "UPI illa card block panniteengala? Innum panam poyittu irukka?",
    checkName: "Peyar, phone number",
    checkBank: "Bank illa wallet",
    checkAmount: "Thogai",
    checkTime: "Naal, neram",
    checkUtr: "SMS-la 12 anka",
    checkWhere: "Panam enga pochchu",
    checkHow: "Eppadi nadanthudhu",
    checkSafety: "Block, innum debit",
    documents: "Kagithangal",
    downloadTxt: "txt download",
    deleteCase: "Neekku",
    confirmDelete: "Indha case-a neekkava?",
    cancel: "Vendaam",
    statusDraft: "Draft",
    statusReady: "Ready",
    statusReported: "Report aayiduchu",
    noCases: "Innum case illa.",
    back: "Thirumbu",
    chooseLanguage: "Mozhi maathunga",
    scamPrompt: "Call illa message enna sonnadhu?",
    amountLabel: "Thogai",
    bankLabel: "Bank",
    timeLabel: "Neram",
    whereLabel: "Enga pochchu",
    howLabel: "Enna nadanthudhu",
    nameLabel: "Peyar",
    phoneLabel: "Phone number",
    ackLabel: "Acknowledgement number",
    blockedLabel: "Block aayiduchu",
    moreDebitsLabel: "Innum panam pogudhu",
    scammerLabel: "Avanga number",
    docComplaint: "cybercrime.gov.in ku ezhuthu",
    docStatement: "Neram vara varisai",
    docEmail: "Bank ku email",
    docEvidence: "Evidence list",
    home: "Home",
    openCase: "Thirappu",
  },
  bn: {
    tagline: "Ki hoyeche bolun. Baki amra likhe debo.",
    micCta: "Taka geche? Bolun",
    scamCheck: "Eta ki scam?",
    myCases: "Amar case",
    tryDemo: "Demo case dekhen",
    footer: "Eta sarkari seva noy. 1930-teo call korun.",
    listenPrompt: "Ghababen na. Ki hoyeche, nijer bhashay bolun.",
    done: "Bas",
    listening: "Shunchi",
    typeInstead: "Type korun",
    typePlaceholder: "Ekhane likhun",
    send: "Pathan",
    repeatCloser: "Ektu kache eshe abar bolun",
    offlineBanner: "Internet nei. Likhe bolte paren.",
    offlineSpeech: "Internet chara awaj cholbe na. Likhe bolun.",
    voiceBestInChrome: "Voice Chrome-e bhalo kaj kore.",
    micDenied: "Mic er anumati nei. Chrome-e lock e click kore microphone allow korun.",
    offlineExtract: "AI key nei, offline extraction cholche.",
    call1930: "1930-te call korun",
    readForMe: "Amar jonno bolun",
    share: "Share",
    copy: "Copy",
    copied: "Copy hoyeche",
    ackPrompt: "Acknowledgement number bolun",
    ackSaved: "Number save hoyeche. Case report hoyeche.",
    notFiledYet: "Acknowledgement number na paoya porjonto complaint file hoy ni.",
    rightNowTitle: "Ekhuni eita korun",
    blockNow: "UPI ba card ekhuni block korun",
    blockFallback: "Card ba passbook-er pechone je number, seta call korun.",
    bankSite: "Bank er website",
    noOtp: "Kakho OTP ba PIN deben na. Kono app install korben na.",
    hangRefund: "Refund er promise hole phone kete din. Eta abar ekta scam.",
    hangUpNow: "Phone kete din",
    iHungUp: "Phone kete diyechi",
    iDidThis: "Hoyeche",
    continueBtn: "Egiye jan",
    callFamily: "Paribar ke call korun",
    scamLikely: "Scam mone hocche",
    scamMaybe: "Thik thakte pare, tabu sajag thakun",
    scamUnsure: "Nischit noy",
    edit: "Badlan",
    skip: "Jani na",
    sahiHai: "thik ache?",
    invalidNumber: "Number ta thik lagche na. Arekbar bolun.",
    minutesSince: "Debit er {n} minute",
    qName: "Apnar naam ar ekta safe phone number bolun.",
    qBank: "Taka kon bank ba app theke geche?",
    qAmount: "Koto taka geche?",
    qTime: "Kobe taka geche?",
    qUtr: "Bank SMS e 12 sonkhar number ta ki?",
    qWhere: "Taka kothay geche? UPI ID ba account number.",
    qHow: "Ek line e bolun ki hoyeche.",
    qSafety: "UPI ba card block korechen? Ar taka katche?",
    checkName: "Naam ar phone",
    checkBank: "Bank ba wallet",
    checkAmount: "Poriman",
    checkTime: "Tarikh ar somoy",
    checkUtr: "SMS er 12 sonkha",
    checkWhere: "Taka kothay geche",
    checkHow: "Ki hoyeche",
    checkSafety: "Block, ar katche?",
    documents: "Kagaj",
    downloadTxt: "txt download",
    deleteCase: "Muchen",
    confirmDelete: "Ei case muchben?",
    cancel: "Thakte din",
    statusDraft: "Draft",
    statusReady: "Ready",
    statusReported: "Report hoyeche",
    noCases: "Ekhon kono case nei.",
    back: "Pichone",
    chooseLanguage: "Bhasha badlan",
    scamPrompt: "Call ba message e ki bolechilo?",
    amountLabel: "Poriman",
    bankLabel: "Bank",
    timeLabel: "Somoy",
    whereLabel: "Kothay geche",
    howLabel: "Ki hoyeche",
    nameLabel: "Naam",
    phoneLabel: "Phone number",
    ackLabel: "Acknowledgement number",
    blockedLabel: "Block hoyeche",
    moreDebitsLabel: "Ar taka katche",
    scammerLabel: "Oder number",
    docComplaint: "cybercrime.gov.in er lekha",
    docStatement: "Somoy onujayi biboron",
    docEmail: "Bank ke email",
    docEvidence: "Proof er list",
    home: "Home",
    openCase: "Kholun",
  },
  mr: {
    tagline: "Kay zale te sanga. Baki aamhi lihun deu.",
    micCta: "Paise gele? Sanga",
    scamCheck: "He scam aahe ka?",
    myCases: "Maze case",
    tryDemo: "Demo case paha",
    footer: "Hi sarkari seva nahi. 1930 la pan call kara.",
    listenPrompt: "Ghabaru naka. Kay zale, tumchya shabdat sanga.",
    done: "Bas",
    listening: "Aikto aaho",
    typeInstead: "Type kara",
    typePlaceholder: "Ithe liha",
    send: "Pathva",
    repeatCloser: "Thode javal yeun parat sanga",
    offlineBanner: "Internet nahi. Lihun sangta yeil.",
    offlineSpeech: "Internet shivay awaz chalnar nahi. Liha.",
    voiceBestInChrome: "Voice Chrome madhe changle chalte.",
    micDenied: "Mic chi parwanagi nahi. Chrome madhye lock var click karun microphone allow kara.",
    offlineExtract: "AI key nahi, offline extraction chaloo aahe.",
    call1930: "1930 la call kara",
    readForMe: "Majhyasathi bolun dakhva",
    share: "Share",
    copy: "Copy",
    copied: "Copy zale",
    ackPrompt: "Acknowledgement number sanga",
    ackSaved: "Number save zala. Case report zala.",
    notFiledYet: "Acknowledgement number mileparyant complaint file zali nahi.",
    rightNowTitle: "Aata he kara",
    blockNow: "UPI kinva card aata block kara",
    blockFallback: "Card kinva passbook chya mage cha number call kara.",
    bankSite: "Bank chi website",
    noOtp: "Konala OTP kinva PIN sangu naka. App install karu naka.",
    hangRefund: "Refund che vakde asel tar phone kapa. He dusre scam aste.",
    hangUpNow: "Phone kapa",
    iHungUp: "Mi phone kadla",
    iDidThis: "Zale",
    continueBtn: "Pudhe",
    callFamily: "Parivarala call kara",
    scamLikely: "Scam vatat aahe",
    scamMaybe: "Thik asu shakte, pan savad raha",
    scamUnsure: "Pakke nahi",
    edit: "Badla",
    skip: "Mahit nahi",
    sahiHai: "barobar aahe?",
    invalidNumber: "Ha number barobar vatat nahi. Parat sanga.",
    minutesSince: "Debit nantar {n} minute",
    qName: "Tumche naav ani ek safe phone number sanga.",
    qBank: "Paise kontya bank kinva app madhun gele?",
    qAmount: "Kiti rupaye gele?",
    qTime: "Paise kevha gele?",
    qUtr: "Bank SMS madhla 12 ankancha number kay aahe?",
    qWhere: "Paise kuthe gele? UPI ID kinva account number.",
    qHow: "Ek olit kay zale te sanga.",
    qSafety: "UPI kinva card block kela ka? Ajun paise jat ahet ka?",
    checkName: "Naav ani phone",
    checkBank: "Bank kinva wallet",
    checkAmount: "Rakkam",
    checkTime: "Tarikh ani vel",
    checkUtr: "SMS cha 12 ankancha number",
    checkWhere: "Paise kuthe gele",
    checkHow: "Kay zale",
    checkSafety: "Block, ajun debit?",
    documents: "Kagadpatre",
    downloadTxt: "txt download",
    deleteCase: "Kadhun taka",
    confirmDelete: "Ha case kadhun takaycha?",
    cancel: "Theva",
    statusDraft: "Draft",
    statusReady: "Tayyar",
    statusReported: "Report zale",
    noCases: "Ajhun case nahi.",
    back: "Parat",
    chooseLanguage: "Bhasha badla",
    scamPrompt: "Call kinva message madhye kay mhantle?",
    amountLabel: "Rakkam",
    bankLabel: "Bank",
    timeLabel: "Vel",
    whereLabel: "Kuthe gele",
    howLabel: "Kay zale",
    nameLabel: "Naav",
    phoneLabel: "Phone number",
    ackLabel: "Acknowledgement number",
    blockedLabel: "Block zale",
    moreDebitsLabel: "Ajun paise jat ahet",
    scammerLabel: "Tyancha number",
    docComplaint: "cybercrime.gov.in sathi laksha",
    docStatement: "Velanusar nivad",
    docEmail: "Bank la email",
    docEvidence: "Puraavyachi yadi",
    home: "Home",
    openCase: "Ughada",
  },
};

export function isLangCode(value: string): value is LangCode {
  return (LANG_CODES as readonly string[]).includes(value);
}

export function defaultLanguage(): LangCode {
  if (typeof navigator === "undefined") return "hi";
  const code = navigator.language.slice(0, 2).toLowerCase();
  if (isLangCode(code)) return code;
  return "hi";
}

export function t(lang: LangCode, key: MessageKey): string {
  const table: UiLang = (UI_LANGS as readonly string[]).includes(lang)
    ? (lang as UiLang)
    : "en";
  return STRINGS[table][key];
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
    values[name] === undefined ? "" : String(values[name]),
  );
}
