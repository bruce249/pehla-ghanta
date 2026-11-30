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
  | "homeTitle"
  | "homeLead"
  | "micCta"
  | "scamCheck"
  | "myCases"
  | "tryDemo"
  | "footer"
  | "listenPrompt"
  | "listenMic"
  | "speakNow"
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
  | "cardLead"
  | "readForMe"
  | "share"
  | "copy"
  | "copied"
  | "ackPrompt"
  | "ackSaved"
  | "ackSkip"
  | "afterCallBtn"
  | "notFiledYet"
  | "rightNowTitle"
  | "rightNowLead"
  | "blockNow"
  | "blockFallback"
  | "bankSite"
  | "callBank"
  | "noOtp"
  | "hangRefund"
  | "hangUpNow"
  | "iHungUp"
  | "didBlock"
  | "understood"
  | "cutCall"
  | "iDidThis"
  | "continueBtn"
  | "nextCard"
  | "callFamily"
  | "scamLikely"
  | "scamMaybe"
  | "scamUnsure"
  | "scamReasonDigital"
  | "scamReasonOtp"
  | "scamReasonKyc"
  | "scamReasonMistake"
  | "scamReasonPrize"
  | "scamReasonJob"
  | "scamReasonTrading"
  | "scamReasonMaybe"
  | "scamReasonEmpty"
  | "scamReasonUnsure"
  | "edit"
  | "skip"
  | "yesBtn"
  | "noBtn"
  | "yesShort"
  | "noShort"
  | "sahiHai"
  | "invalidNumber"
  | "minutesSince"
  | "progress"
  | "savedTitle"
  | "qName"
  | "qPhone"
  | "qBank"
  | "qAmount"
  | "qTime"
  | "qUtr"
  | "qWhere"
  | "qHow"
  | "qBlocked"
  | "qMore"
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
  | "docsLead"
  | "showDoc"
  | "hideDoc"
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
  | "checkAnother"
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
  | "openCase"
  | "startOver"
  | "missingCase"
  | "demoNote"
  | "demoNext"
  | "demoWait"
  | "howKyc"
  | "howArrest"
  | "howOtp"
  | "howLink"
  | "howRemote"
  | "howJob"
  | "howInvest"
  | "howWrong"
  | "howLottery"
  | "howPower"
  | "howOther"
  | "heardSoFar"
  | "minsAgo"
  | "secretAlert"
  | "demoPause"
  | "demoPlay"
  | "demoDone";

const STRINGS: Record<UiLang, Partial<Record<MessageKey, string>>> = {
  hi: {
    tagline: "बोलिए, क्या हुआ। बाकी हम लिख देंगे।",
    homeTitle: "पैसे कट गए?",
    homeLead: "घबराइए मत। बोलिए। हम 1930 के लिए लिख देंगे।",
    micCta: "पैसे गए? बोलिए",
    scamCheck: "क्या यह स्कैम है?",
    myCases: "मेरी शिकायतें",
    tryDemo: "1 मिनट का उदाहरण देखें",
    footer: "यह सरकारी सेवा नहीं है। 1930 पर भी कॉल करें।",
    listenPrompt: "घबराइए मत। जो हुआ, अपने शब्दों में बताइए।",
    listenMic: "बोलना शुरू करें",
    speakNow: "जवाब बोलिए",
    done: "बस",
    listening: "सुन रहे हैं",
    typeInstead: "बोल नहीं पा रहे? लिखिए",
    typePlaceholder: "यहाँ लिखिए",
    send: "आगे बढ़ें",
    repeatCloser: "थोड़ा पास आकर दोबारा बोलिए।",
    offlineBanner: "इंटरनेट नहीं है। आप लिखकर बता सकते हैं।",
    offlineSpeech: "इंटरनेट के बिना आवाज़ नहीं चलेगी। लिखकर बताइए।",
    voiceBestInChrome: "आवाज़ Chrome में सबसे सही चलती है।",
    micDenied: "माइक बंद है। Chrome में लॉक पर क्लिक करके माइक्रोफ़ोन चालू करें।",
    offlineExtract: "AI key नहीं है, ऑफलाइन लिखा जा रहा है।",
    call1930: "1930 पर कॉल करें",
    cardLead: "ये बातें धीरे पढ़कर सुनाइए।",
    readForMe: "मेरे लिए बोलिए",
    share: "शेयर",
    copy: "कॉपी",
    copied: "कॉपी हो गया",
    ackPrompt: "1930 ने जो नंबर दिया, वह बोलिए।",
    ackSaved: "नंबर सेव हो गया। शिकायत बता दी गई है।",
    ackSkip: "अभी नंबर नहीं मिला",
    afterCallBtn: "कॉल हो गई? नंबर लिखिए",
    notFiledYet: "जब तक यह नंबर न मिले, शिकायत दर्ज नहीं मानी जाएगी।",
    rightNowTitle: "अभी यह करें",
    rightNowLead: "1930 पर कॉल से पहले ये तीन काम करें।",
    blockNow: "UPI या कार्ड अभी बंद करें",
    blockFallback: "कार्ड या पासबुक के पीछे लिखा नंबर कॉल करें।",
    bankSite: "बैंक की वेबसाइट",
    callBank: "बैंक को कॉल करें",
    noOtp: "किसी को OTP या PIN मत बताइए। कोई ऐप मत लगवाइए।",
    hangRefund: "जो रिफंड का वादा करे, कॉल काट दीजिए। यह दूसरा स्कैम है।",
    hangUpNow: "फ़ोन काट दीजिए",
    iHungUp: "मैंने फ़ोन काट दिया",
    didBlock: "मैंने बंद कर दिया",
    understood: "समझ गया",
    cutCall: "कॉल काट दिया",
    iDidThis: "हो गया",
    continueBtn: "आगे बढ़ें",
    nextCard: "1930 का कार्ड देखें",
    callFamily: "परिवार को बताइए",
    scamLikely: "लगता है स्कैम है",
    scamMaybe: "शायद ठीक है, फिर भी ध्यान रखें",
    scamUnsure: "पक्का नहीं",
    scamReasonDigital: "पुलिस, कोर्ट या एजेंसी के नाम पर पैसे माँगना, या वीडियो कॉल पर रोकना, स्कैम है।",
    scamReasonOtp: "कोई असली अधिकारी OTP, PIN, CVV या स्क्रीन शेयर नहीं माँगता।",
    scamReasonKyc: "लिंक के साथ KYC खत्म होने की धमकी स्कैम है। बैंक ऐसे खाता नहीं बंद करते।",
    scamReasonMistake: "अजनबी कहे कि पैसे गलती से आ गए और वापस भेजो, तो यह स्कैम है।",
    scamReasonPrize: "इनाम से पहले फीस माँगे, तो यह स्कैम है।",
    scamReasonJob: "लाइक या रिव्यू का काम देकर फिर पैसे माँगना स्कैम है।",
    scamReasonTrading: "पक्का मुनाफा बताने वाला ग्रुप स्कैम है।",
    scamReasonMaybe: "हो सकता है ठीक हो। पैसे भेजने, कोड बताने या ऐप लगाने से पहले घर वालों से पूछिए।",
    scamReasonEmpty: "कॉल या मैसेज के बारे में थोड़ा और बताइए।",
    scamReasonUnsure: "इससे पक्का नहीं हुआ। भरोसे वाले व्यक्ति की हाँ के बिना पैसे मत भेजिए।",
    edit: "बदलें",
    skip: "पता नहीं",
    yesBtn: "हाँ, सही है",
    noBtn: "नहीं, फिर से",
    yesShort: "हाँ",
    noShort: "नहीं",
    sahiHai: "क्या यह सही है?",
    invalidNumber: "यह नंबर सही नहीं लगता। एक बार और बोलिए।",
    minutesSince: "पैसे कटे {n} मिनट हुए",
    progress: "{done} हो गए, {total} में से",
    savedTitle: "जो लिख लिया",
    qName: "आपका नाम बताइए।",
    qPhone: "एक फ़ोन नंबर बताइए, जिस पर आप कॉल उठा सकें।",
    qBank: "पैसे किस बैंक या ऐप से गए?",
    qAmount: "कितने रुपये कटे?",
    qTime: "पैसे किस समय कटे?",
    qUtr: "बैंक के मैसेज में 12 अंकों का नंबर क्या है?",
    qWhere: "पैसे कहाँ गए? UPI आईडी या खाता नंबर।",
    qHow: "एक लाइन में बताइए, हुआ क्या।",
    qBlocked: "क्या UPI या कार्ड बंद हो गया?",
    qMore: "क्या अभी भी पैसे कट रहे हैं?",
    qSafety: "क्या UPI या कार्ड बंद हो गया? और पैसे कट तो नहीं रहे?",
    checkName: "नाम और फ़ोन नंबर",
    checkBank: "बैंक या ऐप",
    checkAmount: "रकम",
    checkTime: "तारीख और समय",
    checkUtr: "मैसेज का 12 अंकों का नंबर",
    checkWhere: "पैसे कहाँ गए",
    checkHow: "हुआ क्या",
    checkSafety: "बंद किया? और कट रहा है?",
    documents: "कागज तैयार हैं",
    docsLead: "ये अंग्रेज़ी में हैं, ताकि वेबसाइट और बैंक पढ़ सकें।",
    showDoc: "पढ़ें",
    hideDoc: "छुपाएँ",
    downloadTxt: "सभी डाउनलोड करें",
    deleteCase: "मिटा दें",
    confirmDelete: "हाँ, मिटा दें",
    cancel: "रहने दें",
    statusDraft: "अधूरी",
    statusReady: "1930 के लिए तैयार",
    statusReported: "बता दी गई",
    noCases: "अभी कोई शिकायत नहीं।",
    back: "वापस",
    chooseLanguage: "भाषा बदलें",
    scamPrompt: "कॉल या मैसेज में क्या कहा? बोलिए।",
    checkAnother: "एक और देखें",
    amountLabel: "रकम",
    bankLabel: "बैंक",
    timeLabel: "समय",
    whereLabel: "कहाँ गए",
    howLabel: "क्या हुआ",
    nameLabel: "नाम",
    phoneLabel: "फ़ोन नंबर",
    ackLabel: "1930 वाला नंबर",
    blockedLabel: "बंद हो गया",
    moreDebitsLabel: "और पैसे कट रहे हैं",
    scammerLabel: "उनका नंबर",
    docComplaint: "cybercrime.gov.in के लिए लिखा हुआ",
    docStatement: "समय के हिसाब से बयान",
    docEmail: "बैंक को ईमेल",
    docEvidence: "सबूत की सूची",
    home: "वापस",
    openCase: "जारी रखें",
    startOver: "शुरू करें",
    missingCase: "यह शिकायत इस फ़ोन पर नहीं है।",
    demoNote: "यह उदाहरण है। असली शिकायत नहीं।",
    demoNext: "उदाहरण में आगे बढ़ें",
    demoWait: "उदाहरण की बात लिखी जा रही है।",
    howKyc: "KYC के नाम पर लिंक आया",
    howArrest: "वीडियो कॉल पर पैसे माँगे",
    howOtp: "OTP या PIN माँगा गया",
    howLink: "लिंक खुलते ही पैसे निकल गए",
    howRemote: "स्क्रीन शेयर वाला ऐप लगवाया",
    howJob: "लाइक या रिव्यू के काम के नाम पर पैसे माँगे",
    howInvest: "ज्यादा मुनाफे का वादा करके पैसे लिए",
    howWrong: "गलती से पैसे भेजने को कहा",
    howLottery: "इनाम के लिए पहले पैसे माँगे",
    howPower: "बिजली बिल के नाम पर पैसे माँगे",
    howOther: "संदिग्ध कॉल या मैसेज के बाद पैसे कटे",
    heardSoFar: "अब तक समझा",
    minsAgo: "{n} मिनट पहले",
    secretAlert: "PIN या OTP बताया। पहले खाता बंद कराएँ।",
    demoPause: "रोकें",
    demoPlay: "चलाएँ",
    demoDone: "उदाहरण पूरा हुआ। यही काग़ज़ असली शिकायत में बनते हैं।",
  },
  en: {
    tagline: "Tell us what happened. We will write the rest.",
    homeTitle: "Money gone?",
    homeLead: "Do not panic. Speak. We will write it for 1930.",
    micCta: "Lost money? Tell us",
    scamCheck: "Is this a scam?",
    myCases: "My reports",
    tryDemo: "Watch a 1-minute example",
    footer: "Not a government service. Always also call 1930.",
    listenPrompt: "Do not panic. Tell us what happened, in your own words.",
    listenMic: "Start speaking",
    speakNow: "Say your answer",
    done: "Done",
    listening: "Listening",
    typeInstead: "Cannot speak? Type it",
    typePlaceholder: "Type here",
    send: "Continue",
    repeatCloser: "Come a little closer and say it again.",
    offlineBanner: "You are offline. You can still type what happened.",
    offlineSpeech: "Voice needs internet. Please type instead.",
    voiceBestInChrome: "Voice works best in Chrome.",
    micDenied: "Mic is blocked. In Chrome, click the lock and allow the microphone.",
    offlineExtract: "AI key not set, using offline extraction",
    call1930: "Call 1930",
    cardLead: "Read these facts slowly.",
    readForMe: "Read it for me",
    share: "Share",
    copy: "Copy",
    copied: "Copied",
    ackPrompt: "Say the number 1930 gave you.",
    ackSaved: "Number saved. This report is marked as told to 1930.",
    ackSkip: "I do not have the number yet",
    afterCallBtn: "Call done? Enter the number",
    notFiledYet: "A complaint is not filed until you have that number.",
    rightNowTitle: "Do this now",
    rightNowLead: "Do these three things before you call 1930.",
    blockNow: "Block UPI or your card now",
    blockFallback: "Call the number on the back of your card or passbook.",
    bankSite: "Bank website",
    callBank: "Call the bank",
    noOtp: "Share no OTP or PIN with anyone, and install no app anyone asks for.",
    hangRefund: "Hang up on anyone offering a refund. That is a second scam.",
    hangUpNow: "Hang up the phone",
    iHungUp: "I hung up",
    didBlock: "I blocked it",
    understood: "I understand",
    cutCall: "I hung up",
    iDidThis: "Done",
    continueBtn: "Continue",
    nextCard: "See the 1930 card",
    callFamily: "Tell your family",
    scamLikely: "This looks like a scam",
    scamMaybe: "Maybe fine, but stay careful",
    scamUnsure: "Not sure",
    scamReasonDigital: "A police, court or agency call that asks for money, or keeps you on a video call, is a scam.",
    scamReasonOtp: "Nobody official will ask for an OTP, PIN, CVV, or a screen-share app.",
    scamReasonKyc: "A KYC expiry threat with a link is a scam. Banks do not close accounts that way.",
    scamReasonMistake: "A stranger who says money arrived by mistake, and asks you to send it back, is a scam.",
    scamReasonPrize: "A prize that asks for a fee first is a scam.",
    scamReasonJob: "A job that pays you to like or review, then asks you to pay, is a scam.",
    scamReasonTrading: "A group promising a sure profit is a scam.",
    scamReasonMaybe: "This may be fine. Ask family before you pay, share a code, or install an app.",
    scamReasonEmpty: "Say a little more about the call or message.",
    scamReasonUnsure: "This is not clear. Do not send money until someone you trust agrees.",
    edit: "Edit",
    skip: "I do not know",
    yesBtn: "Yes, that is right",
    noBtn: "No, say it again",
    yesShort: "Yes",
    noShort: "No",
    sahiHai: "Is that right?",
    invalidNumber: "That number does not look right. Please say it once more.",
    minutesSince: "{n} minutes since the money left",
    progress: "{done} of {total} done",
    savedTitle: "What we wrote down",
    qName: "What is your name?",
    qPhone: "Give a phone number you can answer.",
    qBank: "Which bank or app did the money leave?",
    qAmount: "How many rupees were taken?",
    qTime: "What time did the money leave?",
    qUtr: "What is the 12 digit number in your bank SMS?",
    qWhere: "Where did the money go? A UPI id or account number.",
    qHow: "In one line, what happened?",
    qBlocked: "Is UPI or the card blocked?",
    qMore: "Is money still leaving?",
    qSafety: "Is UPI or the card blocked, and is money still leaving?",
    checkName: "Name and phone number",
    checkBank: "Bank or app",
    checkAmount: "Amount",
    checkTime: "Date and time",
    checkUtr: "12 digit number in the SMS",
    checkWhere: "Where the money went",
    checkHow: "What happened",
    checkSafety: "Blocked, and still leaving?",
    documents: "Your papers are ready",
    docsLead: "These are in English so the website and the bank can read them.",
    showDoc: "Read",
    hideDoc: "Hide",
    downloadTxt: "Download all",
    deleteCase: "Delete",
    confirmDelete: "Yes, delete",
    cancel: "Keep it",
    statusDraft: "Not finished",
    statusReady: "Ready for 1930",
    statusReported: "Told to 1930",
    noCases: "No reports yet.",
    back: "Back",
    chooseLanguage: "Change language",
    scamPrompt: "What did the call or message say? Tell us.",
    checkAnother: "Check another",
    amountLabel: "Amount",
    bankLabel: "Bank",
    timeLabel: "Time",
    whereLabel: "Where it went",
    howLabel: "What happened",
    nameLabel: "Name",
    phoneLabel: "Phone number",
    ackLabel: "1930 number",
    blockedLabel: "Blocked",
    moreDebitsLabel: "Money still leaving",
    scammerLabel: "Their number",
    docComplaint: "Text for cybercrime.gov.in",
    docStatement: "Statement in time order",
    docEmail: "Email to the bank",
    docEvidence: "Evidence list",
    home: "Back",
    openCase: "Continue",
    startOver: "Start",
    missingCase: "This report is not on this phone.",
    demoNote: "This is an example. Not a real report.",
    demoNext: "Next in the example",
    demoWait: "Writing the example now.",
    howKyc: "A KYC link asked for the money",
    howArrest: "A video call demanded money",
    howOtp: "They asked for an OTP or PIN",
    howLink: "Money left after a link was opened",
    howRemote: "A screen-share app was installed",
    howJob: "A like or review job asked for money",
    howInvest: "A sure-profit pitch took the money",
    howWrong: "Someone asked for a mistaken transfer back",
    howLottery: "A prize asked for a fee first",
    howPower: "An electricity-bill message asked for money",
    howOther: "Money left after a suspicious call or message",
    heardSoFar: "Understood so far",
    minsAgo: "{n} min ago",
    secretAlert: "PIN or OTP shared. Block the account first.",
    demoPause: "Pause",
    demoPlay: "Play",
    demoDone: "Example finished. A real report makes these same papers.",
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

const INDIAN_DEFAULTS = new Set<LangCode>(["hi", "ta", "te", "bn", "mr", "kn", "ml", "gu", "pa"]);

export function defaultLanguage(): LangCode {
  if (typeof navigator === "undefined") return "hi";
  const code = navigator.language.slice(0, 2).toLowerCase();
  if (isLangCode(code) && INDIAN_DEFAULTS.has(code)) return code;
  return "hi";
}

export function t(lang: LangCode, key: MessageKey): string {
  const table: UiLang = (UI_LANGS as readonly string[]).includes(lang)
    ? (lang as UiLang)
    : "en";
  return STRINGS[table][key] || STRINGS.en[key] || STRINGS.hi[key] || key;
}

const HOW_KEYS: Record<string, MessageKey> = {
  KYC_UPDATE: "howKyc",
  DIGITAL_ARREST: "howArrest",
  OTP_SHARED: "howOtp",
  PHISHING_LINK: "howLink",
  REMOTE_ACCESS: "howRemote",
  JOB_TASK: "howJob",
  INVESTMENT: "howInvest",
  WRONG_TRANSFER: "howWrong",
  LOTTERY: "howLottery",
  ELECTRICITY_BILL: "howPower",
  SEXTORTION: "howOther",
  OTHER: "howOther",
};

export function plainHow(lang: LangCode, fraudType: string | undefined, english: string | undefined): string {
  if (lang === "en") return english || "";
  if (fraudType && HOW_KEYS[fraudType]) return t(lang, HOW_KEYS[fraudType]);
  return english || "";
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
    values[name] === undefined ? "" : String(values[name]),
  );
}
