# Pehla Ghanta: Build Spec for the Coding Agent

You are building **Pehla Ghanta** ("The First Hour"), a voice-first web app that helps a person in India who has just lost money to online fraud report it within the first hour. The user speaks what happened in their own language. The app pulls out the details 1930 (India's cybercrime helpline) needs, asks only for what is missing, reads numbers back to confirm them, and produces a ready-to-read 1930 card plus English complaint documents.

This is a hackathon submission (Scaler x Wispr Flow "Build for Bharat", Round 2, theme: Public infrastructure and civic services). Read the **Hard requirements** section first. If any of them fails, the entry is rejected without being judged.

---

## 1. Hard requirements (non-negotiable)

1. The app starts with **one command from a fresh clone**: `docker compose up --build`.
2. `docker-compose.yml` maps the port: `ports: - "3000:3000"`. Opening `http://localhost:3000` must show the Pehla Ghanta home screen, not a default server page.
3. The app must **build and start with no `.env` file and no API keys**. Nothing may read a key at build time. Features that need a key show a small "AI key not set, using offline extraction" note and keep working.
4. Do **not** use `env_file:` in `docker-compose.yml` (it fails when `.env` is missing). Use `environment:` with defaults instead, for example `LLM_API_KEY: ${LLM_API_KEY:-}`. Compose reads `.env` automatically if it exists and does not fail if it doesn't.
5. Add `.env.example` listing every variable with placeholder values. Never commit a real key. Add `.env` to `.gitignore`.
6. All code is written fresh in this repo, well over 300 lines of real logic (not just a template). Commit in small, meaningful steps with clear messages so the history shows the build.
7. **The core flow must work end to end with zero keys.** Voice comes from the browser (Web Speech API, no key needed). Extraction uses the rule-based extractor in this spec. The LLM is an optional upgrade, never a requirement.

---

## 2. Tech stack

- **Next.js 14+ (App Router), TypeScript, Tailwind CSS.** Use `output: "standalone"` in `next.config` for a small Docker image.
- **Speech-to-text and text-to-speech:** browser Web Speech API (`webkitSpeechRecognition` / `SpeechRecognition`, `speechSynthesis`). Wrap all speech code in one module (`lib/speech.ts`) behind a small interface, so a server-side provider (Sarvam, Bhashini) can replace it later.
- **Extraction:** `lib/extract/rules.ts` (rule-based, runs in the browser, works offline) plus optional `app/api/extract/route.ts` (calls an OpenAI-compatible chat completions API if `LLM_API_KEY` is set).
- **Storage:** `localStorage` only. No database, no login.
- **Tests:** Vitest unit tests for the extractor and number parsing.
- No other paid services.

### Environment variables (`.env.example`)

```
# Optional. Without these the app uses offline rule-based extraction.
LLM_API_KEY=your-key-here
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

`LLM_BASE_URL` lets the same code work with OpenAI, Groq, OpenRouter or Gemini's OpenAI-compatible endpoint. Read these only at request time inside the API route.

---

## 3. Target users

- **Primary:** adults 45 to 80 who use UPI on Android, often not comfortable reading English, in shock and alone at home, minutes after a debit SMS.
- **Secondary:** a family member who receives the finished complaint on WhatsApp.

Design for them: text at least 20px, high contrast, one main action per screen, big tap targets (min 56px), calm tone, no jargon on screen (say "the 12-digit number in your bank SMS", not "UTR").

---

## 4. Core user journey

Home → tell the story by voice → answer follow-up questions → "Right now" safety steps → 1930 card and call → save acknowledgement number → documents.

A second, smaller flow: **Scam check** ("Kya ye scam hai?"), for someone who got a suspicious call or message but hasn't lost money yet.

---

## 5. Screens

Use a simple client-side state machine (`lib/flow.ts`) for the steps. Each screen speaks its main prompt aloud (TTS) and shows it in large text.

### 5.1 Home
- Big red mic button: **"Paise gaye? Boliye"** (localized per language).
- Smaller button: **"Kya ye scam hai?"**
- Language chip (top): defaults from `navigator.language` if supported, else Hindi. Tap to change. Also switch if the user says "Tamil mein boliye", "English please", and so on.
- Link: **"My cases"**.
- Link: **"Try a demo case"**. Plays a scripted Hindi story through the same pipeline (as if transcribed), for judges using a browser without speech recognition. This must work with no mic and no keys.
- Footer: "Not a government service. Always also call 1930."

### 5.2 Listen
- On entry, speak: "Ghabraiye mat. Jo hua, apne shabdon mein bataiye." (localized)
- Show live interim transcript, a pulsing mic and a **"Bas" (Done)** button.
- Auto-stop after about 4 seconds of silence. Continuous recognition with interim results.
- After stopping, run extraction (rules first, then LLM if available, merge) and go to Questions.

### 5.3 Questions
- Show an **8-item checklist** that ticks itself as fields are found. Order:
  1. Name and a safe callback number
  2. Bank or wallet
  3. Amount
  4. Date and exact time of debit
  5. UTR / transaction ID (12 digits for UPI)
  6. Where the money went (UPI ID, account number or merchant)
  7. How it happened (one line)
  8. Is UPI/card blocked yet, and are more debits happening?
- Ask for the **next missing item by voice**, one at a time, with the question in big text. Listen for the answer, extract, update.
- **Read back every number** in groups of 3 or 4 ("4 1 2 3 . 5 6 7 8 . 9 0 1 2, sahi hai?") and wait for yes or no. On "no", ask again.
- Validation: UPI UTR = 12 digits; NEFT = 16 alphanumeric; RTGS = 22 alphanumeric; mobile = 10 digits starting 6 to 9. If invalid, ask once more, then allow **skip** ("pata nahi", "skip", "nahi pata").
- Each item has a small "edit" button to type or re-speak.
- If at any point the user says they shared an OTP/PIN, or that money is still being debited, jump straight to **Right now**, then come back.
- If the story says they are still on the call with the scammer, the first instruction is "Phone kaat dijiye" (hang up).
- If several debits are mentioned, store a `transactions[]` list, each with its own amount, time and UTR.

### 5.4 Right now
Three spoken steps, each with a button and a tick:
1. **Block UPI or card now.** Button opens the dialer with the bank's number only if it is in `config/banks.ts` and marked verified. Otherwise show "Call the number on the back of your card or passbook" and a link to the bank's official website. Never use a number taken from the user's messages. Leave the numbers as `null` with a TODO comment rather than guessing. 1930 itself is correct and can be hardcoded.
2. **Share no OTP or PIN with anyone, and install no app anyone asks for.**
3. **Hang up on anyone offering a refund.** It's a second scam.

A **timer** shows minutes since the debit: green under 60, amber 60 to 120, red after.

### 5.5 1930 card
- All details in large text, in the order of section 5.3, in the user's language with English underneath.
- Buttons:
  - **"Call 1930"** (`tel:1930`)
  - **"Mere liye boliye"** reads the card aloud slowly in the user's language, so a frozen user can put the phone on speaker.
  - **"Share"** opens WhatsApp with the English summary via `https://wa.me/?text=...`.
  - **"Copy"**

### 5.6 After the call
- "Acknowledgement number boliye". Capture it with digit read-back. Mark the case "Reported".
- The app never says a complaint is filed until the user gives an acknowledgement number.

### 5.7 Documents
Generated from templates (deterministic, no LLM needed; the LLM may polish wording if a key is set). Each has a Copy button and Share:
1. **cybercrime.gov.in complaint text**, field by field (incident date/time, category "Online Financial Fraud", amount, bank, transaction ID, suspect details, description).
2. **A dated chronological statement** in first person, in English.
3. **A bank dispute email** to the bank's customer care or fraud team, with all transaction details and the 1930 acknowledgement number.
4. **An evidence checklist:** screenshot of debit SMS, UPI history, call log or chat with the scammer, any links received.

Also a "Download as .txt" button for all four.

### 5.8 Scam check
- The user describes a call or message by voice.
- A rule-based classifier returns **"Lagta hai scam hai"**, **"Shayad theek hai, phir bhi dhyan rakhein"** or **"Pakka nahi"**, with one plain reason and a **"Call family"** button. Add an LLM second opinion if a key is set.
- Hard rules (always scam):
  - anyone claiming police, CBI, ED, customs, narcotics or court who asks for money or keeps you on a video call ("digital arrest")
  - asks for OTP, PIN, CVV or remote-access apps (AnyDesk, TeamViewer, screen share)
  - KYC expiry threats with a link
  - "you received money by mistake, send it back" requests
  - prize or lottery needing a fee
  - task or job paying for likes and reviews
  - guaranteed-return trading groups

### 5.9 My cases
- List of saved cases with time, amount and status (Draft, Ready, Reported).
- Open a case to resume. Delete button with confirmation.

---

## 6. Voice interactions

- Tap-to-talk and auto-listen both work. Tapping the mic while the app is speaking cancels TTS and starts listening (barge-in).
- Set `recognition.lang` from the selected language (`hi-IN`, `en-IN`, `ta-IN`, `te-IN`, `bn-IN`, `mr-IN`, `kn-IN`, `ml-IN`, `gu-IN`, `pa-IN`).
- For TTS, pick a `speechSynthesis` voice matching the language if one exists. Otherwise fall back to `hi-IN`, then `en-IN`, and always show the text on screen.
- **Yes/no words** (all languages, case-insensitive):
  - yes: haan, ha, haa, ji, yes, yeah, sahi, correct, theek, sari, aamam, avunu, ho, hoy, haudu, hya
  - no: nahi, nahin, na, no, galat, wrong, illai, kaadu, nako, illa, naa
- Short, calm sentences. Never blame the user.

### Number understanding (`lib/extract/numbers.ts`)
Speech engines return digits sometimes and words other times. Handle both:
- Digits with commas or spaces: "49,999", "49 999", "₹49999", "Rs. 49,999/-".
- **Hindi number words** 0 to 99 (ek, do, teen ... unchaas ... ninyaanve, nabbe), plus multipliers sau (100), hazaar/hazar (1,000), lakh/laakh (100,000), crore/karod (10,000,000). Example: "unchaas hazaar nau sau ninyaanve" = 49999. "dedh lakh" = 150000, "dhai hazaar" = 2500, "sawa" = +25%, "saade" = +0.5.
- **English number words** including "forty nine thousand nine hundred ninety nine" and Indian "lakh/crore".
- **Digit-by-digit sequences** for UTRs and phone numbers: "four one two three ..." / "chaar ek do teen ..." / "double five" / "triple zero". Join them into a digit string.

Write Vitest tests for at least 25 number cases.

---

## 7. Rule-based extractor (`lib/extract/rules.ts`)

Input: transcript string plus the current case. Output: partial case with only the fields found, plus a confidence per field. Never overwrite a field the user has already confirmed.

Extract:
- **amount:** currency markers (₹, rs, rupees, rupaye, rupay, rupiya) or a number near "kat gaye/kat gaya/gaye/debit/deducted/chale gaye/lost/poiduchu/poyindi". Use the number parser above.
- **bankOrWallet:** alias list
  - SBI / State Bank
  - HDFC
  - ICICI
  - Axis
  - PNB / Punjab National
  - Bank of Baroda / BOB
  - Canara
  - Union Bank
  - Kotak
  - IndusInd
  - Yes Bank
  - IDFC
  - Bank of India
  - Indian Bank
  - Central Bank
  - Paytm
  - PhonePe
  - Google Pay / GPay
  - Amazon Pay
  - BHIM
- **debitTime:** relative ("abhi", "just now", "das minute pehle", "aadha ghanta pehle", "1 ghante pehle", "kal raat", "aaj subah") and absolute ("3 baje", "3:15", "15:15", "subah 10 baje"). Convert to an ISO timestamp from now.
- **utr:** `\b\d{12}\b` (UPI). NEFT `\b[A-Z]{4}[A-Z0-9]{12}\b`. Also digit-word sequences of length 12.
- **moneyWentTo:** UPI ID `[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}`, account number `\b\d{9,18}\b` near "account/khata", or a merchant name after "ko bheja/to".
- **scammerNumber / callbackNumber:** `(\+91[\s-]?)?[6-9]\d{9}`. Tell them apart by nearby words ("call aaya", "us number se" = scammer; "mera number" = callback).
- **fraudType:** keyword map
  - KYC_UPDATE
  - DIGITAL_ARREST (CBI, police, customs, parcel, drugs, arrest, video call)
  - OTP_SHARED
  - PHISHING_LINK (link, click, APK)
  - REMOTE_ACCESS (AnyDesk, screen share)
  - JOB_TASK (task, like, review, part time)
  - INVESTMENT (trading, stock, crypto, IPO, group)
  - WRONG_TRANSFER ("galti se bheja")
  - LOTTERY
  - ELECTRICITY_BILL (bijli, light kat jayegi)
  - SEXTORTION (video call blackmail)
  - OTHER
- **howItHappened:** a short one-line summary built from fraudType plus key nouns, for example "Caller posing as SBI asked to update KYC via link; user entered UPI PIN."
- **blockedYet / moreDebits:** yes/no detection near "block/band" and "aur kat raha/still debiting".
- **stillOnCall:** "abhi bhi call pe", "line pe hai", "still on call".
- **language switch intent:** "<language> mein boliye", "speak in <language>".

Write Vitest tests with **at least 15 full transcripts** across Hindi, Hinglish, English and romanized Tamil. Include these:
- "Mera 49,999 kat gaya, SBI KYC ke naam pe link bheja tha, das minute pehle" → bank SBI, amount 49999, fraudType KYC_UPDATE, debitTime about now minus 10 min.
- "Oru link click pannen, 20,000 poiduchu" → amount 20000, fraudType PHISHING_LINK.
- "Customs officer bola parcel mein drugs hai, video call pe rakha, 2 lakh RTGS karwaye" → amount 200000, DIGITAL_ARREST.
- "UTR nahi pata" → utr marked skipped, not invented.

---

## 8. Optional LLM extraction (`app/api/extract/route.ts`)

- If `LLM_API_KEY` is missing, return `{ available: false }` with status 200. The client then relies on rules and shows a small "offline extraction" badge.
- If present, call `${LLM_BASE_URL}/chat/completions` with `response_format: { type: "json_object" }`, a 10-second timeout and the system prompt below. Validate the response with Zod. On any error or timeout, fall back silently to the rule result.
- **Merge policy:**
  - user-confirmed field wins
  - otherwise rule result for numbers (amount, UTR, phone, UPI ID), because regexes are exact
  - otherwise LLM for fraudType, howItHappened, bank and time phrases
  - never accept an LLM number that does not appear in the transcript (check digits)

System prompt:

> You extract facts from a fraud victim's spoken account (Indian languages, code-mixed, romanized or native script). Return JSON with keys: amount (number), bankOrWallet, debitTimeText, utr, moneyWentTo, scammerNumber, callbackNumber, name, fraudType (one of the listed enums), howItHappened (one English sentence), blockedYet (true/false/null), moreDebits (true/false/null), stillOnCall (true/false/null). Only include facts the speaker actually stated. Use null for anything not stated. Never guess numbers. Never ask for or output OTP, PIN, CVV or passwords.

---

## 9. Case data model (`lib/types.ts`)

```ts
type FieldStatus = "missing" | "found" | "confirmed" | "skipped";

interface Txn { amount?: number; time?: string; utr?: string; moneyWentTo?: string }

interface Case {
  id: string;
  createdAt: string;
  language: LangCode;
  status: "draft" | "ready" | "reported";
  name?: string;
  callbackNumber?: string;
  bankOrWallet?: string;
  amount?: number;
  debitTime?: string;        // ISO
  utr?: string;
  moneyWentTo?: string;
  scammerNumber?: string;
  fraudType?: FraudType;
  howItHappened?: string;
  blockedYet?: boolean;
  moreDebits?: boolean;
  stillOnCall?: boolean;
  transactions: Txn[];
  ackNumber?: string;
  fieldStatus: Record<string, FieldStatus>;
  transcript: { role: "user" | "app"; text: string; at: string }[];
}
```

Mask account numbers on screen and in documents except the last 4 digits. Never store PIN, OTP, password, CVV or full card numbers. If the transcript contains a 6-digit number right after "OTP", redact it before saving.

---

## 10. Languages

- **Full UI strings** (`lib/i18n.ts`): Hindi, English, Tamil, Bengali, Marathi. Keep strings short and plain. Add a comment that translations should be checked by a native speaker.
- **Recognition supported** for Telugu, Kannada, Malayalam, Gujarati and Punjabi too. If their UI strings are missing, fall back to English text with that recognition language.
- Hinglish and code-mixing are expected everywhere. The extractor must not assume one script. Handle both "हज़ार" and "hazaar" for the main number words, and normalize Devanagari digits (०-९) to ASCII.
- **Generated documents are always in English.**

---

## 11. Noise, connectivity and error states

- **Noise / low confidence:** if the final result's confidence is under 0.5 or the transcript is under 3 words, say "Thoda paas aakar dobara boliye" and show a **"Type karein"** text box. Always show the transcript so a family member can correct it.
- **Offline:**
  - show a banner (`navigator.onLine` plus online/offline events)
  - rule extraction, the Right now steps, the 1930 card and the `tel:1930` button all still work
  - Chrome's speech recognition needs network, so offline the app switches to the typing box and says so
  - add a web manifest and a minimal service worker that caches the app shell
- **Mic permission denied:** show how to allow it in Chrome, and the typing fallback.
- **Speech recognition not supported** (Firefox, some Safari): show "Voice works best in Chrome", the typing box, and "Try a demo case".
- **LLM timeout or error:** silent fallback to rules. Never block the flow.
- **Several debits:** handled via `transactions[]`.
- **User still on the scam call:** the first instruction is "Phone kaat dijiye".

---

## 12. UI and design

- Mobile-first, works on desktop (judges will likely open it on a laptop in Chrome).
- Palette: deep navy text, white background, one red action color for the mic, green for done ticks, amber/red for the timer. No gradients or clutter.
- A large circular mic button with a pulse animation while listening.
- Accessibility: ARIA labels on all buttons, `aria-live="polite"` on the transcript and question text, focus states, works with keyboard.
- App name and tagline in the header: **Pehla Ghanta** · "Bolo, kya hua. Baaki hum likh denge."

---

## 13. Repo structure

```
/app
  page.tsx                 # Home
  case/[id]/page.tsx       # Flow screens driven by state machine
  cases/page.tsx           # My cases
  scam-check/page.tsx
  api/extract/route.ts
  api/health/route.ts      # returns { ok: true, llm: boolean }
/components                # MicButton, Checklist, ReadBack, Timer, Card1930, DocumentView, LanguageChip, OfflineBanner, TypeFallback
/lib
  speech.ts
  flow.ts
  i18n.ts
  types.ts
  storage.ts
  documents.ts
  scamRules.ts
  extract/rules.ts
  extract/numbers.ts
  extract/merge.ts
/config/banks.ts
/tests                     # vitest
/public/manifest.json, /public/sw.js, icons
Dockerfile
docker-compose.yml
.env.example
.dockerignore
.gitignore
README.md
```

---

## 14. Docker

**Dockerfile:** multi-stage, `node:20-alpine`.
- deps stage: `npm ci`
- build stage: `npm run build`, with no secrets required
- runner stage: copy `.next/standalone`, `.next/static` and `public`
- `ENV PORT=3000 HOSTNAME=0.0.0.0`, `EXPOSE 3000`, `CMD ["node","server.js"]`

**docker-compose.yml:**

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      LLM_API_KEY: ${LLM_API_KEY:-}
      LLM_BASE_URL: ${LLM_BASE_URL:-https://api.openai.com/v1}
      LLM_MODEL: ${LLM_MODEL:-gpt-4o-mini}
    restart: unless-stopped
```

**`.dockerignore`:** `node_modules`, `.next`, `.git`, `.env`.

---

## 15. README.md must include

1. One-paragraph problem and solution.
2. **Quick start:** `git clone ...`, `cd pehla-ghanta`, `docker compose up --build`, open `http://localhost:3000` **in Chrome**. Note that the mic works on `localhost` and HTTPS only, not on a plain `http://<ip>` address.
3. "Works without any API key" statement, and what the optional key adds.
4. Env vars table (from `.env.example`).
5. Feature list matching the screens.
6. A 60-second "how to test" script: click **Try a demo case**, or press the mic and say the sample Hindi sentence, then answer the follow-up questions.
7. Architecture diagram in text: browser speech → rules extractor (+ optional LLM) → state machine → card and documents.
8. Dependencies and fallbacks: Web Speech API (Google, via Chrome), optional LLM, planned Sarvam/Bhashini.
9. Safety and privacy notes. Not affiliated with the Government of India.

---

## 16. Build order (commit after each)

1. Scaffold Next.js + Tailwind + Docker. Confirm `docker compose up --build` shows a placeholder home with no `.env`.
2. Types, storage, i18n skeleton, Home screen, language chip.
3. `speech.ts` with recognition, TTS, barge-in and feature detection, plus the typing fallback.
4. `numbers.ts` and tests.
5. `rules.ts` and tests.
6. State machine with Listen and Questions, checklist and number read-back.
7. Right now screen and timer.
8. 1930 card, Mere liye boliye, share/copy.
9. Ack capture and documents.
10. Scam check.
11. My cases.
12. Optional LLM route and merge, with a health endpoint.
13. Demo case, offline banner, manifest, service worker, error states.
14. README, `.env.example`, polish, accessibility pass.
15. Final verification (section 17).

---

## 17. Final verification (do all of these before saying done)

- [x] `git clone <repo> /tmp/check && cd /tmp/check && docker compose up --build` works, and `http://localhost:3000` shows the home screen. **No `.env` file present.**
- [x] `npm test` passes (at least 40 tests).
- [x] With no key: "Try a demo case" runs all the way to a complete 1930 card and documents.
- [x] In Chrome with the mic: the sample sentence fills bank, amount, fraud type and time. Follow-up questions are asked one by one, and numbers are read back.
- [x] Saying "pata nahi" skips a field without inventing a value.
- [x] Typing fallback works in Firefox.
- [x] Offline banner appears when the network is off. The 1930 card and button still work.
- [x] No PIN, OTP or CVV is ever stored. Account numbers are masked.
- [x] No real keys anywhere in git history. `.env.example` is present.
- [x] `/api/health` returns `{ ok: true, llm: false }` with no key.
- [x] `npm run lint` and `npm run build` pass with zero errors.

---

## 18. Out of scope

- No login, no backend database, no real submission to cybercrime.gov.in or banks (there is no public API). The app prepares everything; the user calls or submits.
- No native mobile app.
- No paid speech APIs required.
