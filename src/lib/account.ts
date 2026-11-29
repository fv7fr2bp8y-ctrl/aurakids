// Signed-in state for "Continue with Google" (29.11.2026). The Google account
// is tied to a family code on the server; this device then uses that code, so
// the library and the subscription follow the parent to every device.
import { getFamilyCode, getLibrary, setFamilyCode, syncLibrary } from "./library";

export interface Account { name: string; email: string; picture: string }
const KEY = "ak-account";
export const ACCOUNT_EVENT = "ak-account";

export function getAccount(): Account | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}

export function signOut() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  window.dispatchEvent(new Event(ACCOUNT_EVENT));
}

// Copy what this device has into the cloud library of `code`.
async function pushLocal(code: string) {
  for (const item of getLibrary().slice(0, 50)) {
    await fetch("/api/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, item }),
    }).catch(() => {});
  }
}

export async function completeGoogleSignIn(credential: string): Promise<Account> {
  const res = await fetch("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential, code: getFamilyCode() }),
  });
  if (!res.ok) throw new Error("sign-in failed");
  const d = await res.json() as { code: string; switched: boolean; name: string; email: string; picture: string };
  if (d.switched) {
    // An account from another device: bring this device's stories along.
    await pushLocal(d.code);
    setFamilyCode(d.code);
  }
  await syncLibrary(d.code);
  const acc: Account = { name: d.name, email: d.email, picture: d.picture };
  try { localStorage.setItem(KEY, JSON.stringify(acc)); } catch { /* ignore */ }
  window.dispatchEvent(new Event(ACCOUNT_EVENT));
  return acc;
}
