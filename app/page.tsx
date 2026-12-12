import { ArrowUp, ArrowUpRight, ChevronRight, GitFork, Layers2 } from "lucide-react";
import { currentAccountUser } from "../lib/account/data";
import { readPublicCatalog } from "../lib/products/public-catalog";
import { Catalog } from "./components/catalog";
import { Header } from "./components/header";
import { MotionEffects } from "./components/motion-effects";
import { HeroArtwork } from "./components/poster";
import { ActionLink, Brand, SectionLabel } from "./components/ui";

export const dynamic = "force-dynamic";
export default async function Home() {
  const [products, user] = await Promise.all([readPublicCatalog(), currentAccountUser()]);
  return <div id="beranda">
    <a className="skip-link" href="#konten">Lewati ke konten</a>
    <Header signedIn={Boolean(user)} />
    <main id="konten" className="shell">
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <div className="hero-tag entrance"><Layers2 size={14} aria-hidden="true" />Marketplace produk digital</div>
          <h1 id="hero-heading"><span className="entrance">Dari ide</span><span className="entrance">menjadi karya.</span></h1>
          <p className="entrance">Temukan template, e-book, dan aset desain pilihan untuk mewujudkan ide kreatifmu.</p>
          <div className="hero-actions entrance">
            <ActionLink href="#produk">Jelajahi produk</ActionLink>
            <a className="text-link" href="#affiliate">Kenali affiliate <ChevronRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <HeroArtwork />
      </section>
      <Catalog products={products} />
      <section className="affiliate" id="affiliate" aria-labelledby="affiliate-heading" data-reveal>
        <div className="affiliate-copy">
          <SectionLabel>Program affiliate</SectionLabel>
          <h2 id="affiliate-heading">Bagikan produk yang kamu suka.</h2>
          <p>Rekomendasikan produk Droply lewat tautanmu dan dapatkan komisi dari penjualan yang memenuhi syarat.</p>
          <a className="text-link" href="/account/affiliate">Gabung program affiliate <ArrowUpRight size={15}/></a>
          <span className="status"><i />Pendaftaran dibuka · Komisi belum aktif</span>
        </div>
        <div className="affiliate-art" aria-hidden="true"><GitFork /><span><ArrowUpRight /></span></div>
      </section>
    </main>
    <footer className="footer" id="tentang"><div className="shell footer-inner"><Brand />
      <p>Produk digital untuk para kreator. Tautan partner menggunakan cookie referral selama 7 hari untuk mencatat kunjungan dan menyiapkan atribusi.</p>
      <a className="text-link" href="#beranda">Kembali ke atas <ArrowUp size={15} aria-hidden="true" /></a>
    </div></footer>
    <MotionEffects />
  </div>;
}
