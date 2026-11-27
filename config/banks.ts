export interface BankInfo {
  id: string;
  name: string;
  aliases: string[];
  // TODO: confirm the official fraud-desk number with the bank before publishing a dialer link.
  phone: string | null;
  website: string;
}

export const BANKS: BankInfo[] = [
  { id: "sbi", name: "SBI", aliases: ["state bank of india", "state bank", "sbi"], phone: null, website: "https://sbi.co.in" },
  { id: "hdfc", name: "HDFC", aliases: ["hdfc"], phone: null, website: "https://www.hdfcbank.com" },
  { id: "icici", name: "ICICI", aliases: ["icici"], phone: null, website: "https://www.icicibank.com" },
  { id: "axis", name: "Axis", aliases: ["axis"], phone: null, website: "https://www.axisbank.com" },
  { id: "pnb", name: "PNB", aliases: ["punjab national", "pnb"], phone: null, website: "https://www.pnbindia.in" },
  { id: "bob", name: "Bank of Baroda", aliases: ["bank of baroda", "bob"], phone: null, website: "https://www.bankofbaroda.in" },
  { id: "canara", name: "Canara", aliases: ["canara"], phone: null, website: "https://canarabank.com" },
  { id: "union", name: "Union Bank", aliases: ["union bank"], phone: null, website: "https://www.unionbankofindia.co.in" },
  { id: "kotak", name: "Kotak", aliases: ["kotak"], phone: null, website: "https://www.kotak.com" },
  { id: "indusind", name: "IndusInd", aliases: ["indusind"], phone: null, website: "https://www.indusind.com" },
  { id: "yes", name: "Yes Bank", aliases: ["yes bank"], phone: null, website: "https://www.yesbank.in" },
  { id: "idfc", name: "IDFC", aliases: ["idfc"], phone: null, website: "https://www.idfcfirstbank.com" },
  { id: "boi", name: "Bank of India", aliases: ["bank of india"], phone: null, website: "https://bankofindia.co.in" },
  { id: "indian", name: "Indian Bank", aliases: ["indian bank"], phone: null, website: "https://www.indianbank.in" },
  { id: "cbi", name: "Central Bank", aliases: ["central bank"], phone: null, website: "https://www.centralbankofindia.co.in" },
  { id: "paytm", name: "Paytm", aliases: ["paytm"], phone: null, website: "https://paytm.com" },
  { id: "phonepe", name: "PhonePe", aliases: ["phone pe", "phonepe"], phone: null, website: "https://www.phonepe.com" },
  { id: "gpay", name: "Google Pay", aliases: ["google pay", "gpay", "googlepay"], phone: null, website: "https://pay.google.com" },
  { id: "amazon", name: "Amazon Pay", aliases: ["amazon pay"], phone: null, website: "https://www.amazonpay.in" },
  { id: "bhim", name: "BHIM", aliases: ["bhim"], phone: null, website: "https://www.bhimupi.org.in" },
];

export function matchBank(text: string): string | undefined {
  const found = BANKS.flatMap((bank) =>
    bank.aliases.map((alias) => ({ name: bank.name, alias: alias.toLowerCase() })),
  ).sort((a, b) => b.alias.length - a.alias.length);
  for (const item of found) {
    const pattern = new RegExp(`\\b${item.alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (pattern.test(text)) return item.name;
  }
  return undefined;
}

export function bankByName(name: string | undefined): BankInfo | undefined {
  if (!name) return undefined;
  return BANKS.find((bank) => bank.name.toLowerCase() === name.toLowerCase());
}
