"use client";

/**
 * Catalogue number field for a product row.
 *
 * It stays an ordinary text box — a catalogue number that is not in the CRM can
 * still be typed — but as you type it offers matching catalogue entries with
 * their picture, name, specification, pack and list price, so the right item is
 * recognisable at a glance. Picking one fills the rest of the row. An entry
 * nobody has priced yet says so rather than showing a zero.
 *
 * The panel is positioned against the viewport rather than the cell, because the
 * product table scrolls sideways and would otherwise clip it.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProductImage } from "@/components/ui/product-image";

export type PickerOption = {
  sku: string;
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  specification: string;
  hsCode: string;
  category: string;
  pack: number;
  /** null when nobody has priced this catalogue number yet. */
  price: number | null;
  image: string | null;
  inStock: boolean;
};

const PANEL_MIN_WIDTH = 460;
const MAX_RESULTS = 60;

export function ProductPicker({
  value,
  options,
  disabled = false,
  picked = false,
  inputClassName,
  onChange,
  onPick,
}: {
  value: string;
  options: PickerOption[];
  disabled?: boolean;
  /**
   * The row already holds a catalogue entry. The suggestion panel then stays
   * shut — there is nothing left to choose — and comes back by itself as soon
   * as the catalogue number is cleared or edited, which unlinks the row.
   */
  picked?: boolean;
  inputClassName?: string;
  onChange: (value: string) => void;
  onPick: (option: PickerOption) => void;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [anchor, setAnchor] = useState<{ top: number; left: number; width: number } | null>(null);

  const matches = useMemo(() => {
    const query = value.trim().toLowerCase();
    const pool = query
      ? options.filter(
          (option) =>
            option.sku.toLowerCase().includes(query) ||
            option.productName.toLowerCase().includes(query) ||
            option.specification.toLowerCase().includes(query),
        )
      : options;
    // An exact catalogue-number match is what the seller usually wants first.
    return [...pool]
      .sort((a, b) => {
        const aExact = a.sku.toLowerCase().startsWith(query) ? 0 : 1;
        const bExact = b.sku.toLowerCase().startsWith(query) ? 0 : 1;
        return aExact - bExact;
      })
      .slice(0, MAX_RESULTS);
  }, [options, value]);

  /** Measures the input so the panel can hang off it, flipping up near the fold. */
  const place = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    const rect = input.getBoundingClientRect();
    const width = Math.max(rect.width, PANEL_MIN_WIDTH);
    const left = Math.min(rect.left, window.innerWidth - width - 12);
    setAnchor({ top: rect.bottom + 4, left: Math.max(12, left), width });
  }, []);

  // Picking an entry (or typing one in full) settles the row: shut the panel.
  useEffect(() => {
    if (picked) setOpen(false);
  }, [picked]);

  useEffect(() => {
    if (!open) return;
    place();
    const close = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  useEffect(() => {
    setHighlight(0);
  }, [value]);

  useEffect(() => {
    listRef.current?.children[highlight]?.scrollIntoView({ block: "nearest" });
  }, [highlight]);

  const choose = (option: PickerOption) => {
    onPick(option);
    setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open && !picked && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((current) => Math.min(current + 1, matches.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter" && matches[highlight]) {
      event.preventDefault();
      choose(matches[highlight]);
    }
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <input
        className={inputClassName}
        ref={inputRef}
        value={value}
        disabled={disabled}
        autoComplete="off"
        placeholder="Cat. no."
        onFocus={() => {
          if (!picked) setOpen(true);
        }}
        onChange={(event) => {
          onChange(event.target.value);
          // Editing the text unlinks the row, so the suggestions belong again.
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />

      {open && !disabled && !picked && anchor ? (
        <div
          className="fixed z-[200] max-h-[340px] overflow-y-auto overscroll-contain rounded-lg border border-[#cbd6e2] bg-white shadow-[0_12px_32px_rgba(33,51,67,0.18)]"
          style={{ top: anchor.top, left: anchor.left, width: anchor.width }}
        >
          {matches.length ? (
            <ul ref={listRef}>
              {matches.map((option, index) => (
                <li key={option.variantId}>
                  <button
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left ${
                      index === highlight ? "bg-[#eef6f6]" : "hover:bg-[#f7f9fb]"
                    }`}
                    type="button"
                    onMouseEnter={() => setHighlight(index)}
                    onClick={() => choose(option)}
                  >
                    <ProductImage className="h-11 w-11" src={option.image} alt={option.productName} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <b className="text-sm text-[#213343]">{option.sku}</b>
                        {!option.inStock ? (
                          <span className="rounded-full bg-[#fff1f0] px-1.5 text-[10px] font-semibold text-[#b42318]">
                            Out of stock
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate text-xs text-[#516f90]">
                        {option.productName}
                      </span>
                      {option.specification ? (
                        <span className="block truncate text-[11px] text-[#8a9bab]">
                          {option.specification}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-right text-[11px] text-[#516f90]">
                      {option.pack ? (
                        <span className="block">Pack of {option.pack}</span>
                      ) : null}
                      {option.price === null ? (
                        // The catalogue is priced inside the CRM, and a blank
                        // price must never look like a real 0.00 on a quotation.
                        <span className="block font-semibold text-[#b26a00]">
                          Price not set
                        </span>
                      ) : (
                        <span className="block font-semibold text-[#213343]">
                          {option.price.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-4 text-center text-xs text-[#516f90]">
              Nothing in the catalogue matches “{value}”. You can still type the catalogue number in
              by hand.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
