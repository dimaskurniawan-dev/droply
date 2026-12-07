import { Layers2, Plus, ScanLine } from "lucide-react";
import type { Cover } from "../catalog-data";

const editions = {
  creator: { lines: ["Creator", "Starter Kit"], format: "TEMPLATE", index: "01" },
  business: { lines: ["Business", "Playbook"], format: "E-BOOK", index: "02" },
  focus: { lines: ["Productivity", "OS"], format: "TEMPLATE", index: "03" },
  brand: { lines: ["Design", "Essentials"], format: "ASET DESAIN", index: "04" },
} as const;

export function Poster({ cover }: { cover: Cover }) {
  const edition = editions[cover];
  return <div className={`poster poster--${cover}`} aria-hidden="true">
    <div className="poster-mast"><span><Layers2 /> Droply Studio</span><span>ED. {edition.index}</span></div>
    <div className="poster-title">{edition.lines.map(line => <span key={line}>{line}</span>)}</div>
    <div className="poster-illustration" />
    <div className="poster-foot"><span>{edition.format}</span><span className="barcode" /></div>
  </div>;
}

export function HeroArtwork() {
  return <div className="hero-art" role="img" aria-label="Tiga sampul koleksi Droply Studio dengan Creator Starter Kit berwarna biru di depan">
    <div className="art-field" />
    <div className="art-registration" aria-hidden="true"><Plus /><Plus /><Plus /><Plus /></div>
    <div className="deck-position"><div className="deck" data-parallax>
      <div className="book book--left"><Poster cover="business" /></div>
      <div className="book book--right"><Poster cover="focus" /></div>
      <div className="book book--front"><Poster cover="creator" /></div>
    </div></div>
    <div className="art-caption" aria-hidden="true"><ScanLine size={14} /> Droply Studio <i /> KOLEKSI DIGITAL</div>
  </div>;
}
