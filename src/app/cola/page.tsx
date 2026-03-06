"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import type { ColaData } from "@/lib/data";

function formatPrice(price: number): string {
  return price.toLocaleString("ko-KR") + "원";
}

function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}

export default function ColaPage() {
  const [data, setData] = useState<ColaData | null>(null);
  const [activeBrand, setActiveBrand] = useState(0);

  useEffect(() => {
    fetch("/api/cola")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <main className="px-4 py-6">
        <div className="text-center py-20 text-[var(--muted)]">
          로딩중...
        </div>
      </main>
    );
  }

  const category = data.categories[activeBrand];
  const stores = ["CU", "GS25", "세븐일레븐"];

  // Collect all events
  const events = category.products.flatMap((p) =>
    p.stores
      .filter((s) => s.event)
      .map((s) => ({ store: s.store, product: p.name, event: s.event! }))
  );

  return (
    <main className="px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/"
          className="text-[var(--accent)] hover:text-[var(--accent)] text-lg"
        >
          ←
        </Link>
        <h1 className="text-xl font-bold">콜라 가격비교</h1>
      </div>

      {/* Brand Tabs */}
      <div className="flex gap-2 mb-6">
        {data.categories.map((cat, idx) => (
          <button
            key={cat.brand}
            onClick={() => setActiveBrand(idx)}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors ${
              activeBrand === idx
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--card-bg)] text-[var(--muted)] border border-slate-200 dark:border-slate-700"
            }`}
          >
            {cat.brand}
          </button>
        ))}
      </div>

      {/* Product Comparison Tables */}
      <div className="space-y-4">
        {category.products.map((product) => {
          const prices = product.stores.map((s) => s.price);
          const minPrice = Math.min(...prices);

          return (
            <div
              key={product.name}
              className="bg-[var(--card-bg)] rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700"
            >
              <h3 className="text-sm font-semibold mb-3 text-[var(--foreground)]">
                {product.name}
              </h3>

              {/* 3-column comparison */}
              <div className="grid grid-cols-3 gap-2">
                {stores.map((storeName) => {
                  const storeData = product.stores.find(
                    (s) => s.store === storeName
                  );
                  if (!storeData) return null;
                  const isLowest = storeData.price === minPrice;

                  return (
                    <div
                      key={storeName}
                      className={`text-center p-3 rounded-xl ${
                        isLowest
                          ? "bg-[var(--accent-light)] ring-1 ring-[var(--accent)]"
                          : "bg-slate-50 dark:bg-slate-800"
                      }`}
                    >
                      <div className="text-xs text-[var(--muted)] mb-1">
                        {storeName}
                      </div>
                      <div
                        className={`text-sm font-bold ${
                          isLowest
                            ? "text-[var(--accent)]"
                            : "text-[var(--foreground)]"
                        }`}
                      >
                        {formatPrice(storeData.price)}
                      </div>
                      {storeData.event && (
                        <div className="mt-1">
                          <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-semibold">
                            {storeData.event}
                          </span>
                        </div>
                      )}
                      {isLowest && !storeData.event && (
                        <div className="text-[10px] text-[var(--accent)] mt-1">
                          ★최저
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Events Summary */}
      {events.length > 0 && (
        <div className="mt-6 bg-[var(--card-bg)] rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-semibold mb-2">🏷️ 행사 정보</h3>
          <div className="space-y-1">
            {events.map((e, idx) => (
              <div key={idx} className="text-sm text-[var(--muted)]">
                • {e.store}: {e.product}{" "}
                <span className="text-red-500 font-semibold">{e.event}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center mt-6 text-xs text-[var(--muted)]">
        업데이트: {formatDate(data.updatedAt)}
      </div>
    </main>
  );
}
