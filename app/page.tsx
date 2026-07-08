import Link from 'next/link';
import { BackgroundScene } from '@/components/landing/three/BackgroundScene';
import { Hero } from '@/components/landing/Hero';
import { PhoneStory } from '@/components/landing/PhoneStory';
import { Quote } from '@/components/landing/Quote';
import { Footer } from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <div className="landing-page relative min-h-screen overflow-x-clip">
      <BackgroundScene />

      <header
        className="fixed top-0 left-0 right-0 z-[60] flex justify-between items-center px-6 lg:px-9 py-6"
        style={{
          backdropFilter: 'blur(10px)',
          background: 'linear-gradient(180deg, rgba(10,4,16,0.7), transparent)',
        }}
      >
        <div
          className="flex items-center gap-3 font-mono uppercase"
          style={{
            fontSize: '11px',
            letterSpacing: '0.22em',
            color: 'var(--landing-mute)',
          }}
        >
          <span className="brand-pink-dot" />
          <span>SafeWalk</span>
        </div>
        <Link
          href="/demo"
          className="font-mono uppercase"
          style={{
            fontSize: '11px',
            letterSpacing: '0.22em',
            color: 'var(--landing-paper)',
            textDecoration: 'underline',
            textDecorationColor: 'var(--pink)',
            textDecorationThickness: '2px',
            textUnderlineOffset: '6px',
          }}
        >
          Open demo →
        </Link>
      </header>

      <main className="relative z-[5]">
        <Hero />
        <PhoneStory />
        <Quote />
        <Footer />
      </main>
    </div>
  );
}
