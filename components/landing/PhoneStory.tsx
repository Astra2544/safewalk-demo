'use client';
import { useEffect, useRef, useState } from 'react';

function useStoryProgress(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = Math.max(1, rect.height - window.innerHeight);
        const p = Math.max(0, Math.min(1, -rect.top / total));
        setProgress(p);
      });
    };
    compute();
    window.addEventListener('scroll', compute, { passive: true });
    window.addEventListener('resize', compute);
    return () => {
      window.removeEventListener('scroll', compute);
      window.removeEventListener('resize', compute);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
  return progress;
}

function PhoneRoutes({ visible }: { visible: boolean }) {
  return (
    <>
      <svg
        viewBox="0 0 280 580"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="ps-safeGrad" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0" stopColor="#ff5fa8" />
            <stop offset="1" stopColor="#ffa3cd" />
          </linearGradient>
          <linearGradient id="ps-fastGrad" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0" stopColor="rgba(255,255,255,0.4)" />
            <stop offset="1" stopColor="rgba(255,255,255,0.15)" />
          </linearGradient>
        </defs>
        <path
          d="M 60 500 L 100 460 L 100 380 L 160 380 L 160 280 L 220 280 L 220 100"
          stroke="url(#ps-fastGrad)"
          strokeWidth="2.5"
          fill="none"
          style={{
            strokeDasharray: 600,
            strokeDashoffset: visible ? 0 : 600,
            transition: 'stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)',
          }}
        />
        <path
          d="M 60 500 Q 80 460 110 440 T 150 380 Q 170 340 180 290 T 220 200 Q 230 140 220 100"
          stroke="url(#ps-safeGrad)"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          style={{
            filter: 'drop-shadow(0 0 8px rgba(255,95,168,0.6))',
            strokeDasharray: 700,
            strokeDashoffset: visible ? 0 : 700,
            transition: 'stroke-dashoffset 1.8s cubic-bezier(.2,.8,.2,1) 0.3s',
          }}
        />
        <circle cx="60" cy="500" r="7" fill="white" />
        <circle cx="220" cy="100" r="6" fill="#ff5fa8" />
        <circle
          cx="220"
          cy="100"
          r="14"
          fill="none"
          stroke="#ff5fa8"
          strokeWidth="2"
          style={{
            transformOrigin: '220px 100px',
            animation: visible ? 'landing-sos-ring 2s ease-out infinite' : 'none',
          }}
        />
      </svg>
      <div
        className={`phone-panel${visible ? ' show' : ''}`}
        style={{ top: 70, left: 16, right: 16 }}
      >
        <div
          className="flex items-center justify-between font-mono uppercase py-1.5"
          style={{ fontSize: '10px', letterSpacing: '0.15em' }}
        >
          <span>
            <span
              className="inline-block w-[18px] h-[3px] rounded-full mr-2 align-middle"
              style={{ background: 'rgba(255,255,255,0.3)' }}
            />
            <span style={{ color: 'var(--landing-mute)' }}>Fastest</span>
          </span>
          <span className="font-display" style={{ fontSize: '14px', textTransform: 'none' }}>
            18 min
          </span>
        </div>
        <div
          className="flex items-center justify-between font-mono uppercase py-1.5"
          style={{
            fontSize: '10px',
            letterSpacing: '0.15em',
            borderTop: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <span>
            <span
              className="inline-block w-[18px] h-[3px] rounded-full mr-2 align-middle"
              style={{ background: '#ff5fa8' }}
            />
            <span style={{ color: 'var(--landing-mute)' }}>Safest</span>
          </span>
          <span
            className="font-display"
            style={{ fontSize: '14px', textTransform: 'none', color: '#ff5fa8' }}
          >
            21 min
          </span>
        </div>
      </div>
      <div
        className={`phone-panel${visible ? ' show' : ''}`}
        style={{ bottom: 16, left: 16, right: 16 }}
      >
        <div
          className="font-mono uppercase mb-1.5"
          style={{ fontSize: '9px', letterSpacing: '0.22em', color: 'var(--pink)' }}
        >
          ● Picked safest
        </div>
        <div className="font-display mb-2" style={{ fontSize: '18px', fontWeight: 400 }}>
          Stephansplatz → Home
        </div>
        <div
          className="font-mono flex justify-between"
          style={{ fontSize: '10px', color: 'var(--landing-mute)' }}
        >
          <span>1.42 km · lit 92 %</span>
          <strong style={{ color: 'var(--pink-soft)', fontWeight: 500 }}>+3 min</strong>
        </div>
      </div>
    </>
  );
}

function PhoneSOS() {
  return (
    <>
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255,89,89,0.35), rgba(10,4,16,0.6) 60%)',
          opacity: 1,
        }}
      />
      <div className="sos-button active">SOS</div>
      <div
        className="phone-panel show"
        style={{
          bottom: 16,
          left: 16,
          right: 16,
          borderColor: 'rgba(255,89,89,0.3)',
        }}
      >
        <div
          className="font-mono uppercase mb-1.5"
          style={{ fontSize: '9px', letterSpacing: '0.22em', color: '#ff5959' }}
        >
          ● Live · holding 2 s
        </div>
        <div className="font-display mb-2" style={{ fontSize: '18px', fontWeight: 400 }}>
          Sending location
        </div>
        <div
          className="font-mono flex justify-between"
          style={{ fontSize: '10px', color: 'var(--landing-mute)' }}
        >
          <span>3 contacts · 112</span>
          <strong style={{ color: '#ff5959', fontWeight: 500 }}>Silent</strong>
        </div>
      </div>
    </>
  );
}

function PhoneFriends() {
  const friends: Array<{ initial: string; pos: React.CSSProperties; delay: string }> = [
    { initial: 'L', pos: { top: '22%', left: '18%' }, delay: '0.1s' },
    { initial: 'M', pos: { top: '32%', right: '14%' }, delay: '0.3s' },
    { initial: 'K', pos: { bottom: '34%', left: '14%' }, delay: '0.5s' },
    { initial: 'S', pos: { bottom: '40%', right: '18%' }, delay: '0.7s' },
  ];
  return (
    <>
      <div className="absolute inset-0 pointer-events-none">
        <div className="you-pin" />
        {friends.map((f) => (
          <div
            key={f.initial}
            className="friend-pin show"
            style={{ ...f.pos, transitionDelay: f.delay }}
          >
            {f.initial}
          </div>
        ))}
      </div>
      <div
        className="phone-panel show"
        style={{ bottom: 16, left: 16, right: 16 }}
      >
        <div
          className="font-mono uppercase mb-1.5"
          style={{ fontSize: '9px', letterSpacing: '0.22em', color: 'var(--pink)' }}
        >
          ● 4 friends watching
        </div>
        <div className="font-display mb-2" style={{ fontSize: '18px', fontWeight: 400 }}>
          Lena · Mira · Kim · Sara
        </div>
        <div
          className="font-mono flex justify-between"
          style={{ fontSize: '10px', color: 'var(--landing-mute)' }}
        >
          <span>ETA 19:42 · sharing live</span>
          <strong style={{ color: 'var(--pink-soft)', fontWeight: 500 }}>● live</strong>
        </div>
      </div>
    </>
  );
}

const SIDE_TEXT_BASE: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  maxWidth: '360px',
  transition:
    'opacity 0.7s cubic-bezier(.2,.8,.2,1), transform 0.7s cubic-bezier(.2,.8,.2,1)',
};

export function PhoneStory() {
  const ref = useRef<HTMLElement>(null);
  const progress = useStoryProgress(ref);

  const scene: 'routes' | 'sos' | 'friends' =
    progress < 0.33 ? 'routes' : progress < 0.66 ? 'sos' : 'friends';

  const showRoutesText = progress > 0.04 && progress < 0.4;
  const phoneScale = 1 + Math.sin(progress * Math.PI) * 0.04;
  const phoneRotate = (progress - 0.5) * 4;

  return (
    <section ref={ref} className="relative" style={{ height: '500vh' }}>
      <div className="sticky top-0 h-screen flex items-center">
        <div
          className="w-full max-w-[1400px] mx-auto px-6 md:px-10 grid items-center justify-items-center h-full relative"
          style={{ gridTemplateColumns: 'minmax(0,1fr) 320px minmax(0,1fr)', gap: '40px' }}
        >
          {/* Left side text · routes */}
          <div
            className="hidden lg:block"
            style={{
              ...SIDE_TEXT_BASE,
              left: '60px',
              transform: showRoutesText ? 'translateY(-50%)' : 'translate(-30px, -50%)',
              opacity: showRoutesText ? 1 : 0,
            }}
          >
            <div
              className="font-mono uppercase mb-[18px] flex items-center gap-3"
              style={{ fontSize: '11px', letterSpacing: '0.32em', color: 'var(--pink)' }}
            >
              <span style={{ height: '1px', width: '32px', background: 'var(--pink)' }} />
              01 / Smarter routes
            </div>
            <h2
              className="font-display font-light mb-[18px]"
              style={{
                fontSize: 'clamp(2.4rem, 4vw, 4.2rem)',
                lineHeight: 0.95,
                letterSpacing: '-0.03em',
              }}
            >
              Two routes home.{' '}
              <em className="italic" style={{ color: 'var(--pink)' }}>
                One she should take.
              </em>
            </h2>
            <p
              className="font-light"
              style={{ fontSize: '17px', lineHeight: 1.5, color: 'var(--landing-mute)' }}
            >
              Lit streets, low-incident corridors, police-station halos. The fastest path
              isn&rsquo;t always the one she&rsquo;d actually walk.
            </p>
          </div>

          {/* Phone */}
          <div
            className="phone-frame"
            style={{
              gridColumn: 2,
              transform: `scale(${phoneScale}) rotate(${phoneRotate}deg)`,
              transition: 'transform 0.4s cubic-bezier(.2,.8,.2,1)',
            }}
          >
            <div className="phone-screen-inner">
              <div className="phone-notch" />
              <div className="phone-status">
                <span>{scene === 'sos' ? 'SOS' : '9:41'}</span>
                <span>● ● ●</span>
              </div>
              <div className="phone-map-bg">
                <div className="phone-map-grid" />
                <PhoneRoutes visible={scene === 'routes'} />
              </div>
              {scene === 'sos' && <PhoneSOS />}
              {scene === 'friends' && <PhoneFriends />}
            </div>
          </div>

          {/* Right side text · swaps with scene */}
          <div
            className="hidden lg:block text-right"
            style={{
              ...SIDE_TEXT_BASE,
              right: '60px',
              transform: scene !== 'routes' ? 'translateY(-50%)' : 'translate(30px, -50%)',
              opacity: scene !== 'routes' ? 1 : 0,
            }}
          >
            {scene === 'sos' && (
              <>
                <div
                  className="font-mono uppercase mb-[18px] flex items-center justify-end gap-3"
                  style={{ fontSize: '11px', letterSpacing: '0.32em', color: 'var(--pink)' }}
                >
                  02 / Silent SOS
                  <span style={{ height: '1px', width: '32px', background: 'var(--pink)' }} />
                </div>
                <h2
                  className="font-display font-light mb-[18px]"
                  style={{
                    fontSize: 'clamp(2.4rem, 4vw, 4.2rem)',
                    lineHeight: 0.95,
                    letterSpacing: '-0.03em',
                  }}
                >
                  One tap.{' '}
                  <em className="italic" style={{ color: 'var(--pink)' }}>
                    No screen. No sound.
                  </em>
                </h2>
                <p
                  className="font-light"
                  style={{ fontSize: '17px', lineHeight: 1.5, color: 'var(--landing-mute)' }}
                >
                  Hold the power button. SafeWalk sends your live location to your circle and
                  emergency services — discreetly, instantly.
                </p>
              </>
            )}
            {scene === 'friends' && (
              <>
                <div
                  className="font-mono uppercase mb-[18px] flex items-center justify-end gap-3"
                  style={{ fontSize: '11px', letterSpacing: '0.32em', color: 'var(--pink)' }}
                >
                  03 / Live circle
                  <span style={{ height: '1px', width: '32px', background: 'var(--pink)' }} />
                </div>
                <h2
                  className="font-display font-light mb-[18px]"
                  style={{
                    fontSize: 'clamp(2.4rem, 4vw, 4.2rem)',
                    lineHeight: 0.95,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Your friends,{' '}
                  <em className="italic" style={{ color: 'var(--pink)' }}>
                    watching with you.
                  </em>
                </h2>
                <p
                  className="font-light"
                  style={{ fontSize: '17px', lineHeight: 1.5, color: 'var(--landing-mute)' }}
                >
                  Share your route, your pace, your ETA. If anything stops, they know within
                  seconds. No app to install — they get a link.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
