import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Политика за поверителност · AuraKids",
  description: "Как AuraKids събира, използва и защитава данните.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "1 декември 2026";

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 22px 80px", lineHeight: 1.7, color: "#EDE7F6" }}>
      <a href="/" style={{ color: "#FFD93D", textDecoration: "none", fontSize: 14 }}>← AuraKids</a>
      <h1 style={{ fontSize: 30, fontWeight: 800, margin: "18px 0 6px", color: "#fff" }}>Политика за поверителност</h1>
      <p style={{ fontSize: 13, color: "rgba(237,231,246,0.6)", marginBottom: 28 }}>Последна редакция: {UPDATED}</p>

      <Section title="Кои сме ние">
        AuraKids („ние") създава персонализирани детски приказки и комикси. Тази политика
        обяснява какви данни обработваме в приложенията AuraKids Приказки и AuraKids Комикси
        и на уебсайта aurakids.fun.
      </Section>

      <Section title="Какви данни събираме">
        <ul style={ulStyle}>
          <li><b>Въведеното от теб</b> за създаване на история: име на детето, възраст (диапазон), избран свят/стил и език. Използва се само за да генерираме приказката или комикса.</li>
          <li><b>Създаденото съдържание</b> (текст, илюстрации, глас) се пази, за да можеш да го отваряш пак. Пази се локално на устройството и в облак, свързан с „семеен код".</li>
          <li><b>Вход с Google (по желание)</b>: ако избереш „Продължи с Google“, пазим имейла, името и номера на профила ти в Google, за да свържем библиотеката и абонамента ти с него. Не получаваме паролата ти и нямаме достъп до друго в профила.</li>
          <li><b>Технически данни</b>: стандартни логове на сървъра (напр. при грешка) и общи бройки за посещенията на страниците, без лични данни.</li>
          <li><b>Сигнали</b>: ако натиснеш „Докладвай неподходящо съдържание“, пазим докладваната история (текст и картинки) и причината, за да я прегледаме. Не пазим кой я е изпратил.</li>
        </ul>
      </Section>

      <Section title="Не събираме излишни лични данни">
        Не изискваме регистрация, имейл или парола. Входът с Google е по желание.
        „Семейният код" е случаен низ, който стои на твоето устройство; всеки с този код вижда съответната библиотека.
        Не продаваме данни. Името на детето и създадените истории никога не се изпращат към рекламни услуги.
      </Section>

      <Section title="Бисквитки и реклама" id="cookies">
        На уебсайта питаме дали може да използваме бисквитки от Google (Google Analytics и Google Ads).
        Ако се съгласиш, те ни казват колко хора идват, от коя реклама и дали са опитали приказка или
        абонамент. Ако откажеш, нищо от това не се зарежда и сайтът работи по същия начин. Изборът се
        пази на устройството ти; за да го промениш, изтрий данните на сайта в браузъра и ще те попитаме
        отново. В приложенията от Google Play такива бисквитки не се използват. За да сравним вариантите
        на някои страници, броим посещенията по вариант чрез необратим отпечатък на IP адреса, без
        бисквитки и без да пазим самия адрес.
      </Section>

      <Section title="Деца">
        Приказките и комиксите са за деца от 3 години нагоре и за техните родители. Приложенията
        AuraKids Приказки и AuraKids Комикси спазват правилата на Google Play за семейства:
        <ul style={ulStyle}>
          <li>Не показват реклами и не използват рекламни идентификатори, аналитика от други фирми или проследяване. Броим само общи бройки (напр. колко пъти е видяна офертата), без да знаем кой е.</li>
          <li>Не събират местоположение, контакти, снимки или други данни от устройството.</li>
          <li>Единствените данни за детето са името (може да е псевдоним) и възрастта, които въвежда родителят. Те се използват само за текста и картинките на историята.</li>
          <li>Входът с Google не се предлага в приложенията.</li>
          <li>Плащането, управлението на абонамента и споделянето извън приложението минават през екран, който пита за годината на раждане, за да не стигне детето до тях само.</li>
          <li>Всяка история се създава с правила за безопасност (без насилие, страх и опасни действия), а под нея има бутон за сигнал.</li>
        </ul>
      </Section>

      <Section title="Доставчици, които обработват съдържание">
        За да генерираме историите използваме доставчици на изкуствен интелект и хостинг:
        Anthropic (текст), OpenAI и Google (илюстрации), ElevenLabs и Google (глас), Google (вход с Google на уебсайта),
        Vercel (хостинг и съхранение). Изпратеният към тях текст е този, нужен за създаване на историята.
        Те обработват данните само от наше име и не ги използват за реклама.
      </Section>

      <Section title="Съхранение и изтриване">
        Създаденото се пази, докато не го изтриеш. В приложението отвори Библиотеката, натисни
        иконата с облачето и избери „Изтрий библиотеката“: историите се трият от телефона и от облака.
        За пълно изтриване (включително картинките и гласа) пиши ни на посочения по-долу адрес с твоя
        семеен код и ще ги изтрием до 30 дни. Сигналите пазим само докато ги прегледаме.
      </Section>

      <Section title="Твоите права">
        Имаш право на достъп, корекция и изтриване на данните си. Свържи се с нас за всяко
        такова искане.
      </Section>

      <Section title="Контакт">
        Въпроси относно поверителността: <a href="mailto:privacy@aurakids.fun" style={{ color: "#FFD93D" }}>privacy@aurakids.fun</a>
      </Section>

      <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.12)", margin: "40px 0" }} />

      <h2 id="en" style={{ fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 8 }}>Privacy Policy (English)</h2>
      <p style={{ fontSize: 13, color: "rgba(237,231,246,0.6)", marginBottom: 20 }}>Last updated: December 1, 2026</p>
      <Section title="Who we are">
        AuraKids creates personalised children&apos;s stories and comics. This policy covers the
        AuraKids Stories and AuraKids Comics apps and the aurakids.fun website.
      </Section>
      <Section title="What we collect">
        <ul style={ulStyle}>
          <li><b>What you enter</b> to create a story: child&apos;s name, age range, chosen world/style and language — used only to generate the story or comic.</li>
          <li><b>The content created</b> (text, illustrations, voice) is stored so you can reopen it — locally and in a cloud copy tied to a &quot;family code&quot;.</li>
          <li><b>Sign in with Google (optional)</b>: if you choose &quot;Continue with Google&quot;, we keep your Google email, name and account ID to link your library and subscription to it. We never receive your password or anything else in your account.</li>
          <li><b>Technical data</b>: standard server logs and aggregate page counts with no personal data.</li>
          <li><b>Reports</b>: if you tap &quot;Report inappropriate content&quot;, we keep the reported story (text and pictures) and the reason so we can review it. We do not keep who sent it.</li>
        </ul>
      </Section>
      <Section title="Cookies and advertising" id="en-cookies">
        On the website we ask whether we may use Google cookies (Google Analytics and Google Ads) to
        learn which ads bring visitors and whether they tried a story or a subscription. If you decline,
        none of it loads and the site works the same. The Google Play apps do not use these cookies.
        The child&apos;s name and stories are never sent to advertising services.
      </Section>
      <Section title="Children">
        The stories and comics are for children aged 3 and up and their parents. The AuraKids Stories
        and AuraKids Comics apps follow the Google Play Families Policy:
        <ul style={ulStyle}>
          <li>No ads, no advertising IDs, no third-party analytics and no tracking. We only keep anonymous totals (e.g. how often an offer was seen).</li>
          <li>No location, contacts, photos or other device data.</li>
          <li>The only data about the child is the name (a nickname is fine) and age entered by the parent, used only for the story text and pictures.</li>
          <li>Sign in with Google is not offered in the apps.</li>
          <li>Payments, subscription management and sharing outside the app are behind a screen that asks for the year of birth.</li>
          <li>Every story is made with safety rules (no violence, fear or dangerous acts), with a report button under it.</li>
        </ul>
      </Section>
      <Section title="Processors">
        We use AI and hosting providers to generate stories: Anthropic (text), OpenAI and Google
        (images), ElevenLabs and Google (voice), Google (sign-in on the website), Vercel (hosting and
        storage). They process data only on our behalf and never use it for advertising.
      </Section>
      <Section title="Storage and deletion">
        Created content is kept until you delete it. In the app, open the Library, tap the cloud icon and
        choose &quot;Delete library&quot;: the stories are removed from the phone and the cloud. For full deletion
        (including pictures and voice) email us your family code and we will delete them within 30 days.
        Reports are kept only until reviewed.
      </Section>
      <Section title="Your rights & contact">
        You may access, correct or delete your data. Contact{" "}
        <a href="mailto:privacy@aurakids.fun" style={{ color: "#FFD93D" }}>privacy@aurakids.fun</a>.
      </Section>
    </main>
  );
}

const ulStyle: React.CSSProperties = { margin: "8px 0", paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 };

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 6 }}>{title}</h2>
      <div style={{ fontSize: 15, color: "rgba(237,231,246,0.85)" }}>{children}</div>
    </section>
  );
}
