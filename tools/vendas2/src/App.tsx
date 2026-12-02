import { useState } from 'react';
import { Benefits } from './components/Benefits';
import { BuyerToast } from './components/BuyerToast';
import { Faq } from './components/Faq';
import { FinalCta } from './components/FinalCta';
import { Fit } from './components/Fit';
import { Footer } from './components/Footer';
import { Guarantee } from './components/Guarantee';
import { Hero } from './components/Hero';
import { Included } from './components/Included';
import { Marquee } from './components/Marquee';
import { Method } from './components/Method';
import { Navbar } from './components/Navbar';
import { Offer } from './components/Offer';
import { Pain } from './components/Pain';
import { StickyBar } from './components/StickyBar';
import { Testimonials } from './components/Testimonials';
import { VideoModal } from './components/VideoModal';

export default function App() {
  const [videoOpen, setVideoOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-bold focus:text-accent-ink"
      >
        Pular para o conteúdo
      </a>

      <Navbar />

      <main id="conteudo">
        <Hero onOpenVideo={() => setVideoOpen(true)} />
        <Marquee />
        <Pain />
        <Method />
        <Included />
        <Benefits />
        <Fit />
        <Testimonials />
        <Offer />
        <Guarantee />
        <Faq />
        <FinalCta />
      </main>

      <Footer />
      <StickyBar onVisibleChange={setStickyVisible} />
      <BuyerToast active={stickyVisible} />
      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />
    </>
  );
}
