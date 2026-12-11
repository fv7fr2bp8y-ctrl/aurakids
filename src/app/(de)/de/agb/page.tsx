import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section, linkStyle, ulStyle } from "@/components/LegalPage";

// German version of /usloviya, with the company details (Impressum) on top.
// When a rule changes in one of them, change the other too.
export const metadata: Metadata = {
  title: "Impressum und Nutzungsbedingungen · AuraKids",
  description: "Anbieter, kostenlose Probezeit, Abo, Verlängerung, Kündigung und Widerrufsrecht bei AuraKids.",
  alternates: { canonical: "/de/agb" },
};

export default function AgbPage() {
  return (
    <LegalPage title="Impressum und Nutzungsbedingungen" updated="Stand: 11. Dezember 2026">
      <Section title="Impressum" id="impressum">
        „Ню Ейдж Дизайн“ ООД (New Age Design OOD, Gesellschaft mit beschränkter Haftung nach bulgarischem Recht)<br />
        ul. Sharl Shampo, Block 112, Eingang A, 4. Etage, Wohnung 23<br />
        zh.k. Manastirski livadi, 1113 Sofia, Bulgarien<br />
        Geschäftsführer: Marian Marinov und Spas Spasov<br />
        Handelsregister Bulgarien, EIK: 202632082<br />
        USt-IdNr.: BG202632082<br />
        E-Mail: <a href="mailto:privacy@aurakids.fun" style={linkStyle}>privacy@aurakids.fun</a>
      </Section>

      <Section title="1. Was wir anbieten">
        AuraKids (die Website aurakids.fun und die Apps AuraKids: Gutenachtgeschichten und AuraKids Comics) erstellt mit
        künstlicher Intelligenz Geschichten und Comics für Kinder aus den Angaben der Eltern (Name, Alter, Welt).
        Zu den Geschichten gehören Bilder und eine Stimme. Jede Geschichte wird neu erstellt. Text und Bilder
        können deshalb jedes Mal anders ausfallen und manchmal Ungenauigkeiten enthalten. Das Angebot richtet
        sich an Eltern; Kinder nutzen es zusammen mit einem Elternteil.
      </Section>

      <Section title="2. Kostenlose Probezeit und Abo">
        <ul style={ulStyle}>
          <li>Du kannst AuraKids innerhalb eines Tageslimits kostenlos ausprobieren.</li>
          <li>Das Abo kostet <b>4,99 € pro Monat</b> oder <b>39,99 € pro Jahr</b>, inklusive Mehrwertsteuer.</li>
          <li>Beide Abos beginnen mit <b>7 kostenlosen Tagen</b>. Auf der Website startet die Probezeit nur mit deiner
            E-Mail-Adresse, ohne Karte: Wenn du bis zum Ende des 7. Tages keine Karte hinzufügst, endet das Abo von
            selbst und du zahlst nichts. Wenn du eine Karte hinzufügst, läuft das Abo weiter und der erste Zeitraum
            wird berechnet. Es gibt eine Probezeit pro Familie. In den Apps aus Google Play beginnt das Abo, wenn du
            nicht vor dem Ende des 7. Tages kündigst, und der erste Zeitraum wird berechnet.</li>
          <li>Das Abo umfasst bis zu 30 Geschichten und 6 Comics pro Monat, mit Bildern und Stimme, und eine Bibliothek auf allen Geräten.</li>
          <li>Auf der Website wickelt Stripe die Zahlung ab. Auf dem Kontoauszug erscheint „NEW AGE STUDIO“.
            In den Apps aus Google Play wickelt Google Play die Zahlung ab.</li>
        </ul>
      </Section>

      <Section title="3. Automatische Verlängerung und Kündigung" id="kuendigung">
        Das Abo verlängert sich am Ende jedes Zeitraums (Monat oder Jahr) automatisch zum gleichen Preis, bis du
        kündigst. Du kannst jederzeit kündigen:
        <ul style={ulStyle}>
          <li>auf der Website: „Meine Bibliothek“ → „Abo“;</li>
          <li>in der App aus Google Play: Google Play → Zahlungen und Abos → Abos;</li>
          <li>per E-Mail an <a href="mailto:privacy@aurakids.fun" style={linkStyle}>privacy@aurakids.fun</a>.</li>
        </ul>
        Nach der Kündigung bleibt dein Zugang bis zum Ende des bereits bezahlten Zeitraums bestehen. Wenn wir den
        Preis ändern, informieren wir dich vorher. Der neue Preis gilt dann ab dem nächsten Zeitraum.
      </Section>

      <Section title="4. Widerrufsrecht (14 Tage)" id="widerruf">
        Als Verbraucher hast du das Recht, einen im Fernabsatz geschlossenen Vertrag innerhalb von 14 Tagen ohne
        Angabe von Gründen zu widerrufen. Eine E-Mail an{" "}
        <a href="mailto:privacy@aurakids.fun" style={linkStyle}>privacy@aurakids.fun</a> genügt. Unser Angebot besteht
        jedoch aus digitalen Inhalten, die auf deinen Wunsch sofort erstellt werden. Wenn du das Abo startest und
        eine Geschichte erstellen lässt, stimmst du ausdrücklich zu, dass die Lieferung sofort beginnt, und nimmst
        zur Kenntnis, dass du damit dein Widerrufsrecht für bereits gelieferte Inhalte verlierst (Art. 57 Nr. 13 des
        bulgarischen Verbraucherschutzgesetzes). Wenn etwas nicht in Ordnung ist, schreib uns, und wir finden eine Lösung.
      </Section>

      <Section title="5. Regeln für die Nutzung">
        Gib keine beleidigenden oder vulgären Inhalte und außer dem Namen des Kindes keine fremden personenbezogenen
        Daten ein. Wir können die Erstellung einer Geschichte ablehnen, wenn die Eingabe gegen diese Regeln verstößt.
        Die erstellten Geschichten sind für den persönlichen und familiären Gebrauch. Du kannst sie lesen, anhören
        und mit deinen Lieben teilen.
      </Section>

      <Section title="6. Haftung">
        Wir achten darauf, dass die Inhalte für Kinder geeignet sind. Da sie automatisch erstellt werden, empfehlen
        wir, dass ein Elternteil sie vorher ansieht. Für vorübergehende Unterbrechungen, die durch Anbieter oder
        Ereignisse außerhalb unserer Kontrolle entstehen, haften wir nicht. Deine gesetzlichen Rechte bleiben davon unberührt.
      </Section>

      <Section title="7. Datenschutz">
        Wie wir Daten verarbeiten, steht in der <Link href="/de/datenschutz" style={linkStyle}>Datenschutzerklärung</Link>.
      </Section>

      <Section title="8. Anwendbares Recht und Beschwerden">
        Es gilt bulgarisches Recht. Zwingende Verbraucherschutzvorschriften des Landes, in dem du wohnst, bleiben
        davon unberührt. Wenn du eine Beschwerde hast, schreib uns bitte zuerst an die oben genannte E-Mail-Adresse.
        Du kannst dich auch an die bulgarische Verbraucherschutzkommission (kzp.bg) wenden.
      </Section>
    </LegalPage>
  );
}
