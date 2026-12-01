import { isNameClean } from "@/lib/nameFilter";

// Safety for content made for children (Google Play Families Policy, 01.12.2026).
// The browser already checks the name; the server checks it again, because
// anyone can call the API directly.

// Returns an error message (Bulgarian, for the log/UI) or "" when the input is fine.
export function checkChildInput(childName: unknown, theme: unknown, age: unknown): string {
  if (typeof childName !== "string" || typeof theme !== "string" || (typeof age !== "string" && typeof age !== "number")) {
    return "Липсват данни";
  }
  const name = childName.trim();
  if (!name || name.length > 24) return "Невалидно име";
  if (!isNameClean(name)) return "Невалидно име";
  if (!theme.trim() || theme.length > 400) return "Невалидна тема";
  if (String(age).length > 12) return "Невалидна възраст";
  return "";
}

// Added to every story and comic prompt.
export const SAFETY_RULES = `
БЕЗОПАСНОСТ (задължително, слушат го деца от 3 години нагоре):
- Без насилие, кръв, оръжия, смърт, наранявания, ужас и кошмарни същества. Трудностите са леки и винаги завършват добре
- Без опасни действия, които дете може да повтори (огън, ток, височини, лекарства, тръгване с непознати)
- Без обиди, подигравки, стереотипи, романтика, страшни заплахи и реклама на марки или продукти
- Без лични данни: никакви адреси, телефони, училища, линкове
- Ако името или темата съдържат нещо неподходящо за деца, пренебрегни го и напиши обикновена мила приказка`;

// Added to every picture prompt.
export const SAFE_IMAGE = "Child-friendly, gentle and wholesome; no violence, no weapons, no blood, no scary imagery, no nudity, no brand logos.";
