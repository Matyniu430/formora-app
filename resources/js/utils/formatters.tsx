import { FormsTuple, UnitKey } from "@/types";

export const removePolishSigns = (text: string): string => {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ł/g, 'l')
        .replace(/Ł/g, 'L');
};

export function getDaysDifference(date1: Date, date2: Date): number {
    const msPerDay = 1000 * 60 * 60 * 24;
    const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());

    return Math.floor((utc2 - utc1) / msPerDay);
}

export const getPlainValue = (value: string) => {
    return removePolishSigns(value).toLowerCase().trim()
}

function pluralizePL(
  liczba: number,
  singular: string,
  plural2to4: string | null,
  plural5plus: string
): string {
  const lastDigit = liczba % 10;
  const lastTwoDigits = liczba % 100;

  if (liczba === 1) return `${liczba} ${singular}`;
  if (
    plural2to4 &&
    lastDigit >= 2 &&
    lastDigit <= 4 &&
    !(lastTwoDigits >= 12 && lastTwoDigits <= 14)
  ) {
    return `${liczba} ${plural2to4}`;
  }
  return `${liczba} ${plural5plus}`;
}

const forms: Record<UnitKey, FormsTuple> = {
  day: ["dzień", null, "dni"],                // brak formy 2-4
  week: ["tydzień", "tygodnie", "tygodni"],
  month: ["miesiąc", "miesiące", "miesięcy"],
  year: ["rok", "lata", "lat"]
};

const unitOrder: UnitKey[] = ["year", "month", "week", "day"];

export function formatDuration(units: Partial<Record<UnitKey, number>>): string {
  const parts = unitOrder
    .filter((key) => (units[key] ?? 0) > 0) // tylko te > 0
    .map((key) => pluralizePL(units[key] as number, ...forms[key]));
  
  return parts.join(" i ") || "0 dni";
}