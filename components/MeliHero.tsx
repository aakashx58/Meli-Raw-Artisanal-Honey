'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, Search, ShoppingBag } from 'lucide-react';
import HoneyPourCanvas from '@/components/HoneyPourCanvas';
import MeliDrawers, { ActivePanel, CartItem } from '@/components/MeliDrawers';
import { HONEY_VARIETIES, VarietyId } from '@/lib/varieties';

type TextPhase = 'idle' | 'out' | 'prep-in' | 'in';

const NAV_ITEMS: { label: string; panel: ActivePanel }[] = [
  { label: 'Home', panel: null },
  { label: 'Our Hives', panel: 'hives' },
  { label: 'Shop', panel: 'shop' },
  { label: 'Recipes', panel: 'recipes' },
  { label: 'About', panel: 'about' },
];

export default function MeliHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const [textPhase, setTextPhase] = useState<TextPhase>('idle');
  const [activeNav, setActiveNav] = useState<string>('Home');
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  const exitTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const raf1Ref = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);

  const activeVariety = HONEY_VARIETIES[activeIndex];
  const displayedVariety = HONEY_VARIETIES[displayedIndex];

  const clearTextTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (raf1Ref.current !== null) {
      cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
  }, []);

  const switchVariety = useCallback(
    (nextIndex: number) => {
      if (nextIndex === activeIndex) return;
      clearTextTimers();
      setActiveIndex(nextIndex);
      setTextPhase('out');

      // 3 lines staggered by 70 ms, each 0.5 s => total exit 640 ms
      exitTimerRef.current = window.setTimeout(() => {
        setDisplayedIndex(nextIndex);
        setTextPhase('prep-in');

        raf1Ref.current = requestAnimationFrame(() => {
          raf2Ref.current = requestAnimationFrame(() => {
            setTextPhase('in');
            settleTimerRef.current = window.setTimeout(() => {
              setTextPhase('idle');
            }, 640);
          });
        });
      }, 640);
    },
    [activeIndex, clearTextTimers]
  );

  useEffect(() => {
    return () => clearTextTimers();
  }, [clearTextTimers]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activePanel) {
        setActivePanel(null);
        setActiveNav('Home');
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        switchVariety((activeIndex + 1) % HONEY_VARIETIES.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        switchVariety(
          (activeIndex - 1 + HONEY_VARIETIES.length) % HONEY_VARIETIES.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, activePanel, switchVariety]);

  const getLineStyle = (lineOrder: number): React.CSSProperties => {
    const delay = `${lineOrder * 70}ms`;
    if (textPhase === 'out') {
      return {
        transform: 'translateY(-115%)',
        transitionProperty: 'transform',
        transitionDuration: '500ms',
        transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
        transitionDelay: delay,
      };
    }
    if (textPhase === 'prep-in') {
      return {
        transform: 'translateY(115%)',
        transitionProperty: 'none',
        transitionDuration: '0ms',
        transitionTimingFunction: 'linear',
        transitionDelay: '0ms',
      };
    }
    if (textPhase === 'in') {
      return {
        transform: 'translateY(0%)',
        transitionProperty: 'transform',
        transitionDuration: '500ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: delay,
      };
    }
    return {
      transform: 'translateY(0%)',
      transitionProperty: 'none',
      transitionDuration: '0ms',
      transitionTimingFunction: 'linear',
      transitionDelay: '0ms',
    };
  };

  const handleAddToCart = (varietyId: VarietyId) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.varietyId === varietyId);
      if (existing) {
        return prev.map((i) =>
          i.varietyId === varietyId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { varietyId, quantity: 1 }];
    });
  };

  const handleUpdateQty = (varietyId: VarietyId, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.varietyId === varietyId
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <main className="relative h-screen w-screen overflow-hidden select-none">
      {/* Full-viewport WebGL honey pour video canvas */}
      <HoneyPourCanvas variety={activeVariety} />

      {/* Top Navigation */}
      <header className="meli-nav">
        <button
          type="button"
          className="meli-logo"
          onClick={() => {
            setActivePanel(null);
            setActiveNav('Home');
          }}
        >
          Meli
        </button>

        <div className="meli-nav-right">
          <nav className="meli-nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                data-active={activeNav === item.label}
                className="meli-nav-link"
                onClick={() => {
                  setActiveNav(item.label);
                  setActivePanel(item.panel);
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="meli-nav-icons">
            <button
              type="button"
              aria-label="Search varieties"
              className="meli-icon-btn"
              onClick={() => setActivePanel('search')}
            >
              <Search
                style={{ width: '1.9rem', height: '1.9rem' }}
                strokeWidth={1.5}
              />
            </button>

            <button
              type="button"
              aria-label="Open shopping bag"
              className="meli-icon-btn"
              onClick={() => {
                setActiveNav('Shop');
                setActivePanel('shop');
              }}
            >
              <ShoppingBag
                style={{ width: '1.9rem', height: '1.9rem' }}
                strokeWidth={1.5}
              />
              {totalItems > 0 && (
                <span className="absolute -right-[0.25rem] -top-[0.15rem] flex h-[1.35rem] min-w-[1.35rem] items-center justify-center rounded-full bg-[#5A3214] px-[0.3rem] text-[0.85rem] font-medium leading-none text-[#FBF2E2] tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Right-hand Product Copy Block */}
      <section className="meli-copy" aria-live="polite">
        <div className="meli-line-mask">
          <div className="meli-line-inner meli-eyebrow" style={getLineStyle(0)}>
            {displayedVariety.eyebrow}
          </div>
        </div>

        <div className="meli-title-mask">
          <h1 className="meli-title">Honey</h1>
        </div>

        <div className="meli-line-mask">
          <div className="meli-line-inner meli-subtitle" style={getLineStyle(1)}>
            {displayedVariety.subtitle}
          </div>
        </div>

        <div className="meli-line-mask">
          <p className="meli-line-inner meli-paragraph" style={getLineStyle(2)}>
            {displayedVariety.paragraph}
          </p>
        </div>

        <button
          type="button"
          className="meli-shop-btn"
          onClick={() => {
            handleAddToCart(activeVariety.id);
            setActiveNav('Shop');
            setActivePanel('shop');
          }}
        >
          Shop now
        </button>
      </section>

      {/* Bottom Pagination Dashes */}
      <nav
        className="meli-pagination"
        aria-label="Honey varieties"
      >
        {HONEY_VARIETIES.map((v, idx) => (
          <button
            key={v.id}
            type="button"
            data-active={activeIndex === idx}
            aria-label={`Select ${v.name} honey`}
            aria-pressed={activeIndex === idx}
            className="meli-dash-btn"
            onClick={() => switchVariety(idx)}
          >
            <span className="meli-dash-label">{v.name}</span>
            <span className="meli-dash-bar" />
          </button>
        ))}
      </nav>

      {/* Bottom-Right Chat Button */}
      <div className="meli-chat-wrap">
        <button
          type="button"
          aria-label="Open Meli tasting desk"
          className="meli-chat-btn"
          onClick={() =>
            setActivePanel((prev) => (prev === 'chat' ? null : 'chat'))
          }
        >
          <MessageCircle
            style={{ width: '2.25rem', height: '2.25rem' }}
            strokeWidth={1.6}
          />
          <span
            className="meli-chat-dot"
            style={{ backgroundColor: activeVariety.accent }}
          />
        </button>
      </div>

      {/* Interactive Drawers */}
      <MeliDrawers
        activePanel={activePanel}
        onClose={() => {
          setActivePanel(null);
          setActiveNav('Home');
        }}
        activeVariety={activeVariety}
        onSelectVariety={switchVariety}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
      />
    </main>
  );
}
