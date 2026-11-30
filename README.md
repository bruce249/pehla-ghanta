# Pehla Ghanta

**Live:** https://pehla-ghanta.vercel.app (open in Chrome, then tap **▶ 1 मिनट का उदाहरण देखें**)

Someone in India has just lost money to a phone or UPI scam. The first hour matters, and the 1930 cybercrime helpline needs a few exact facts. Pehla Ghanta is a voice-first web app for that hour. The person speaks in their own language. The app pulls out the details, asks only for what is missing, reads numbers back, and produces a large 1930 card plus English documents a family member can send on.

## Quick start

```bash
git clone https://github.com/bruce249/pehla-ghanta.git
cd pehla-ghanta
docker compose up --build
```

Open http://localhost:3000 in Chrome.

The microphone works on `localhost` and on HTTPS. It does not work on a plain `http://<ip>` address. If the browser has no speech recognition, type instead, or press **▶ Watch a 1-minute example** (**▶ 1 मिनट का उदाहरण देखें**).

## Works without any API key

`docker compose up --build` does not need a `.env` file or an API key. Voice uses the browser. Extraction uses the built-in rules. If `LLM_API_KEY` is unset, the screen shows "AI key not set, using offline extraction" and the flow continues.

An optional key adds a second pass over the story (fraud type, bank, and time wording) and a second opinion on the scam check. Numbers still come from the rules unless the model's digits actually appear in what was said. Copy `.env.example` to `.env` only if you want that. Do not commit `.env`.

| Variable | Purpose | Default |
| --- | --- | --- |
| `LLM_API_KEY` | Optional key for an OpenAI-compatible chat API | empty |
| `LLM_BASE_URL` | API root, so the same code can call OpenAI, Groq, OpenRouter, or a compatible Gemini endpoint | `https://api.openai.com/v1` |
| `LLM_MODEL` | Model name sent with the request | `gpt-4o-mini` |

## Features

- Home in Hindi, English, Tamil, Bengali, or Marathi, with speech recognition also set for Telugu, Kannada, Malayalam, Gujarati, and Punjabi.
- Tell the story by voice, or type it. A short or unclear story asks you to come closer and try again.
- Facts appear on screen **while you are still speaking**: amount, bank, time, what happened. A red line appears the moment you say you shared a PIN or are still on the call.
- Chrome writes Hindi speech in Devanagari ("एसबीआई से 49,999 कट गए"). The app reads it as spoken, in Devanagari, Hinglish, or English, plus key words in Tamil and Bengali script. Numbers said in groups ("98765 43210", "4123 5678 9012") are joined, not mistaken for amounts.
- An 8-item checklist that fills itself in. The app asks for the next missing item only.
- Numbers are read back in groups. "Haan" keeps them. "Nahi" asks again. "Pata nahi" skips a field and does not invent a value.
- If the person is still on the call, the first line is to hang up. If they shared an OTP or PIN, or money is still leaving, the safety steps come first.
- Right now: block UPI or the card, share no OTP or PIN, hang up on anyone offering a refund. A timer shows minutes since the debit.
- A 1930 card with Call 1930, read-aloud, WhatsApp share, and copy.
- After the call, the acknowledgement number is read back. The case is marked reported only then.
- English documents: cybercrime.gov.in text, a first-person statement, a bank dispute email, and an evidence list. Download all four as `.txt`.
- Scam check for a suspicious call before any money is lost, with a button to call family.
- My cases, saved only in this browser.

## How to test in about a minute

1. Open http://localhost:3000 in Chrome.
2. Click **▶ 1 मिनट का उदाहरण देखें**. The example plays itself in about 70 seconds, with no microphone and no key. A Hindi story fills in word by word, the facts light up as they are heard, the safety steps come first because a PIN was shared, the app asks only for what is missing, reads numbers back, and ends at the 1930 card and the four documents. **⏸ रोकें** pauses it.
3. Or press the red button and say, in Hindi: `मेरा 49,999 कट गया, एसबीआई केवाईसी के नाम पे लिंक भेजा था, दस मिनट पहले`.
4. Answer the follow-up questions. When a number is read back, say haan or nahi. Say "pata nahi" to skip one.

## Architecture

```
browser speech (or typing, or the demo script)
        |
        v
rule extractor  +  optional LLM (/api/extract), then merge
        |
        v
case state machine (listen, questions, right now, card, acknowledgement, documents)
        |
        v
1930 card, WhatsApp text, and English documents
        |
        v
localStorage on this phone only
```

## Dependencies and fallbacks

- Speech to text and read-aloud: the browser Web Speech API, which in Chrome talks to Google. No key in this app. Firefox and some Safari builds have no recognition, so the typing box and the demo case are always there.
- Extraction: local rules, including Hindi and English number words. Optional LLM if a key is set. A timeout or error falls back to the rules.
- Later, a server speech provider such as Sarvam or Bhashini can replace `lib/speech.ts` without changing the screens.

## Safety and privacy

This is not a government service and it is not affiliated with the Government of India. Always also call 1930. The app does not file a complaint. It prepares what to say, and it does not call a complaint filed until you enter the acknowledgement number from 1930.

Cases stay in `localStorage`. There is no account and no database. Account numbers are masked except the last four digits. A number said right after OTP, and PIN, CVV, or password values, are redacted before they are saved. Bank helpline buttons stay empty until a number is confirmed. The app will not dial a number taken from a scam message.

Translations should be checked by a native speaker.
