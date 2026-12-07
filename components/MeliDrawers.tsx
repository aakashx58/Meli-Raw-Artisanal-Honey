'use client';

import { useState } from 'react';
import { Minus, Plus, Search, ShoppingBag, X, Check } from 'lucide-react';
import { HONEY_VARIETIES, HoneyVariety, VarietyId } from '@/lib/varieties';

export type ActivePanel =
  | null
  | 'shop'
  | 'search'
  | 'hives'
  | 'recipes'
  | 'about'
  | 'chat';

export interface CartItem {
  varietyId: VarietyId;
  quantity: number;
}

interface MeliDrawersProps {
  activePanel: ActivePanel;
  onClose: () => void;
  activeVariety: HoneyVariety;
  onSelectVariety: (index: number) => void;
  cart: CartItem[];
  onAddToCart: (varietyId: VarietyId) => void;
  onUpdateQty: (varietyId: VarietyId, delta: number) => void;
}

export default function MeliDrawers({
  activePanel,
  onClose,
  activeVariety,
  onSelectVariety,
  cart,
  onAddToCart,
  onUpdateQty,
}: MeliDrawersProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [chatSent, setChatSent] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!activePanel) return null;

  const subtotal = cart.reduce((sum, item) => {
    const v = HONEY_VARIETIES.find((x) => x.id === item.varietyId);
    return sum + (v ? v.price * item.quantity : 0);
  }, 0);

  const filteredVarieties = HONEY_VARIETIES.filter((v) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      v.name.toLowerCase().includes(q) ||
      v.notes.toLowerCase().includes(q) ||
      v.pairing.toLowerCase().includes(q) ||
      v.paragraph.toLowerCase().includes(q)
    );
  });

  if (activePanel === 'chat') {
    return (
      <div
        className="fixed bottom-24 right-6 z-40 w-[340px] max-w-[calc(100vw-32px)] rounded-2xl border border-[#3B2412]/15 bg-[#FBF2E2] p-5 text-[#3B2412] shadow-2xl"
        role="dialog"
        aria-label="Meli Concierge"
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: activeVariety.accent }}
            />
            <h2 className="font-serif-meli text-2xl leading-none">
              Meli Tasting Desk
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tasting desk"
            className="rounded-full p-1.5 text-[#3B2412]/70 transition-colors hover:bg-[#3B2412]/10 hover:text-[#3B2412]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <p className="mb-3 text-[13px] leading-relaxed text-[#6B5646]">
          Currently viewing <strong className="font-medium text-[#3B2412]">{activeVariety.name}</strong> ({activeVariety.notes}).
        </p>

        <div className="mb-4 rounded-xl bg-[#F2E8D8] p-3 text-[12px] leading-relaxed text-[#3B2412]">
          <div className="mb-1 font-semibold uppercase tracking-wider text-[#6B5646]">
            Suggested Pairing
          </div>
          <div>{activeVariety.pairing}</div>
        </div>

        {chatSent ? (
          <div className="rounded-xl border border-[#3B2412]/15 bg-white/60 p-3 text-[13px] text-[#3B2412]">
            Thank you. Our apiary team will reply to your note shortly.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatMessage.trim()) return;
              setChatSent(true);
              setChatMessage('');
            }}
            className="space-y-2.5"
          >
            <textarea
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              rows={2}
              placeholder="Ask about harvests, gifting, or pairings..."
              className="w-full resize-none rounded-xl border border-[#3B2412]/20 bg-white/70 px-3 py-2 text-[13px] text-[#3B2412] placeholder-[#6B5646]/70 focus:border-[#5A3214] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#5A3214] py-2.5 text-[13px] font-medium text-[#FBF2E2] transition-opacity hover:opacity-90"
            >
              Send note
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#3B2412]/25 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex h-full w-[440px] max-w-full flex-col justify-between overflow-y-auto border-l border-[#3B2412]/10 bg-[#FBF2E2] p-7 text-[#3B2412] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="mb-6 flex items-center justify-between border-b border-[#3B2412]/10 pb-4">
            <h2 className="font-serif-meli text-3xl leading-none">
              {activePanel === 'shop' && 'Shop & Bag'}
              {activePanel === 'search' && 'Explore Varieties'}
              {activePanel === 'hives' && 'Our Hives'}
              {activePanel === 'recipes' && 'Table Pairings'}
              {activePanel === 'about' && 'Slow by Nature'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="rounded-full p-2 text-[#3B2412]/70 transition-colors hover:bg-[#3B2412]/10 hover:text-[#3B2412]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {activePanel === 'search' && (
            <div className="space-y-4">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5646]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Wildflower, Acacia, Buckwheat, pairings..."
                  className="w-full rounded-full border border-[#3B2412]/20 bg-white/75 py-2.5 pl-10 pr-4 text-[14px] text-[#3B2412] placeholder-[#6B5646]/70 focus:border-[#5A3214] focus:outline-none"
                />
              </div>

              <div className="space-y-3 pt-2">
                {filteredVarieties.map((v) => {
                  const idx = HONEY_VARIETIES.findIndex((x) => x.id === v.id);
                  const isCurrent = v.id === activeVariety.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        onSelectVariety(idx);
                        onClose();
                      }}
                      className="flex w-full items-start justify-between rounded-2xl border border-[#3B2412]/12 bg-[#F2E8D8]/60 p-4 text-left transition-colors hover:bg-[#F2E8D8]"
                    >
                      <div className="pr-3">
                        <div className="mb-1 flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: v.accent }}
                          />
                          <span className="text-[15px] font-medium text-[#3B2412]">
                            {v.name}
                          </span>
                          {isCurrent && (
                            <span className="text-[11px] uppercase tracking-wider text-[#6B5646]">
                              · Active
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-[#6B5646]">{v.notes}</p>
                      </div>
                      <span className="text-[14px] font-medium tabular-nums text-[#3B2412]">
                        ${v.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activePanel === 'shop' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B5646]">
                  Single-Origin Hexagonal Jars ({activeVariety.weight})
                </div>
                {HONEY_VARIETIES.map((v, idx) => {
                  const isSelected = v.id === activeVariety.id;
                  return (
                    <div
                      key={v.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        isSelected
                          ? 'border-[#5A3214] bg-[#F2E8D8]'
                          : 'border-[#3B2412]/12 bg-white/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectVariety(idx)}
                          className="text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: v.accent }}
                            />
                            <span className="text-[16px] font-medium text-[#3B2412]">
                              Raw {v.name}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] text-[#6B5646]">
                            {v.notes}
                          </p>
                        </button>
                        <div className="text-right">
                          <div className="text-[15px] font-medium tabular-nums">
                            ${v.price}
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddToCart(v.id)}
                            className="mt-2 rounded-full bg-[#5A3214] px-3.5 py-1.5 text-[12px] font-medium text-[#FBF2E2] transition-opacity hover:opacity-90"
                          >
                            Add jar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#3B2412]/12 pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.15em] text-[#6B5646]">
                    Your Bag
                  </span>
                  <ShoppingBag className="h-4 w-4 text-[#6B5646]" strokeWidth={1.5} />
                </div>

                {cart.length === 0 ? (
                  <p className="text-[14px] text-[#6B5646]">
                    Your bag is empty. Select a jar above to add it.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {cart.map((item) => {
                      const v = HONEY_VARIETIES.find(
                        (x) => x.id === item.varietyId
                      );
                      if (!v) return null;
                      return (
                        <div
                          key={item.varietyId}
                          className="flex items-center justify-between rounded-xl bg-white/60 px-3.5 py-2.5"
                        >
                          <div>
                            <div className="text-[14px] font-medium">
                              Raw {v.name}
                            </div>
                            <div className="text-[12px] text-[#6B5646] tabular-nums">
                              ${v.price} · {v.weight}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Decrease ${v.name} quantity`}
                              onClick={() => onUpdateQty(v.id, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3B2412]/20 hover:bg-[#3B2412]/10"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-5 text-center text-[13px] font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${v.name} quantity`}
                              onClick={() => onUpdateQty(v.id, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3B2412]/20 hover:bg-[#3B2412]/10"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activePanel === 'hives' && (
            <div className="space-y-5 text-[14px] leading-relaxed text-[#6B5646]">
              <p>
                Every Meli jar begins in low-intervention apiaries tucked into
                wildflower meadows, spring acacia ridges, and late-summer
                buckwheat fields.
              </p>
              {HONEY_VARIETIES.map((v, idx) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-[#3B2412]/10 bg-[#F2E8D8]/70 p-4"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-medium text-[#3B2412]">
                      {v.name} Harvest
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectVariety(idx);
                        onClose();
                      }}
                      className="text-[12px] font-medium text-[#5A3214] underline underline-offset-4"
                    >
                      Preview jar
                    </button>
                  </div>
                  <p className="text-[13px]">{v.origin}</p>
                </div>
              ))}
            </div>
          )}

          {activePanel === 'recipes' && (
            <div className="space-y-4 text-[14px] leading-relaxed text-[#6B5646]">
              {HONEY_VARIETIES.map((v, idx) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-[#3B2412]/10 bg-white/55 p-4"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[15px] font-medium text-[#3B2412]">
                      With Raw {v.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectVariety(idx);
                        onClose();
                      }}
                      className="text-[12px] font-medium text-[#5A3214] underline underline-offset-4"
                    >
                      Switch to {v.name}
                    </button>
                  </div>
                  <p className="text-[13px]">{v.pairing}</p>
                </div>
              ))}
            </div>
          )}

          {activePanel === 'about' && (
            <div className="space-y-4 text-[14px] leading-relaxed text-[#6B5646]">
              <p>
                Meli is raw honey left unfiltered and unheated—never blended,
                never rushed. We harvest once each bloom peaks, letting pollen,
                enzymes, and delicate aromatics remain intact from comb to
                hexagonal glass.
              </p>
              <p>
                Use the three dashes at the bottom of the screen—or your left and
                right arrow keys—to explore Wildflower, Acacia, and Buckwheat.
              </p>
            </div>
          )}
        </div>

        {activePanel === 'shop' && cart.length > 0 && (
          <div className="mt-6 border-t border-[#3B2412]/12 pt-4">
            <div className="mb-3 flex items-center justify-between text-[15px]">
              <span className="text-[#6B5646]">Subtotal</span>
              <span className="font-semibold tabular-nums">${subtotal}.00</span>
            </div>
            {orderPlaced ? (
              <div className="flex items-center justify-center gap-2 rounded-full bg-[#3B2412] py-3 text-[14px] font-medium text-[#FBF2E2]">
                <Check className="h-4 w-4" />
                Order reserved — thank you
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOrderPlaced(true)}
                className="w-full rounded-full bg-[#5A3214] py-3 text-[14px] font-medium text-[#FBF2E2] transition-opacity hover:opacity-90"
              >
                Checkout · ${subtotal}.00
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
