// Where the terms and the privacy policy are, per page language. German has its
// own pages; the other languages still use the Bulgarian terms, and the privacy
// page carries an English version.
export const termsUrl = (lang: string) => (lang === "de" ? "/de/agb" : "/usloviya");
export const privacyUrl = (lang: string) =>
  lang === "de" ? "/de/datenschutz" : lang === "bg" ? "/privacy" : "/privacy#en";
export const cookiesUrl = (lang: string) =>
  lang === "de" ? "/de/datenschutz#cookies" : lang === "bg" ? "/privacy#cookies" : "/privacy#en-cookies";
