import Link from "next/link";
import { getEggsData, getColaData, formatPrice } from "@/lib/data";

export default function Home() {
  const eggs = getEggsData();
  const cola = getColaData();

  const lowestEgg = Math.min(...eggs.items.map((i) => i.price));
  const allColaPrices = cola.categories.flatMap((c) =>
    c.products.flatMap((p) => p.stores.map((s) => s.price))
  );
  const lowestCola = Math.min(...allColaPrices);

  const updatedDate = new Date(eggs.updatedAt);
  const dateStr = `${updatedDate.getMonth() + 1}/${updatedDate.getDate()}`;

  return (
    <main className="px-4 py-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-[var(--foreground)]">
          MyFavorite
        </h1>
        <p className="text-[var(--muted)] text-sm mt-1">가격비교</p>
      </div>

      {/* Category Cards - mobile: stack, PC: grid */}
      <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-6">
        {/* 계란 */}
        <Link href="/eggs" className="block">
          <div className="bg-[var(--card-bg)] rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow active:scale-[0.98] transition-transform">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-3xl">🥚</span>
              <div>
                <h2 className="text-lg font-bold">계란 30구</h2>
                <p className="text-sm text-[var(--muted)]">3대 마트 비교</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                {eggs.items.map((item) => (
                  <div
                    key={item.store}
                    className="flex items-center gap-2 text-sm"
                  >
                    <span className="text-[var(--muted)] w-16">
                      {item.store}
                    </span>
                    <span
                      className={
                        item.badge
                          ? "font-bold text-[var(--accent)]"
                          : "text-[var(--foreground)]"
                      }
                    >
                      {formatPrice(item.price)}
                    </span>
                    {item.badge && (
                      <span className="text-xs bg-[var(--accent-light)] text-[var(--accent)] px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--muted)]">최저</p>
                <p className="text-xl font-bold text-[var(--accent)]">
                  {formatPrice(lowestEgg)}
                </p>
              </div>
            </div>
          </div>
        </Link>

        {/* 콜라 */}
        <Link href="/cola" className="block">
          <div className="bg-[var(--card-bg)] rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow active:scale-[0.98] transition-transform">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-3xl">🥤</span>
              <div>
                <h2 className="text-lg font-bold">콜라</h2>
                <p className="text-sm text-[var(--muted)]">3대 편의점 비교</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                {["CU", "GS25", "세븐일레븐"].map((store) => {
                  const prices = cola.categories.flatMap((c) =>
                    c.products.flatMap((p) =>
                      p.stores
                        .filter((s) => s.store === store)
                        .map((s) => s.price)
                    )
                  );
                  const minPrice = Math.min(...prices);
                  return (
                    <div
                      key={store}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span className="text-[var(--muted)] w-20">{store}</span>
                      <span className="text-[var(--foreground)]">
                        {formatPrice(minPrice)}~
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--muted)]">최저</p>
                <p className="text-xl font-bold text-[var(--accent)]">
                  {formatPrice(lowestCola)}
                </p>
              </div>
            </div>
          </div>
        </Link>

        {/* 삼겹살 (준비중) */}
        <div className="bg-[var(--card-bg)] rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700 opacity-50">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🥩</span>
            <div>
              <h2 className="text-lg font-bold">삼겹살</h2>
              <p className="text-sm text-[var(--muted)]">준비중</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-8 text-xs text-[var(--muted)]">
        마지막 업데이트: {dateStr}
      </div>
    </main>
  );
}
