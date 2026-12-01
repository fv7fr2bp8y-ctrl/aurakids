// Search pages in English, German, French and Russian (01.12.2026), so Google
// can find AuraKids in the other languages the app already speaks. Each
// language has a main page (bedtime stories) and a Christmas page. The
// Bulgarian counterparts are /prikazki and /koleda.
//
// Only true facts about the app: the free try, three pictures, the voice,
// the library, the five languages, the prices and the 7 free days.

export type IntlLang = "en" | "de" | "fr" | "ru";
export type IntlKind = "main" | "xmas";
export const INTL_LANGS: IntlLang[] = ["en", "de", "fr", "ru"];

export const PATHS: Record<IntlKind, Record<"bg" | IntlLang, string>> = {
  main: { bg: "/prikazki", en: "/en/bedtime-stories", de: "/de/gutenachtgeschichten", fr: "/fr/histoires-du-soir", ru: "/ru/skazki-na-noch" },
  xmas: { bg: "/koleda", en: "/en/christmas-story", de: "/de/weihnachtsgeschichte", fr: "/fr/conte-de-noel", ru: "/ru/novogodnyaya-skazka" },
};

// hreflang for one group of pages; English is the default for everyone else.
export function hreflang(kind: IntlKind): Record<string, string> {
  const p = PATHS[kind];
  return { bg: p.bg, en: p.en, de: p.de, fr: p.fr, ru: p.ru, "x-default": p.en };
}

export const LANG_NAMES: Record<"bg" | IntlLang, string> = {
  bg: "Български", en: "English", de: "Deutsch", fr: "Français", ru: "Русский",
};

export const OG_LOCALE: Record<IntlLang, string> = { en: "en_US", de: "de_DE", fr: "fr_FR", ru: "ru_RU" };

export const playUrl = (lang: IntlLang) =>
  `https://play.google.com/store/apps/details?id=fun.aurakids.stories&hl=${lang}`;

type Section = { h: string; p: string[]; steps?: string[] };

export type PageText = {
  title: string;
  description: string;
  h1: string;
  h1Em: string; // the part of the headline in gold
  h1End: string;
  lead: string;
  sampleTag: string;
  sampleTitle: string;
  sampleBy: string;
  cta: string;
  trust: string;
  play: string;
  sections: Section[];
  bottomCta: string;
  other: { text: string; label: string }; // link to the other page of the language
  footer: string;
};

// Shared bits of the Christmas start: the name, the story card, the button.
export type XmasText = {
  ask: string;
  placeholder: string;
  yourStory: string;
  someone: string;
  storyEnd: string; // "{name} and the lost bell" without the name
  cardText: string;
  ctaName: (name: string) => string;
  badName: string;
  theme: { id: string; label: string; description: string };
};

export const TEXT: Record<IntlKind, Record<IntlLang, PageText>> = {
  main: {
    en: {
      title: "Personalized Bedtime Stories for Kids, with Audio | AuraKids",
      description: "A bedtime story where your child is the hero: their name, three pictures and a calm voice, ready in about a minute. Try it free, no sign-up.",
      h1: "Bedtime stories for kids, with ", h1Em: "your child", h1End: " as the hero",
      lead: "Type a name and in about a minute you get a brand new personalized story, written, illustrated and read aloud just for your child.",
      sampleTag: "Sample story", sampleTitle: "The lost bell", sampleBy: "audio story",
      cta: "✨ Try it free", trust: "Free · No sign-up · Pictures and voice", play: "Also on Google Play",
      sections: [
        { h: "How it works", steps: ["Type your child's name.", "Choose the age, so the length and the words fit.", "Pick a world, for example Christmas, dragons or space."],
          p: ["In about a minute the story is ready, with a title, text, three pictures and a voice. No two stories are the same. No other child has ever heard exactly this one."] },
        { h: "Bedtime stories read aloud", p: ["Every story can be read together or played as an audio story. The voice reads slowly and gently, just right for the last minutes before sleep. Many parents turn the lights down and let the story do the rest."] },
        { h: "For which ages", p: ["The stories are for kids from 3 years up. For the youngest the story is shorter and softer. For older kids there is more adventure and more words to discover."] },
        { h: "Every story stays with you", p: ["Each story is saved in your library, so your child can hear it again tomorrow. The stories can be made in English, German, French, Russian and Bulgarian."] },
        { h: "Safe for children", p: ["We keep only what is needed to create the story. There are no ads in the stories, not for parents and not for children."] },
        { h: "Price", p: ["You can try it for free, without signing up. For a new story every night there is a subscription: €4.99 per month or €39.99 per year, with 7 days free at the start. You can cancel at any time."] },
      ],
      bottomCta: "✨ Make a story for your child",
      other: { text: "Christmas is coming:", label: "a Christmas story with your child's name" },
      footer: "Personalized stories for kids, with pictures and voice.",
    },
    de: {
      title: "Gutenachtgeschichten mit dem Namen deines Kindes | AuraKids",
      description: "Eine Gutenachtgeschichte, in der dein Kind der Held ist: mit seinem Namen, drei Bildern und ruhiger Stimme, fertig in einer Minute. Kostenlos testen.",
      h1: "Gutenachtgeschichten, in denen ", h1Em: "dein Kind", h1End: " der Held ist",
      lead: "Schreib einen Namen und in etwa einer Minute bekommst du eine brandneue, personalisierte Geschichte, geschrieben, illustriert und vorgelesen nur für dein Kind.",
      sampleTag: "Beispielgeschichte", sampleTitle: "Die verlorene Glocke", sampleBy: "Hörgeschichte",
      cta: "✨ Kostenlos ausprobieren", trust: "Kostenlos · Ohne Anmeldung · Mit Bildern und Stimme", play: "Auch bei Google Play",
      sections: [
        { h: "So funktioniert es", steps: ["Schreib den Namen deines Kindes.", "Wähle das Alter, damit Länge und Wörter passen.", "Wähle eine Welt, zum Beispiel Weihnachten, Drachen oder den Weltraum."],
          p: ["In etwa einer Minute ist die Geschichte fertig, mit Titel, Text, drei Bildern und Stimme. Keine Geschichte gleicht der anderen. Kein anderes Kind hat genau diese Geschichte je gehört."] },
        { h: "Kindergeschichten zum Vorlesen und Zuhören", p: ["Jede Geschichte kannst du gemeinsam lesen oder als Hörgeschichte abspielen. Die Stimme liest langsam und sanft, genau richtig für die letzten Minuten vor dem Schlafen. Viele Eltern machen das Licht leiser und lassen die Geschichte den Rest machen."] },
        { h: "Für welches Alter", p: ["Die Geschichten sind für Kinder ab 3 Jahren. Für die Kleinsten ist die Geschichte kürzer und sanfter. Für größere Kinder gibt es mehr Abenteuer und mehr neue Wörter."] },
        { h: "Jede Geschichte bleibt bei dir", p: ["Jede Geschichte wird in deiner Bibliothek gespeichert, damit dein Kind sie morgen wieder hören kann. Die Geschichten gibt es auf Deutsch, Englisch, Französisch, Russisch und Bulgarisch."] },
        { h: "Sicher für Kinder", p: ["Wir speichern nur, was für die Geschichte nötig ist. In den Geschichten gibt es keine Werbung, weder für Eltern noch für Kinder."] },
        { h: "Preis", p: ["Du kannst es kostenlos und ohne Anmeldung ausprobieren. Für eine neue Geschichte jeden Abend gibt es ein Abo: 4,99 € pro Monat oder 39,99 € pro Jahr, mit 7 Tagen gratis am Anfang. Du kannst jederzeit kündigen."] },
      ],
      bottomCta: "✨ Geschichte für dein Kind erstellen",
      other: { text: "Bald ist Weihnachten:", label: "eine Weihnachtsgeschichte mit dem Namen deines Kindes" },
      footer: "Personalisierte Geschichten für Kinder, mit Bildern und Stimme.",
    },
    fr: {
      title: "Histoires du soir personnalisées pour enfants, avec voix | AuraKids",
      description: "Une histoire du soir où votre enfant est le héros : son prénom, trois images et une voix douce, prête en une minute. Essai gratuit, sans inscription.",
      h1: "Des histoires du soir où ", h1Em: "votre enfant", h1End: " est le héros",
      lead: "Écrivez un prénom et en une minute environ vous recevez une toute nouvelle histoire personnalisée, écrite, illustrée et lue à voix haute rien que pour votre enfant.",
      sampleTag: "Exemple d'histoire", sampleTitle: "La clochette perdue", sampleBy: "histoire audio",
      cta: "✨ Essayer gratuitement", trust: "Gratuit · Sans inscription · Images et voix", play: "Aussi sur Google Play",
      sections: [
        { h: "Comment ça marche", steps: ["Écrivez le prénom de votre enfant.", "Choisissez son âge, pour que la longueur et les mots soient adaptés.", "Choisissez un univers, par exemple Noël, les dragons ou l'espace."],
          p: ["En une minute environ, l'histoire est prête, avec un titre, un texte, trois images et une voix. Aucune histoire ne ressemble à une autre. Aucun autre enfant n'a jamais entendu exactement celle-ci."] },
        { h: "Histoires pour enfants à lire et à écouter", p: ["Chaque histoire peut se lire ensemble ou s'écouter comme une histoire audio. La voix lit lentement et doucement, parfaite pour les dernières minutes avant de dormir. Beaucoup de parents baissent la lumière et laissent l'histoire faire le reste."] },
        { h: "Pour quel âge", p: ["Les histoires et les contes sont pour les enfants à partir de 3 ans. Pour les plus petits, l'histoire est plus courte et plus douce. Pour les plus grands, il y a plus d'aventure et plus de mots à découvrir."] },
        { h: "Chaque histoire reste avec vous", p: ["Chaque histoire est gardée dans votre bibliothèque, pour que votre enfant puisse la réécouter demain. Les histoires existent en français, anglais, allemand, russe et bulgare."] },
        { h: "Sans danger pour les enfants", p: ["Nous gardons seulement ce qui est nécessaire pour créer l'histoire. Il n'y a pas de publicité dans les histoires, ni pour les parents ni pour les enfants."] },
        { h: "Prix", p: ["Vous pouvez essayer gratuitement, sans inscription. Pour une nouvelle histoire chaque soir, il existe un abonnement : 4,99 € par mois ou 39,99 € par an, avec 7 jours gratuits au début. Vous pouvez l'arrêter à tout moment."] },
      ],
      bottomCta: "✨ Créer une histoire pour votre enfant",
      other: { text: "Noël approche :", label: "un conte de Noël avec le prénom de votre enfant" },
      footer: "Des histoires personnalisées pour enfants, avec images et voix.",
    },
    ru: {
      title: "Сказки на ночь с именем ребёнка, с картинками и голосом | AuraKids",
      description: "Сказка на ночь, в которой ваш ребёнок главный герой: с его именем, тремя картинками и спокойным голосом, готова за минуту. Попробуйте бесплатно.",
      h1: "Сказки на ночь, в которых ", h1Em: "ваш ребёнок", h1End: " главный герой",
      lead: "Напишите имя, и примерно через минуту вы получите совершенно новую сказку с именем ребёнка, написанную, нарисованную и озвученную только для него.",
      sampleTag: "Пример сказки", sampleTitle: "Потерянный колокольчик", sampleBy: "аудиосказка",
      cta: "✨ Попробовать бесплатно", trust: "Бесплатно · Без регистрации · С картинками и голосом", play: "Также в Google Play",
      sections: [
        { h: "Как это работает", steps: ["Напишите имя ребёнка.", "Выберите возраст, чтобы длина и слова подходили.", "Выберите мир, например Новый год, драконы или космос."],
          p: ["Примерно через минуту сказка готова: название, текст, три картинки и голос. Нет двух одинаковых сказок. Ни один другой ребёнок не слышал именно эту историю."] },
        { h: "Сказки для детей: читать и слушать", p: ["Каждую сказку можно читать вместе или слушать как аудиосказку. Голос читает медленно и мягко, как раз для последних минут перед сном. Многие родители приглушают свет, и сказка на ночь делает всё остальное."] },
        { h: "Для какого возраста", p: ["Сказки для детей от 3 лет. Для самых маленьких сказка короче и нежнее. Для детей постарше в ней больше приключений и новых слов."] },
        { h: "Каждая сказка остаётся с вами", p: ["Каждая сказка сохраняется в вашей библиотеке, чтобы ребёнок мог послушать её снова завтра. Сказки можно создавать на русском, английском, немецком, французском и болгарском."] },
        { h: "Безопасно для детей", p: ["Мы храним только то, что нужно для создания сказки. В сказках нет рекламы: ни для родителей, ни для детей."] },
        { h: "Цена", p: ["Попробовать можно бесплатно и без регистрации. Для новой сказки каждый вечер есть подписка: 4,99 € в месяц или 39,99 € в год, первые 7 дней бесплатно. Отменить можно в любой момент."] },
      ],
      bottomCta: "✨ Создать сказку для ребёнка",
      other: { text: "Скоро праздник:", label: "новогодняя сказка с именем ребёнка" },
      footer: "Сказки с именем ребёнка, с картинками и голосом.",
    },
  },
  xmas: {
    en: {
      title: "Personalized Christmas Story with Your Child's Name | AuraKids",
      description: "A Christmas story where your child is the hero: their name, three pictures and a voice that reads it aloud, ready in about a minute. Try it free.",
      h1: "A Christmas story where ", h1Em: "your child", h1End: " is the hero",
      lead: "",
      sampleTag: "Sample story", sampleTitle: "The lost bell", sampleBy: "audio story",
      cta: "", trust: "Free · No sign-up", play: "Also on Google Play",
      sections: [
        { h: "How it works", steps: ["Type your child's name.", "Choose the age, so the length and the words fit.", "The story is ready: a title, the text, three pictures and a voice."],
          p: ["It takes about a minute. Every story is one of a kind. No other child has ever had exactly this one."] },
        { h: "Why a Christmas story with your child's name is a lovely gift", p: ["Children love to hear their own name. When the one who helps the elves or finds the reindeer's lost bell is your child, the story is remembered. Many families read it on Christmas Eve, others play it every night in December. It stays in your library, so you can open it again whenever your child asks."] },
        { h: "Read it or listen to it", p: ["You can read the story together or play it as an audio story. The voice reads slowly and gently, just right before sleep."] },
        { h: "For which ages", p: ["The stories are for kids from 3 years up. For the youngest the story is shorter and softer, for older kids there is more adventure."] },
        { h: "Safe for children", p: ["We keep only what is needed to create the story. There are no ads in the stories."] },
        { h: "Price", p: ["You can try it for free, without signing up. For a new story every night there is a subscription: €4.99 per month or €39.99 per year, with 7 days free at the start. You can cancel at any time."] },
      ],
      bottomCta: "To the Christmas story",
      other: { text: "Not only for Christmas:", label: "bedtime stories with your child as the hero" },
      footer: "Personalized stories for kids, with pictures and voice.",
    },
    de: {
      title: "Weihnachtsgeschichte mit dem Namen deines Kindes | AuraKids",
      description: "Eine Weihnachtsgeschichte, in der dein Kind der Held ist: mit seinem Namen, drei Bildern und einer Stimme, die vorliest. Fertig in einer Minute, kostenlos testen.",
      h1: "Eine Weihnachtsgeschichte, in der ", h1Em: "dein Kind", h1End: " der Held ist",
      lead: "",
      sampleTag: "Beispielgeschichte", sampleTitle: "Die verlorene Glocke", sampleBy: "Hörgeschichte",
      cta: "", trust: "Kostenlos · Ohne Anmeldung", play: "Auch bei Google Play",
      sections: [
        { h: "So funktioniert es", steps: ["Schreib den Namen deines Kindes.", "Wähle das Alter, damit Länge und Wörter passen.", "Die Geschichte ist fertig: Titel, Text, drei Bilder und Stimme."],
          p: ["Das dauert etwa eine Minute. Jede Geschichte gibt es nur einmal. Kein anderes Kind hat genau diese bekommen."] },
        { h: "Warum eine Weihnachtsgeschichte mit dem Namen ein schönes Geschenk ist", p: ["Kinder hören gern ihren eigenen Namen. Wenn dein Kind den Elfen hilft oder die verlorene Glocke des Rentiers findet, bleibt die Geschichte im Kopf. Viele Familien lesen sie an Heiligabend, andere hören sie jeden Abend im Dezember. Sie bleibt in deiner Bibliothek, damit du sie wieder öffnen kannst, wann immer dein Kind möchte."] },
        { h: "Lesen oder zuhören", p: ["Du kannst die Geschichte gemeinsam lesen oder als Hörgeschichte abspielen. Die Stimme liest langsam und sanft, genau richtig vor dem Schlafen."] },
        { h: "Für welches Alter", p: ["Die Geschichten sind für Kinder ab 3 Jahren. Für die Kleinsten ist sie kürzer und sanfter, für größere Kinder gibt es mehr Abenteuer."] },
        { h: "Sicher für Kinder", p: ["Wir speichern nur, was für die Geschichte nötig ist. In den Geschichten gibt es keine Werbung."] },
        { h: "Preis", p: ["Du kannst es kostenlos und ohne Anmeldung ausprobieren. Für eine neue Geschichte jeden Abend gibt es ein Abo: 4,99 € pro Monat oder 39,99 € pro Jahr, mit 7 Tagen gratis am Anfang. Du kannst jederzeit kündigen."] },
      ],
      bottomCta: "Zur Weihnachtsgeschichte",
      other: { text: "Nicht nur zu Weihnachten:", label: "Gutenachtgeschichten, in denen dein Kind der Held ist" },
      footer: "Personalisierte Geschichten für Kinder, mit Bildern und Stimme.",
    },
    fr: {
      title: "Conte de Noël personnalisé avec le prénom de votre enfant | AuraKids",
      description: "Un conte de Noël où votre enfant est le héros : son prénom, trois images et une voix qui le lit, prêt en une minute. Essai gratuit, sans inscription.",
      h1: "Un conte de Noël où ", h1Em: "votre enfant", h1End: " est le héros",
      lead: "",
      sampleTag: "Exemple d'histoire", sampleTitle: "La clochette perdue", sampleBy: "histoire audio",
      cta: "", trust: "Gratuit · Sans inscription", play: "Aussi sur Google Play",
      sections: [
        { h: "Comment ça marche", steps: ["Écrivez le prénom de votre enfant.", "Choisissez son âge, pour que la longueur et les mots soient adaptés.", "Le conte est prêt : un titre, le texte, trois images et une voix."],
          p: ["Cela prend environ une minute. Chaque conte est unique. Aucun autre enfant n'a reçu exactement celui-ci."] },
        { h: "Pourquoi un conte de Noël avec son prénom est un joli cadeau", p: ["Les enfants adorent entendre leur prénom. Quand c'est votre enfant qui aide les lutins ou retrouve la clochette perdue du renne, l'histoire reste en mémoire. Beaucoup de familles la lisent le soir du réveillon, d'autres l'écoutent chaque soir de décembre. Elle reste dans votre bibliothèque, pour la rouvrir quand votre enfant le demande."] },
        { h: "À lire ou à écouter", p: ["Vous pouvez lire le conte ensemble ou l'écouter comme une histoire audio. La voix lit lentement et doucement, parfaite avant de dormir."] },
        { h: "Pour quel âge", p: ["Les histoires sont pour les enfants à partir de 3 ans. Pour les plus petits, elle est plus courte et plus douce, pour les plus grands il y a plus d'aventure."] },
        { h: "Sans danger pour les enfants", p: ["Nous gardons seulement ce qui est nécessaire pour créer l'histoire. Il n'y a pas de publicité dans les histoires."] },
        { h: "Prix", p: ["Vous pouvez essayer gratuitement, sans inscription. Pour une nouvelle histoire chaque soir, il existe un abonnement : 4,99 € par mois ou 39,99 € par an, avec 7 jours gratuits au début. Vous pouvez l'arrêter à tout moment."] },
      ],
      bottomCta: "Vers le conte de Noël",
      other: { text: "Pas seulement à Noël :", label: "des histoires du soir où votre enfant est le héros" },
      footer: "Des histoires personnalisées pour enfants, avec images et voix.",
    },
    ru: {
      title: "Новогодняя сказка с именем ребёнка | AuraKids",
      description: "Новогодняя сказка, в которой ваш ребёнок главный герой: с его именем, тремя картинками и голосом, готова примерно за минуту. Попробуйте бесплатно.",
      h1: "Новогодняя сказка, в которой ", h1Em: "ваш ребёнок", h1End: " главный герой",
      lead: "",
      sampleTag: "Пример сказки", sampleTitle: "Потерянный колокольчик", sampleBy: "аудиосказка",
      cta: "", trust: "Бесплатно · Без регистрации", play: "Также в Google Play",
      sections: [
        { h: "Как это работает", steps: ["Напишите имя ребёнка.", "Выберите возраст, чтобы длина и слова подходили.", "Сказка готова: название, текст, три картинки и голос."],
          p: ["Это занимает примерно минуту. Каждая сказка единственная. Ни один другой ребёнок не получал именно её."] },
        { h: "Почему сказка с именем ребёнка хороший подарок", p: ["Дети любят слышать своё имя. Когда эльфам помогает или находит потерянный колокольчик оленя именно ваш ребёнок, сказка запоминается. Многие семьи читают её в новогоднюю ночь, другие слушают каждый вечер в декабре. Она остаётся в вашей библиотеке, и её можно открыть снова, когда ребёнок попросит."] },
        { h: "Читать или слушать", p: ["Сказку можно читать вместе или слушать как аудиосказку. Голос читает медленно и мягко, как раз перед сном."] },
        { h: "Для какого возраста", p: ["Сказки для детей от 3 лет. Для самых маленьких сказка короче и нежнее, для детей постарше в ней больше приключений."] },
        { h: "Безопасно для детей", p: ["Мы храним только то, что нужно для создания сказки. В сказках нет рекламы."] },
        { h: "Цена", p: ["Попробовать можно бесплатно и без регистрации. Для новой сказки каждый вечер есть подписка: 4,99 € в месяц или 39,99 € в год, первые 7 дней бесплатно. Отменить можно в любой момент."] },
      ],
      bottomCta: "К новогодней сказке",
      other: { text: "Не только к празднику:", label: "сказки на ночь, в которых ваш ребёнок главный герой" },
      footer: "Сказки с именем ребёнка, с картинками и голосом.",
    },
  },
};

export const XMAS: Record<IntlLang, XmasText> = {
  en: {
    ask: "What is your child's name?", placeholder: "Your child's name", yourStory: "Your story",
    someone: "Your child", storyEnd: " and the lost bell",
    cardText: "Three pictures drawn for this very story, and a voice that reads it aloud. Ready in about a minute.",
    ctaName: (n) => (n ? `✨ Make the story for ${n}` : "✨ Make a story for your child"), badName: "Please choose another name.",
    theme: { id: "xmas-bell", label: "The lost bell",
      description: "Christmas: in the snowy forest the child finds the golden bell that a little reindeer of Santa Claus has lost, and helps bring it back in time for Christmas Eve" },
  },
  de: {
    ask: "Wie heißt dein Kind?", placeholder: "Name deines Kindes", yourStory: "Deine Geschichte",
    someone: "Dein Kind", storyEnd: " und die verlorene Glocke",
    cardText: "Drei Bilder, gezeichnet für genau diese Geschichte, und eine Stimme, die sie vorliest. Fertig in etwa einer Minute.",
    ctaName: (n) => (n ? `✨ Geschichte für ${n} erstellen` : "✨ Geschichte für dein Kind erstellen"), badName: "Bitte wähle einen anderen Namen.",
    theme: { id: "xmas-bell", label: "Die verlorene Glocke",
      description: "Weihnachten: Im verschneiten Wald findet das Kind die goldene Glocke, die ein kleines Rentier des Weihnachtsmanns verloren hat, und hilft, sie rechtzeitig vor Heiligabend zurückzubringen" },
  },
  fr: {
    ask: "Comment s'appelle votre enfant ?", placeholder: "Le prénom de votre enfant", yourStory: "Votre conte",
    someone: "Votre enfant", storyEnd: " et la clochette perdue",
    cardText: "Trois images dessinées pour ce conte précis, et une voix qui le lit à voix haute. Prêt en une minute environ.",
    ctaName: (n) => (n ? `✨ Créer le conte pour ${n}` : "✨ Créer un conte pour votre enfant"), badName: "Choisissez un autre prénom, s'il vous plaît.",
    theme: { id: "xmas-bell", label: "La clochette perdue",
      description: "Noël : dans la forêt enneigée, l'enfant trouve la clochette dorée qu'un petit renne du père Noël a perdue, et l'aide à la rapporter à temps pour le réveillon" },
  },
  ru: {
    ask: "Как зовут ребёнка?", placeholder: "Имя ребёнка", yourStory: "Ваша сказка",
    someone: "Ваш ребёнок", storyEnd: " и потерянный колокольчик",
    cardText: "Три картинки, нарисованные именно для этой сказки, и голос, который её читает. Готова примерно за минуту.",
    ctaName: () => "✨ Создать сказку", badName: "Пожалуйста, выберите другое имя.",
    theme: { id: "xmas-bell", label: "Потерянный колокольчик",
      description: "Новый год: в снежном лесу ребёнок находит золотой колокольчик, который потерял маленький олень Деда Мороза, и помогает вернуть его к новогодней ночи" },
  },
};
