const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("C:/Users/kanik/.claude/skills/synced/b1a694bb-1512-4c64-8a40-d50f9bc3e035_88b65b20-241c-49de-bf40-4beb72c80177/pptx/scripts/apply_theme.js");

const THEME = {
  name: "Pehla Ghanta",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0B1F3A",
    lt1: "FFFFFF",
    dk2: "243656",
    lt2: "E8EEF6",
    accent1: "C81E1E",
    accent2: "8E1515",
    accent3: "143056",
    accent4: "F8E8E8",
    accent5: "3E4E68",
    accent6: "F4F7FB",
    hlink: "C81E1E",
    folHlink: "8E1515",
  },
};

const NAVY = THEME.colors.dk1;
const WHITE = THEME.colors.lt1;
const INK2 = THEME.colors.dk2;
const WASH = THEME.colors.lt2;
const RED = THEME.colors.accent1;
const BLUSH = THEME.colors.accent4;
const GREEN = "1A7A3A";
const MINT = "E6F4EA";
const HINDI = "Nirmala UI";

// Phone screenshots are 800 x 1640 (400 x 820 at 2x).
const PHONE_RATIO = 800 / 1640;
const shot = (name) => path.join(__dirname, "assets", `${name}.png`);

function textBox(extra) {
  return Object.assign({ margin: 0, isTextBox: true, valign: "top", align: "left" }, extra);
}

function phone(pres, slide, name, x, y, h) {
  const w = h * PHONE_RATIO;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: x - 0.06, y: y - 0.06, w: w + 0.12, h: h + 0.12,
    fill: { color: NAVY }, rectRadius: 0.12, objectName: `${name}-frame`,
  });
  slide.addImage({ path: shot(name), x, y, w, h, objectName: `${name}-shot` });
  return w;
}

function masters(pres) {
  const footer = (color, y) => [
    { rect: { x: 0.5, y: y + 0.08, w: 0.16, h: 0.16, fill: { color: RED } } },
    {
      text: {
        text: "Pehla Ghanta",
        options: { x: 0.78, y, w: 4.2, h: 0.3, fontSize: 13, fontFace: "Calibri", color, margin: 0 },
      },
    },
  ];
  const number = (color, y) => ({ x: 12.1, y, w: 0.7, h: 0.3, fontSize: 13, fontFace: "Calibri", color, align: "right" });

  pres.defineSlideMaster({
    title: "Dark",
    background: { color: NAVY },
    objects: footer(WHITE, 6.7),
    slideNumber: number(WHITE, 6.7),
  });
  pres.defineSlideMaster({
    title: "Light",
    background: { color: WHITE },
    objects: [
      {
        placeholder: {
          options: {
            name: "title", type: "title", x: 0.5, y: 0.4, w: 12.3, h: 0.68,
            fontSize: 32, bold: true, color: NAVY, margin: 0, align: "left", valign: "middle",
          },
          text: "",
        },
      },
      ...footer(INK2, 6.72),
    ],
    slideNumber: number(INK2, 6.72),
  });
}

async function main() {
  const pres = new pptxgen();
  pres.defineLayout({ name: "PITCH", width: 13.3, height: 7.5 });
  pres.layout = "PITCH";
  pres.title = "Pehla Ghanta";
  pres.author = "Pehla Ghanta";
  pres.subject = "Build for Bharat Round 2: a voice-first first responder for UPI and phone scams";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  masters(pres);

  // --- 1. Cover ---
  {
    const slide = pres.addSlide({ masterName: "Dark" });
    slide.addText("Build for Bharat  ·  Round 2  ·  Public infrastructure", textBox({
      x: 0.5, y: 0.6, w: 8.4, h: 0.36, fontSize: 16, color: C.background2, objectName: "kicker",
    }));
    slide.addText("Pehla Ghanta", textBox({
      x: 0.5, y: 1.25, w: 8.4, h: 1.0, fontSize: 64, bold: true, color: C.background1, objectName: "wordmark",
    }));
    slide.addText("Bolo, kya hua. Baaki hum likh denge.", textBox({
      x: 0.5, y: 2.4, w: 8.4, h: 0.5, fontSize: 26, italic: true, color: C.background1, objectName: "tagline",
    }));
    slide.addText("Just say what happened. We will write the rest.", textBox({
      x: 0.5, y: 2.92, w: 8.4, h: 0.4, fontSize: 18, color: C.background2, objectName: "tagline-en",
    }));
    slide.addText(
      "A voice-first first responder for the minutes after a UPI or phone scam. The victim speaks in their own language. The app hears the facts 1930 needs as they are spoken, puts safety first, asks only what is missing, and hands over a ready 1930 card and complaint.",
      textBox({ x: 0.5, y: 3.75, w: 8.2, h: 1.9, fontSize: 19, color: C.background1, objectName: "cover-body" }),
    );
    phone(pres, slide, "live", 9.75, 0.55, 5.85);
    slide.addNotes("Pehla Ghanta means 'the first hour'. It is for the person who has just lost money to a scam and has to call 1930 right now. The screen on the right is real: the app is listening to a Hindi story and lighting up facts as it hears them.");
  }

  // --- 2. Hook ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("Ten minutes ago, ₹49,999 left Ramesh's account", { placeholder: "title" });

    const beats = [
      ["10:31", "A call: \"Your KYC will be closed today.\""],
      ["10:33", "A link by SMS. He enters his UPI PIN."],
      ["10:34", "Debit SMS: ₹49,999 gone."],
      ["10:44", "He has to call 1930 and give eight exact facts. He has a story in Hindi and shaking hands."],
    ];
    beats.forEach(([time, line], index) => {
      const y = 1.35 + index * 1.08;
      slide.addText(time, textBox({
        x: 0.5, y, w: 1.2, h: 0.5, fontSize: 22, bold: true,
        color: index === 3 ? C.accent1 : C.text2, objectName: `beat-time-${index + 1}`,
      }));
      slide.addText(line, textBox({
        x: 1.8, y: y + 0.02, w: 5.1, h: 0.95, fontSize: 18,
        bold: index === 3, color: C.text1, objectName: `beat-line-${index + 1}`,
      }));
    });

    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 7.3, y: 1.3, w: 5.5, h: 4.55, fill: { color: BLUSH }, rectRadius: 0.1, objectName: "says-card",
    });
    slide.addText("What he actually says", textBox({
      x: 7.6, y: 1.5, w: 4.9, h: 0.4, fontSize: 18, bold: true, color: C.accent1, objectName: "says-label",
    }));
    slide.addText(
      "\"मेरे एसबीआई खाते से 49,999 रुपये कट गए, दस मिनट पहले। फोन आया था कि केवाईसी बंद हो जाएगी, लिंक भेजा, मैंने उसमें पिन डाल दिया।\"",
      textBox({ x: 7.6, y: 2.0, w: 4.9, h: 2.25, fontSize: 20, fontFace: HINDI, color: NAVY, objectName: "says-hindi" }),
    );
    slide.addText(
      "\"₹49,999 went from my SBI account, ten minutes ago. A call said my KYC would be closed, they sent a link, I put my PIN in it.\"",
      textBox({ x: 7.6, y: 4.35, w: 4.9, h: 1.3, fontSize: 15, italic: true, color: C.text2, objectName: "says-en" }),
    );
    slide.addText("Illustrative case. It is the same story the app's built-in demo plays.", textBox({
      x: 0.5, y: 6.15, w: 12.3, h: 0.36, fontSize: 13, color: C.text2, objectName: "hook-note",
    }));
    slide.addNotes("This is the moment we design for. Nothing he says is in the order a form wants. He never says his name, his number, the transaction ID or where the money went. And he just told a stranger his PIN, so money may still be leaving.");
  }

  // --- 3. Why minutes matter ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("Speed decides whether the money comes back", { placeholder: "title" });

    const stats = [
      ["₹7,130 cr", "saved through reports to 1930 and the citizen fraud reporting system (CFCFRMS)"],
      ["23.02 lakh", "complaints behind that number, as reported to Parliament in December 2025"],
      ["15 min", "Mumbai cyber police: the \"golden hour\" is really the golden 15 minutes"],
    ];
    stats.forEach(([num, label], index) => {
      const x = 0.5 + index * 4.2;
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y: 1.3, w: 4.0, h: 2.45, fill: { color: index === 2 ? BLUSH : WASH }, rectRadius: 0.1,
        objectName: `stat-card-${index + 1}`,
      });
      slide.addText(num, textBox({
        x: x + 0.25, y: 1.45, w: 3.5, h: 0.8, fontSize: 44, bold: true, color: C.accent1,
        objectName: `stat-num-${index + 1}`,
      }));
      slide.addText(label, textBox({
        x: x + 0.25, y: 2.35, w: 3.5, h: 1.25, fontSize: 15, color: C.text1, objectName: `stat-label-${index + 1}`,
      }));
    });

    slide.addText(
      [
        { text: "Money can be held only while it is still moving between accounts. ", options: { bold: true, breakLine: false } },
        { text: "Every minute spent hunting for a UTR or repeating a story is money that moves on. Pehla Ghanta shortens the call and gets the victim to block first.", options: { breakLine: true, paraSpaceAfter: 10 } },
        { text: "And the need is growing: 86,420 cyber crime cases were registered in 2023, 68.9% with fraud as the motive, up 31.2% in one year.", options: { breakLine: false } },
      ],
      textBox({ x: 0.5, y: 4.05, w: 12.3, h: 1.65, fontSize: 17, color: C.text1, objectName: "speed-body" }),
    );
    slide.addText(
      "Sources: Govt reply in Rajya Sabha, Dec 2025 (DeshGujarat, News on AIR); the420.in on the Mumbai 1930 helpline, 2025; NCRB Crime in India 2023.",
      textBox({ x: 0.5, y: 6.05, w: 12.3, h: 0.45, fontSize: 12, color: C.text2, objectName: "speed-source" }),
    );
    slide.addNotes("1930 already works. Over seven thousand crore rupees saved. But it works best in the first fifteen minutes, and that is exactly when the victim is least able to give clean facts. That is the gap we close.");
  }

  // --- 4. The gap ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("A frightened story vs. an eight-field form", { placeholder: "title" });

    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 0.5, y: 1.3, w: 5.0, h: 4.6, fill: { color: BLUSH }, rectRadius: 0.1, objectName: "has-card",
    });
    slide.addText("What the victim has", textBox({
      x: 0.8, y: 1.5, w: 4.4, h: 0.45, fontSize: 20, bold: true, color: C.accent1, objectName: "has-title",
    }));
    slide.addText(
      [
        "A story, out of order, in Hindi or Tamil",
        "Numbers said in pieces: \"98765… 43210\"",
        "A scammer who may still be on the line",
        "A \"UTR\" they have never heard of",
        "An English form, and panic",
      ].map((t, i, all) => ({ text: t, options: { bullet: true, breakLine: i < all.length - 1, paraSpaceAfter: 10 } })),
      textBox({ x: 0.8, y: 2.1, w: 4.4, h: 3.6, fontSize: 17, color: C.text1, objectName: "has-body" }),
    );

    slide.addShape(pres.shapes.RIGHT_ARROW, {
      x: 5.75, y: 3.05, w: 1.8, h: 1.1, fill: { color: RED }, objectName: "gap-arrow",
    });
    slide.addText("Pehla Ghanta", textBox({
      x: 5.6, y: 4.3, w: 2.1, h: 0.4, fontSize: 15, bold: true, color: C.accent1, align: "center", objectName: "gap-label",
    }));

    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: 7.8, y: 1.3, w: 5.0, h: 4.6, fill: { color: WASH }, rectRadius: 0.1, objectName: "needs-card",
    });
    slide.addText("What 1930 needs", textBox({
      x: 8.1, y: 1.5, w: 4.4, h: 0.45, fontSize: 20, bold: true, color: NAVY, objectName: "needs-title",
    }));
    slide.addText(
      ["Name", "Callback number", "Bank or wallet", "Amount", "Time of the debit", "Transaction ID (UTR)", "Where the money went", "How it happened"]
        .map((t, i, all) => ({ text: t, options: { bullet: { type: "number" }, breakLine: i < all.length - 1, paraSpaceAfter: 4 } })),
      textBox({ x: 8.1, y: 2.1, w: 4.4, h: 3.6, fontSize: 17, color: C.text1, objectName: "needs-body" }),
    );
    slide.addNotes("The helpline is not the problem. The handoff is. We turn the left box into the right box by voice, in the victim's language, in about a minute.");
  }

  // --- 4b. Users ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("Who it is for", { placeholder: "title" });

    const people = [
      ["The person who lost the money", "Adults aged 45 to 80 who use UPI on Android. Often not comfortable reading English. In shock, often alone at home, minutes after a debit SMS. They can talk; they cannot fill a form right now."],
      ["The family member", "A son, daughter or neighbour who gets the finished English complaint on WhatsApp, and can file it on cybercrime.gov.in or send it to the bank."],
      ["Someone who is not sure yet", "A person on a suspicious call who has not lost money. \"Kya ye scam hai?\" checks the call and offers a button to ring family."],
    ];
    people.forEach(([title, body], index) => {
      const y = 1.3 + index * 1.42;
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: 0.5, y, w: 7.4, h: 1.3, fill: { color: index === 0 ? BLUSH : WASH }, rectRadius: 0.1,
        objectName: `user-card-${index + 1}`,
      });
      slide.addText(title, textBox({
        x: 0.75, y: y + 0.12, w: 6.9, h: 0.36, fontSize: 17, bold: true, color: C.accent1, objectName: `user-title-${index + 1}`,
      }));
      slide.addText(body, textBox({
        x: 0.75, y: y + 0.5, w: 6.9, h: 0.75, fontSize: 13, color: C.text1, objectName: `user-body-${index + 1}`,
      }));
    });

    slide.addText("Designed for them", textBox({
      x: 8.3, y: 1.3, w: 4.5, h: 0.4, fontSize: 18, bold: true, color: NAVY, objectName: "design-title",
    }));
    slide.addText(
      [
        "Hindi first; speech in 10 Indian languages",
        "Text at least 20 px, high contrast",
        "One main action per screen, big buttons",
        "No jargon: \"the 12-digit number in your bank SMS\", not \"UTR\"",
        "Calm words: \"घबराइए मत\" (don't panic)",
      ].map((t, i, all) => ({ text: t, options: { bullet: true, breakLine: i < all.length - 1, paraSpaceAfter: 8 } })),
      textBox({ x: 8.3, y: 1.8, w: 4.5, h: 2.6, fontSize: 15, color: C.text1, objectName: "design-body" }),
    );
    slide.addText(
      [
        { text: "How many: ", options: { bold: true, breakLine: false } },
        { text: "23.02 lakh complaints have already come through the 1930 system. Behind each one was a person who needed these facts in the first minutes.", options: { breakLine: false } },
      ],
      textBox({ x: 8.3, y: 4.6, w: 4.5, h: 1.3, fontSize: 15, color: C.text1, objectName: "users-scale" }),
    );
    slide.addNotes("Our main user is not tech-savvy and is not calm. Every design choice follows from that: voice first, their language, one thing per screen, and a relative who can take over the English part.");
  }

  // --- 5. Demo in five screens ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("One minute, five screens", { placeholder: "title" });

    const screens = [
      ["live", "Speak. Facts light up while the words arrive. A shared PIN turns the line red."],
      ["rightnow", "Safety first: block UPI, share nothing, ignore \"refund\" calls."],
      ["readback", "Asks only what is missing. Reads numbers back in groups."],
      ["card", "A large 1930 card to read out, in Hindi with English beside it."],
      ["docs", "Four English documents: portal text, statement, bank email, evidence list."],
    ];
    const h = 4.35;
    const w = h * PHONE_RATIO;
    const gap = (12.3 - screens.length * w) / (screens.length - 1);
    screens.forEach(([name, caption], index) => {
      const x = 0.5 + index * (w + gap);
      phone(pres, slide, name, x, 1.3, h);
      slide.addText(
        [
          { text: `${index + 1}  `, options: { bold: true, color: RED, breakLine: false } },
          { text: caption, options: { breakLine: false } },
        ],
        textBox({ x: x - 0.06, y: 5.8, w: w + 0.3, h: 0.85, fontSize: 12, color: C.text1, objectName: `demo-cap-${index + 1}` }),
      );
    });
    slide.addNotes("These are real screenshots from the built-in demo, which plays by itself with no microphone and no API key. Judges can press one button on the home screen and watch this in about seventy seconds.");
  }

  // --- 6. Voice ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("Voice is the interface, not a feature", { placeholder: "title" });

    const rows = [
      ["Hears Indian speech as it really arrives. ", "Chrome writes Hindi speech in Devanagari. The app reads Devanagari, Hinglish and English, plus key Tamil and Bengali words. \"98765 43210\" is joined into one phone number, not mistaken for an amount."],
      ["Shows it understood, live. ", "Amount, bank, time and fraud type appear as chips while the person is still talking. \"मैंने पिन डाल दिया\" raises a red alert at once."],
      ["Talks back. ", "Every question is read aloud. Numbers are read back in groups. Haan keeps it, nahi asks again, pata nahi skips without inventing."],
      ["Knows a threat from an action. ", "\"KYC band ho jayegi\" is the scammer's threat, so the app still asks whether UPI is blocked."],
      ["Ten Indian languages. ", "Speech recognition in ten languages, on-screen text in five."],
    ];
    rows.forEach(([head, body], index) => {
      slide.addText(
        [
          { text: head, options: { bold: true, color: RED, breakLine: false } },
          { text: body, options: { color: NAVY, breakLine: false } },
        ],
        textBox({ x: 0.5, y: 1.3 + index * 1.04, w: 8.9, h: 0.98, fontSize: 17, color: C.text1, objectName: `voice-row-${index + 1}` }),
      );
    });
    phone(pres, slide, "readback", 9.95, 1.3, 5.2);
    slide.addNotes("Most voice apps transcribe and stop. Here the voice loop is closed: it listens, shows what it understood, speaks back, and lets the person correct it by voice. That is what makes it usable for a 62-year-old in shock.");
  }

  // --- 7. Safety ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("Safety comes before paperwork", { placeholder: "title" });
    phone(pres, slide, "rightnow", 0.56, 1.3, 5.2);

    const cards = [
      ["Hang up first", "If the scammer is still on the call, the first line on screen is: hang up."],
      ["Block before you report", "PIN or OTP shared, or money still leaving: block UPI or the card first. A timer counts minutes since the debit."],
      ["Secrets are never saved", "OTP, PIN and CVV are redacted before saving, even when said in Hindi. Account numbers keep only the last four digits."],
      ["Never dials a scammer", "1930 is the only number it dials. Numbers from scam messages are never offered."],
      ["Honest status", "A case is marked reported only after the 1930 acknowledgement number is read back."],
      ["Stays on the phone", "No login, no database. Cases live in this browser only."],
    ];
    cards.forEach(([title, body], index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 3.6 + col * 4.65;
      const y = 1.3 + row * 1.77;
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y, w: 4.5, h: 1.65, fill: { color: index < 2 ? BLUSH : WASH }, rectRadius: 0.1,
        objectName: `safe-card-${index + 1}`,
      });
      slide.addText(title, textBox({
        x: x + 0.2, y: y + 0.13, w: 4.1, h: 0.36, fontSize: 16, bold: true, color: C.accent1, objectName: `safe-title-${index + 1}`,
      }));
      slide.addText(body, textBox({
        x: x + 0.2, y: y + 0.52, w: 4.1, h: 1.05, fontSize: 15, color: C.text1, objectName: `safe-body-${index + 1}`,
      }));
    });
    slide.addNotes("A complaint can wait two minutes. A second debit cannot. So when the person says they shared a PIN, the app stops collecting facts and walks them through blocking first.");
  }

  // --- 8. Dependencies ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("What it depends on, and what happens if each part fails", { placeholder: "title" });

    const head = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY } } });
    const cell = (t, extra) => ({ text: t, options: Object.assign({ color: NAVY }, extra) });
    const rows = [
      [head("Part"), head("What it uses today"), head("If it fails, is missing, or gets costly")],
      [cell("Listening", { bold: true }), cell("The browser's Web Speech API. In Chrome this is Google's speech service. No key, no bill to us."), cell("The person types, or a relative types for them. The built-in example still plays.")],
      [cell("Speaking", { bold: true }), cell("The phone's own read-aloud voice (speechSynthesis)."), cell("Every prompt is also on screen in large text.")],
      [cell("Understanding", { bold: true }), cell("Local rules on the phone: Devanagari, Hinglish and English, Hindi number words. No key."), cell("Nothing to fail. 148 automated tests cover it.")],
      [cell("Optional AI", { bold: true }), cell("Any OpenAI-compatible API (OpenAI, Groq, OpenRouter, Gemini), only if LLM_API_KEY is set."), cell("10-second timeout, then the rules. A number from the AI is kept only if those digits were actually said.")],
      [cell("Hosting and data", { bold: true }), cell("One Docker container. No database, no login. Cases stay in the phone's browser."), cell("Nothing leaves the phone, so there is no server data to lose or leak.")],
      [cell("1930 and cybercrime.gov.in", { bold: true }), cell("No integration. The person makes the call and files; the app prepares what to say and write."), cell("If the portal changes, only the document templates change.")],
    ];
    slide.addTable(rows, {
      x: 0.5, y: 1.25, w: 12.3, colW: [2.4, 5.1, 4.8],
      fontFace: "Calibri", fontSize: 13, valign: "middle",
      border: { type: "solid", pt: 0.75, color: "C9D3E1" },
      fill: { color: WHITE }, margin: 0.08,
      objectName: "deps-table",
    });
    slide.addText(
      "Later: Bhashini or Sarvam can replace the browser's speech by changing one file (lib/speech.ts), with no change to the screens.",
      textBox({ x: 0.5, y: 6.15, w: 12.3, h: 0.4, fontSize: 14, italic: true, color: C.text2, objectName: "deps-later" }),
    );
    slide.addNotes("Every dependency has a fallback, and none of them sends us a bill. The only outside service in the core flow is the browser's own speech recognition, and typing replaces it if it is missing.");
  }

  // --- 9. Launch plan ---
  {
    const slide = pres.addSlide({ masterName: "Light" });
    slide.addText("Launch plan: be on the phone before the scam call", { placeholder: "title" });
    slide.addText("Nothing has launched yet. This is the plan, in order.", textBox({
      x: 0.5, y: 1.15, w: 12.3, h: 0.36, fontSize: 15, italic: true, color: C.text2, objectName: "launch-kicker",
    }));

    const phases = [
      ["1 · Families first", "Weeks 1 to 4", "Grown children share the link with parents on WhatsApp and add it to the home screen, before anything goes wrong. \"Kya ye scam hai?\" gives a reason to open it on an ordinary day. The English complaint comes back to the same family chat."],
      ["2 · Places they trust","Months 2 to 3", "Senior citizen groups, housing societies and bank branch posters with a QR code. State cyber cells already run awareness drives; we ask to be the link they hand out."],
      ["3 · At the moment of loss", "After a pilot", "A \"Not you?\" link in bank debit SMS that opens the app with the amount and time filled. A pilot with one state 1930 team, whose call-takers get facts in the order they type them. Bhashini or Sarvam speech, then an IVR line for feature phones."],
    ];
    phases.forEach(([title, when, body], index) => {
      const x = 0.5 + index * 4.2;
      slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y: 1.7, w: 4.0, h: 3.85, fill: { color: index === 2 ? BLUSH : WASH }, rectRadius: 0.1,
        objectName: `phase-card-${index + 1}`,
      });
      slide.addText(title, textBox({
        x: x + 0.25, y: 1.88, w: 3.5, h: 0.42, fontSize: 18, bold: true, color: C.accent1, objectName: `phase-title-${index + 1}`,
      }));
      slide.addText(when, textBox({
        x: x + 0.25, y: 2.32, w: 3.5, h: 0.32, fontSize: 13, italic: true, color: C.text2, objectName: `phase-when-${index + 1}`,
      }));
      slide.addText(body, textBox({
        x: x + 0.25, y: 2.75, w: 3.5, h: 2.7, fontSize: 14, color: C.text1, objectName: `phase-body-${index + 1}`,
      }));
    });
    slide.addText(
      [
        { text: "How we know it works: ", options: { bold: true, breakLine: false } },
        { text: "minutes from opening the app to a ready 1930 card, how many of the eight facts are filled, and how many cases end with an acknowledgement number saved.", options: { breakLine: false } },
      ],
      textBox({ x: 0.5, y: 5.75, w: 12.3, h: 0.75, fontSize: 15, color: C.text1, objectName: "launch-metrics" }),
    );
    slide.addNotes("The hardest part is being installed before the scam happens. So the first users are reached through their children, who already worry about this. Then through the places older people already trust. Only after a pilot do we go to banks and the 1930 team.");
  }

  // --- 10. Close ---
  {
    const slide = pres.addSlide({ masterName: "Dark" });
    slide.addText("Try it in one minute", textBox({
      x: 0.5, y: 0.5, w: 12.3, h: 0.8, fontSize: 40, bold: true, color: C.background1, objectName: "close-title",
    }));

    const steps = [
      [{ text: "git clone https://github.com/bruce249/pehla-ghanta.git", options: { fontFace: "Consolas" } }],
      [{ text: "docker compose up --build", options: { fontFace: "Consolas" } }, { text: "   (no .env, no key)", options: { color: "B8C4D6" } }],
      [{ text: "Open http://localhost:3000 in Chrome", options: {} }],
      [{ text: "Tap  ", options: {} }, { text: "▶ 1 मिनट का उदाहरण देखें", options: { fontFace: HINDI, bold: true } }, { text: "  and watch", options: {} }],
    ];
    steps.forEach((runs, index) => {
      const y = 1.6 + index * 0.78;
      slide.addShape(pres.shapes.OVAL, {
        x: 0.5, y: y + 0.04, w: 0.46, h: 0.46, fill: { color: RED }, objectName: `try-disc-${index + 1}`,
      });
      slide.addText(String(index + 1), textBox({
        x: 0.5, y: y + 0.04, w: 0.46, h: 0.46, fontSize: 17, bold: true, color: WHITE, align: "center", valign: "middle",
        objectName: `try-num-${index + 1}`,
      }));
      slide.addText(runs.map((r) => ({ text: r.text, options: Object.assign({ breakLine: false }, r.options) })), textBox({
        x: 1.2, y, w: 11.6, h: 0.55, fontSize: 20, color: C.background1, valign: "middle", objectName: `try-text-${index + 1}`,
      }));
    });

    slide.addText("Bolo, kya hua. Baaki hum likh denge.", textBox({
      x: 0.5, y: 4.95, w: 12.3, h: 0.6, fontSize: 30, italic: true, bold: true, color: C.background1, objectName: "close-tagline",
    }));
    slide.addText(
      "Not a government service. The app prepares the call and the complaint. The person calls 1930.",
      textBox({ x: 0.5, y: 5.75, w: 12.3, h: 0.4, fontSize: 14, color: C.background2, objectName: "close-line" }),
    );
    slide.addNotes("Everything you saw runs from one command, with no key. Thank you.");
  }

  const out = path.join(__dirname, "pehla-ghanta-pitch.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log(out);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
