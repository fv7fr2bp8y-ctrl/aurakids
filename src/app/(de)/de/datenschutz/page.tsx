import type { Metadata } from "next";
import { LegalPage, Section, linkStyle, ulStyle } from "@/components/LegalPage";

// German version of /privacy. Keep the facts the same in both.
export const metadata: Metadata = {
  title: "Datenschutzerklärung · AuraKids",
  description: "Welche Daten AuraKids verarbeitet, wofür und wie du sie löschen kannst.",
  alternates: { canonical: "/de/datenschutz" },
};

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung" updated="Stand: 11. Dezember 2026">
      <Section title="Wer wir sind">
        AuraKids erstellt personalisierte Geschichten und Comics für Kinder. Diese Erklärung gilt für die Apps
        AuraKids: Gutenachtgeschichten und AuraKids Comics und für die Website aurakids.fun. Verantwortlich ist
        „Ню Ейдж Дизайн“ ООД, Sofia, Bulgarien. Alle Angaben stehen im <a href="/de/agb#impressum" style={linkStyle}>Impressum</a>.
      </Section>

      <Section title="Welche Daten wir verarbeiten">
        <ul style={ulStyle}>
          <li><b>Deine Eingaben</b> für eine Geschichte: Name des Kindes, Altersgruppe, gewählte Welt oder Stil und Sprache. Wir nutzen sie nur, um die Geschichte oder den Comic zu erstellen.</li>
          <li><b>Die erstellten Inhalte</b> (Text, Bilder, Stimme) werden gespeichert, damit du sie wieder öffnen kannst: auf deinem Gerät und in der Cloud, verbunden mit einem „Familiencode“.</li>
          <li><b>Anmeldung mit Google (freiwillig)</b>: Wenn du sie nutzt, speichern wir E-Mail-Adresse, Name und Kontonummer deines Google-Kontos, um Bibliothek und Abo damit zu verbinden. Dein Passwort erhalten wir nicht und wir haben keinen Zugriff auf andere Daten im Konto.</li>
          <li><b>Abo auf der Website</b>: Deine E-Mail-Adresse und deine Zahlungsdaten gibst du direkt bei Stripe ein. Die Kartendaten sehen und speichern wir nicht.</li>
          <li><b>Technische Daten</b>: übliche Serverprotokolle (zum Beispiel bei einem Fehler) und allgemeine Besuchszahlen ohne personenbezogene Daten.</li>
          <li><b>Meldungen</b>: Wenn du einen unpassenden Inhalt meldest, speichern wir die gemeldete Geschichte (Text und Bilder) und den Grund, um sie zu prüfen. Wir speichern nicht, wer sie gemeldet hat.</li>
        </ul>
      </Section>

      <Section title="Keine unnötigen Daten">
        Um AuraKids auszuprobieren, brauchst du weder Anmeldung noch E-Mail-Adresse oder Passwort. Der „Familiencode“
        ist eine zufällige Zeichenfolge auf deinem Gerät. Wer diesen Code hat, kann die zugehörige Bibliothek sehen.
        Wir verkaufen keine Daten. Der Name des Kindes und die Geschichten werden niemals an Werbedienste gesendet.
      </Section>

      <Section title="Cookies und Werbung" id="cookies">
        Auf der Website fragen wir, ob wir Cookies von Google (Google Analytics und Google Ads) verwenden dürfen. Wenn
        du zustimmst, sehen wir, wie viele Menschen kommen, über welche Anzeige und ob sie eine Geschichte oder ein Abo
        ausprobiert haben. Wenn du ablehnst, wird nichts davon geladen und die Website funktioniert genauso. Deine
        Auswahl wird auf deinem Gerät gespeichert. Um sie zu ändern, lösche die Websitedaten im Browser, dann fragen
        wir dich erneut. In den Apps aus Google Play werden solche Cookies nicht verwendet. Um Seiten zu vergleichen,
        zählen wir Besuche mit einem nicht umkehrbaren Fingerabdruck der IP-Adresse, ohne Cookies und ohne die Adresse
        selbst zu speichern.
      </Section>

      <Section title="Kinder">
        Die Geschichten und Comics sind für Kinder ab 3 Jahren und ihre Eltern. Die einzigen Daten über das Kind sind
        der Name (ein Spitzname reicht) und das Alter, die ein Elternteil eingibt. Wir nutzen sie nur für Text und
        Bilder der Geschichte. Die Apps zeigen keine Werbung, verwenden keine Werbe-IDs und kein Tracking. Jede
        Geschichte wird nach Sicherheitsregeln erstellt (keine Gewalt, keine Angst, keine gefährlichen Handlungen),
        und darunter gibt es eine Schaltfläche zum Melden.
      </Section>

      <Section title="Dienstleister">
        Wir nutzen Anthropic (Text), OpenAI und Google (Bilder), ElevenLabs und Google (Stimme), Google (Anmeldung auf
        der Website), Stripe (Zahlung auf der Website) und Vercel (Hosting und Speicherung). Für die Geschichten senden
        wir nur den Text, der zum Erstellen nötig ist.
      </Section>

      <Section title="Speicherung und Löschung">
        Die erstellten Inhalte bleiben gespeichert, bis du sie löschst. Öffne dazu die Bibliothek, tippe auf das
        Wolkensymbol und wähle das Löschen der Bibliothek: Die Geschichten werden vom Gerät und aus der Cloud gelöscht.
        Für eine vollständige Löschung (auch von Bildern und Stimme) schreib uns mit deinem Familiencode. Wir löschen
        alles innerhalb von 30 Tagen. Meldungen bewahren wir nur auf, bis wir sie geprüft haben.
      </Section>

      <Section title="Deine Rechte und Kontakt">
        Du hast das Recht auf Auskunft, Berichtigung und Löschung deiner Daten. Schreib uns dafür an{" "}
        <a href="mailto:privacy@aurakids.fun" style={linkStyle}>privacy@aurakids.fun</a>. Du kannst dich auch bei einer
        Datenschutzbehörde beschweren, zum Beispiel in dem Land, in dem du wohnst.
      </Section>
    </LegalPage>
  );
}
