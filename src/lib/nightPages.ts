import type { Metadata } from "next";

// The bedtime landing page ("one ready story, one Play button") per language.
export type NightLang = "bg" | "en" | "de" | "fr";

export const NIGHT_PATHS: Record<NightLang, string> = {
  bg: "/prikazki-za-leka-nosht",
  en: "/en/bedtime-story-audio",
  de: "/de/gutenachtgeschichte-zum-anhoeren",
  fr: "/fr/histoire-du-soir-a-ecouter",
};
export const NIGHT_LANGS = Object.keys(NIGHT_PATHS) as NightLang[];
export const NIGHT_HREFLANG: Record<string, string> = { ...NIGHT_PATHS, "x-default": NIGHT_PATHS.en };
const OG: Record<NightLang, string> = { bg: "bg_BG", en: "en_US", de: "de_DE", fr: "fr_FR" };

type NightStory = { id: string; title: string; img: string; src: string; dur: number };
export type NightText = {
  metaTitle: string; metaDesc: string;
  h1: [string, string, string]; h1b: string; // before, gold part, after; second line
  stories: NightStory[];
  alt: string; altMid: string; altEnd: string;
  kind: string; play: string; playNote: string; pause: string; start: string;
  back15: string; fwd15: string; audioErr: string;
  nextFor: string; yourChild: string; coverTop: string; again: (title: string) => string;
  makeH: [string, string, string]; makeLead: string;
  namePh: string; badName: string; makeFor: (name: string) => string; freeNote: string;
  subH: string; subP: string; plan: string; perMonth: string; perYear: string; priceM: string; priceY: string;
  trial: string; opening: string; card: string; after: (price: string) => string; terms: string; payErr: string;
  more: string; min: string; of: string;
  theme: { id: string; label: string; description: string };
};

export const NIGHT_TEXT: Record<NightLang, NightText> = {
  bg: {
    metaTitle: "Приказки за лека нощ за слушане | AuraKids",
    metaDesc: "Пусни аудио приказка за лека нощ на български. Цяла, безплатно и без регистрация. После направи такава с името на детето си.",
    h1: ["Приказка за ", "лека нощ", "."], h1b: "Само я пусни.",
    stories: [
      { id: "niki", title: "Ники и малката звезда", img: "/leka-nosht/niki-1.jpg", src: "/leka-nosht/niki.mp3", dur: 354 },
      { id: "mila", title: "Звънчето на Мила", img: "/leka-nosht/mila.jpg", src: "/leka-nosht/mila.mp3", dur: 372 },
      { id: "yana", title: "Писмото на Яна", img: "/leka-nosht/yana.jpg", src: "/leka-nosht/yana.mp3", dur: 349 },
    ],
    alt: "Ники гледа падащата звезда през прозореца", altMid: "Ники върви по снежния хълм със зайче и сова", altEnd: "Ники в леглото гледа звездата през прозореца",
    kind: "Коледна приказка, разказана на глас", play: "Пусни приказката", playNote: "6 минути · Безплатно · Без регистрация", pause: "Спри", start: "Пусни",
    back15: "15 секунди назад", fwd15: "15 секунди напред", audioErr: "Звукът не тръгна. Провери интернета и опитай пак.",
    nextFor: "Следващата приказка е за", yourChild: "твоето дете", coverTop: "Приказка за лека нощ", again: (s) => `Чуй пак „${s}“`,
    makeH: ["А утре вечер героят да е ", "твоето дете", "?"], makeLead: "Напиши името и ще направим нова приказка с него, с картинки и глас.",
    namePh: "Името на детето", badName: "Избери друго име, моля.", makeFor: (n) => (n ? `Направи приказката на ${n}` : "Направи приказката"), freeNote: "Първата е безплатна, без регистрация",
    subH: "Нова приказка всяка вечер", subP: "7 дни безплатно. Днес не плащаш нищо.", plan: "План", perMonth: "на месец", perYear: "на година", priceM: "4,99 €", priceY: "39,99 €",
    trial: "Започни 7 дни безплатно", opening: "Отваряме плащането…", card: "Само с имейл, без карта. След 7 дни решаваш дали да продължиш.",
    after: (p) => `Ако след 7 дни добавиш карта: ${p}. До 30 приказки на месец.`, terms: "Условия", payErr: "Плащането не се отвори. Опитай пак след малко.",
    more: "Още приказки за слушане", min: "мин", of: "от",
    theme: { id: "night-star", label: "Малката звезда", description: "Тиха зимна приказка за лека нощ: детето намира паднала малка звезда, стопля я и с помощта на горски животни я връща на небето, а накрая спокойно заспива" },
  },
  en: {
    metaTitle: "Bedtime Story to Listen to, Free Audio for Kids | AuraKids",
    metaDesc: "Press play on a calm audio bedtime story. The whole story, free, no sign-up. Then make one with your child's name.",
    h1: ["A ", "bedtime story", "."], h1b: "Just press play.",
    stories: [{ id: "niki-en", title: "Niki and the Little Star", img: "/leka-nosht/niki-1.jpg", src: "/leka-nosht/niki-en.mp3", dur: 330 }],
    alt: "Niki watches the falling star through the window", altMid: "Niki walks up the snowy hill with a rabbit and an owl", altEnd: "Niki in bed, looking at the star through the window",
    kind: "A Christmas story, read aloud", play: "Play the story", playNote: "6 minutes · Free · No sign-up", pause: "Pause", start: "Play",
    back15: "15 seconds back", fwd15: "15 seconds forward", audioErr: "The sound didn't start. Check your connection and try again.",
    nextFor: "The next story is for", yourChild: "your child", coverTop: "A bedtime story", again: (s) => `Play “${s}” again`,
    makeH: ["Tomorrow night, the hero could be ", "your child", "."], makeLead: "Type the name and we'll make a brand new story with it, with pictures and a voice.",
    namePh: "Your child's name", badName: "Please choose another name.", makeFor: (n) => (n ? `Make the story for ${n}` : "Make the story"), freeNote: "The first one is free, no sign-up",
    subH: "A new story every night", subP: "7 days free. You pay nothing today.", plan: "Plan", perMonth: "per month", perYear: "per year", priceM: "€4.99", priceY: "€39.99",
    trial: "Start 7 days free", opening: "Opening checkout…", card: "Just your email, no card. After 7 days you decide whether to continue.",
    after: (p) => `If you add a card after 7 days: ${p}. Up to 30 stories a month.`, terms: "Terms", payErr: "Checkout didn't open. Please try again in a moment.",
    more: "More stories to listen to", min: "min", of: "of",
    theme: { id: "night-star", label: "The little star", description: "A quiet winter bedtime story: the child finds a little fallen star, warms it up and, with the help of forest animals, brings it back to the sky, then falls peacefully asleep" },
  },
  de: {
    metaTitle: "Gutenachtgeschichte zum Anhören, kostenlos | AuraKids",
    metaDesc: "Eine ruhige Gutenachtgeschichte als Hörgeschichte. Ganz, kostenlos und ohne Anmeldung. Danach erstellst du eine mit dem Namen deines Kindes.",
    h1: ["Eine ", "Gutenachtgeschichte", "."], h1b: "Einfach abspielen.",
    stories: [{ id: "niki-de", title: "Niki und das Sternchen", img: "/leka-nosht/niki-1.jpg", src: "/leka-nosht/niki-de.mp3", dur: 355 }],
    alt: "Niki schaut durch das Fenster auf den fallenden Stern", altMid: "Niki geht mit einem Kaninchen und einer Eule den verschneiten Hügel hinauf", altEnd: "Niki liegt im Bett und schaut durch das Fenster auf den Stern",
    kind: "Eine Weihnachtsgeschichte, vorgelesen", play: "Geschichte abspielen", playNote: "6 Minuten · Kostenlos · Ohne Anmeldung", pause: "Pause", start: "Abspielen",
    back15: "15 Sekunden zurück", fwd15: "15 Sekunden vor", audioErr: "Der Ton startet nicht. Prüfe deine Verbindung und versuch es noch einmal.",
    nextFor: "Die nächste Geschichte ist für", yourChild: "dein Kind", coverTop: "Eine Gutenachtgeschichte", again: (s) => `„${s}“ noch einmal hören`,
    makeH: ["Und morgen Abend ist ", "dein Kind", " der Held?"], makeLead: "Schreib den Namen und wir machen daraus eine neue Geschichte, mit Bildern und Stimme.",
    namePh: "Name deines Kindes", badName: "Bitte wähle einen anderen Namen.", makeFor: (n) => (n ? `Geschichte für ${n} erstellen` : "Geschichte erstellen"), freeNote: "Die erste ist kostenlos, ohne Anmeldung",
    subH: "Jeden Abend eine neue Geschichte", subP: "7 Tage kostenlos. Heute zahlst du nichts.", plan: "Abo", perMonth: "pro Monat", perYear: "pro Jahr", priceM: "4,99 €", priceY: "39,99 €",
    trial: "7 Tage kostenlos starten", opening: "Wird geöffnet…", card: "Nur mit E-Mail, ohne Karte. Nach 7 Tagen entscheidest du, ob du weitermachst.",
    after: (p) => `Wenn du nach 7 Tagen eine Karte hinzufügst: ${p}. Bis zu 30 Geschichten im Monat.`, terms: "Bedingungen", payErr: "Die Seite hat sich nicht geöffnet. Bitte versuch es gleich noch einmal.",
    more: "Mehr Geschichten zum Anhören", min: "Min.", of: "von",
    theme: { id: "night-star", label: "Das Sternchen", description: "Eine ruhige Winter-Gutenachtgeschichte: Das Kind findet ein kleines heruntergefallenes Sternchen, wärmt es und bringt es mit Hilfe der Waldtiere zurück an den Himmel, dann schläft es friedlich ein" },
  },
  fr: {
    metaTitle: "Histoire du soir à écouter, gratuite | AuraKids",
    metaDesc: "Lancez une histoire du soir audio, toute douce. En entier, gratuite et sans inscription. Puis créez-en une avec le prénom de votre enfant.",
    h1: ["Une ", "histoire du soir", "."], h1b: "Il suffit de l'écouter.",
    stories: [{ id: "niki-fr", title: "Niki et la petite étoile", img: "/leka-nosht/niki-1.jpg", src: "/leka-nosht/niki-fr.mp3", dur: 348 }],
    alt: "Niki regarde l'étoile filante par la fenêtre", altMid: "Niki monte la colline enneigée avec un lapin et une chouette", altEnd: "Niki, dans son lit, regarde l'étoile par la fenêtre",
    kind: "Un conte de Noël, lu à voix haute", play: "Écouter l'histoire", playNote: "6 minutes · Gratuit · Sans inscription", pause: "Pause", start: "Écouter",
    back15: "Reculer de 15 secondes", fwd15: "Avancer de 15 secondes", audioErr: "Le son ne démarre pas. Vérifiez votre connexion et réessayez.",
    nextFor: "La prochaine histoire est pour", yourChild: "votre enfant", coverTop: "Une histoire du soir", again: (s) => `Réécouter « ${s} »`,
    makeH: ["Et demain soir, si le héros était ", "votre enfant", " ?"], makeLead: "Écrivez le prénom et nous créerons une nouvelle histoire, avec des images et une voix.",
    namePh: "Le prénom de votre enfant", badName: "Choisissez un autre prénom, s'il vous plaît.", makeFor: (n) => (n ? `Créer l'histoire pour ${n}` : "Créer l'histoire"), freeNote: "La première est gratuite, sans inscription",
    subH: "Une nouvelle histoire chaque soir", subP: "7 jours gratuits. Vous ne payez rien aujourd'hui.", plan: "Formule", perMonth: "par mois", perYear: "par an", priceM: "4,99 €", priceY: "39,99 €",
    trial: "Commencer 7 jours gratuits", opening: "Ouverture…", card: "Juste votre e-mail, sans carte. Après 7 jours, vous décidez de continuer ou non.",
    after: (p) => `Si vous ajoutez une carte après 7 jours : ${p}. Jusqu'à 30 histoires par mois.`, terms: "Conditions", payErr: "La page ne s'est pas ouverte. Réessayez dans un instant.",
    more: "D'autres histoires à écouter", min: "min", of: "sur",
    theme: { id: "night-star", label: "La petite étoile", description: "Une histoire du soir calme, en hiver : l'enfant trouve une petite étoile tombée du ciel, la réchauffe et, avec l'aide des animaux de la forêt, la ramène là-haut, puis s'endort paisiblement" },
  },
};

export function nightMetadata(lang: NightLang): Metadata {
  const x = NIGHT_TEXT[lang], url = NIGHT_PATHS[lang];
  return {
    title: x.metaTitle,
    description: x.metaDesc,
    alternates: { canonical: url, languages: NIGHT_HREFLANG },
    openGraph: {
      title: x.metaTitle, description: x.metaDesc, url, siteName: "AuraKids", locale: OG[lang], type: "website",
      images: [{ url: "/leka-nosht/niki-1.jpg", width: 960, height: 602, alt: x.alt }],
    },
    twitter: { card: "summary_large_image", title: x.metaTitle, description: x.metaDesc, images: ["/leka-nosht/niki-1.jpg"] },
  };
}
