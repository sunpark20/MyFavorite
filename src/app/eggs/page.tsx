import Link from "next/link";
import { getEggsData, formatPrice, formatDate } from "@/lib/data";

export default function EggsPage() {
  const data = getEggsData();
  const sortedItems = [...data.items].sort((a, b) => a.price - b.price);
  const lowestPrice = sortedItems[0].price;
  const highestPrice = sortedItems[sortedItems.length - 1].price;
  const priceDiff = highestPrice - lowestPrice;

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
        <h1 className="text-xl font-bold">계란 30구 가격비교</h1>
      </div>

      {/* Price Cards */}
      <div className="space-y-3">
        {sortedItems.map((item, idx) => {
          const isLowest = idx === 0;
          return (
            <a
              key={item.store}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <div
                className={`bg-[var(--card-bg)] rounded-2xl p-4 shadow-sm border transition-shadow hover:shadow-md ${
                  isLowest
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent-light)]"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {isLowest && (
                  <div className="text-xs font-semibold text-[var(--accent)] mb-2">
                    ★ 최저가
                  </div>
                )}
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-base">{item.store}</span>
                  <span
                    className={`text-xl font-bold ${
                      isLowest
                        ? "text-[var(--accent)]"
                        : "text-[var(--foreground)]"
                    }`}
                  >
                    {formatPrice(item.price)}
                  </span>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-700 pt-2">
                  <p className="text-sm text-[var(--muted)]">{item.name}</p>
                  <p className="text-xs text-[var(--muted)]">
                    {item.grade} · {item.unit}
                  </p>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Price Difference */}
      <div className="mt-4 bg-[var(--accent-light)] rounded-xl p-3 text-center">
        <span className="text-sm text-[var(--accent)]">
          💡 최저↔최고 차이:{" "}
          <strong>{formatPrice(priceDiff)}</strong>
        </span>
      </div>

      {/* Price History (simple text-based chart) */}
      {data.history && data.history.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold mb-3 text-[var(--foreground)]">
            📊 가격 추이 (최근 7일)
          </h2>
          <div className="bg-[var(--card-bg)] rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-[var(--muted)]">
                    <th className="text-left py-1 pr-2">날짜</th>
                    <th className="text-right py-1 px-2">이마트</th>
                    <th className="text-right py-1 px-2">홈플러스</th>
                    <th className="text-right py-1 px-2">롯데마트</th>
                  </tr>
                </thead>
                <tbody>
                  {data.history.map((h) => {
                    const minVal = Math.min(h.emart, h.homeplus, h.lottemart);
                    return (
                      <tr
                        key={h.date}
                        className="border-t border-slate-100 dark:border-slate-700"
                      >
                        <td className="py-1.5 pr-2 text-[var(--muted)]">
                          {h.date.slice(5)}
                        </td>
                        <td
                          className={`text-right py-1.5 px-2 ${
                            h.emart === minVal
                              ? "font-bold text-[var(--accent)]"
                              : ""
                          }`}
                        >
                          {h.emart.toLocaleString()}
                        </td>
                        <td
                          className={`text-right py-1.5 px-2 ${
                            h.homeplus === minVal
                              ? "font-bold text-[var(--accent)]"
                              : ""
                          }`}
                        >
                          {h.homeplus.toLocaleString()}
                        </td>
                        <td
                          className={`text-right py-1.5 px-2 ${
                            h.lottemart === minVal
                              ? "font-bold text-[var(--accent)]"
                              : ""
                          }`}
                        >
                          {h.lottemart.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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
