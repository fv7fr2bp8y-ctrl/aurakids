/* eslint-disable @next/next/no-img-element -- story pictures from our own store */
import Link from "next/link";
import GiftVoice from "@/components/GiftVoice";
import GiftPurchaseTracker from "@/components/GiftPurchaseTracker";
import type { Gift } from "@/lib/gifts";

// The gift story as shown on /podarak/<id>.
export default function GiftStory({ gift, fresh }: { gift: Gift; fresh: boolean }) {
  const s = gift.story;
  const paragraphs = s.story.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
  const third = Math.ceil(paragraphs.length / 3);
  const parts = [paragraphs.slice(0, third), paragraphs.slice(third, third * 2), paragraphs.slice(third * 2)];
  const [hero, mid, end] = s.images;

  return (
    <main className="reader-screen gift-page">
      {fresh && <GiftPurchaseTracker id={gift.id} />}
      {hero && <div className="gift-hero"><img src={hero} alt={s.title} /></div>}
      <div className="reader-content gift-content">
        <span className="chapter-tag">Подарък за {s.childName}</span>
        <h1 className="chapter-title">{s.title}</h1>
        <GiftVoice id={gift.id} title={s.title} childName={s.childName} fresh={fresh} />
        <div className="prose">
          {parts[0].map((p, i) => <p key={`a${i}`} className={i === 0 ? "drop" : undefined}>{p}</p>)}
          {mid && <img className="gift-img" src={mid} alt="" />}
          {parts[1].map((p, i) => <p key={`b${i}`}>{p}</p>)}
          {end && <img className="gift-img" src={end} alt="" />}
          {parts[2].map((p, i) => <p key={`c${i}`}>{p}</p>)}
        </div>
        <div className="endcard gift-end">
          <h4>Край на приказката</h4>
          <p>Тази приказка е създадена само за {s.childName} с AuraKids.</p>
          <Link className="cta" href="/koleda">✨ Направи приказка за друго дете</Link>
        </div>
      </div>
    </main>
  );
}
