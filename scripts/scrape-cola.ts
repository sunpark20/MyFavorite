/**
 * 편의점 콜라 가격 스크래핑 (pyony.com 기반)
 *
 * pyony.com은 한국 편의점(CU, GS25, 세븐일레븐 등)의
 * 행사/가격 정보를 집계하는 사이트입니다.
 *
 * 사용법: npx ts-node scripts/scrape-cola.ts
 */

import axios from "axios";
import * as cheerio from "cheerio";
import * as fs from "fs";
import * as path from "path";

interface StorePrice {
  store: string;
  price: number;
  event: string | null;
}

interface Product {
  name: string;
  size: string;
  type: string;
  stores: StorePrice[];
}

interface Category {
  brand: string;
  products: Product[];
}

interface ColaData {
  updatedAt: string;
  categories: Category[];
}

const BRANDS = ["CU", "GS25", "세븐일레븐"] as const;
const BRAND_SLUGS: Record<string, string> = {
  CU: "cu",
  GS25: "gs25",
  세븐일레븐: "seven",
};

// Search keywords for products
const SEARCH_ITEMS = [
  { brand: "코카콜라", keywords: ["코카콜라"], excludes: ["제로"] },
  { brand: "코카콜라", keywords: ["코카콜라 제로", "코카콜라제로"], excludes: [] },
  { brand: "펩시콜라", keywords: ["펩시콜라", "펩시 콜라"], excludes: ["제로"] },
  { brand: "펩시콜라", keywords: ["펩시 제로", "펩시제로"], excludes: [] },
];

async function searchPyony(
  brandSlug: string,
  keyword: string
): Promise<
  Array<{ name: string; price: number; event: string | null }>
> {
  const url = `https://pyony.com/search/?q=${encodeURIComponent(keyword)}&brand=${brandSlug}`;

  try {
    const { data: html } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15",
        "Accept-Language": "ko-KR,ko;q=0.9",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(html);
    const results: Array<{ name: string; price: number; event: string | null }> = [];

    // Parse product cards from pyony.com search results
    $(".product-card, .card, [class*=product]").each((_, el) => {
      const name = $(el).find(".product-name, .card-title, h3, h4").first().text().trim();
      const priceText = $(el).find(".product-price, .price, [class*=price]").first().text().trim();
      const eventText = $(el).find(".badge, .event, [class*=event], [class*=promotion]").first().text().trim();

      const priceMatch = priceText.match(/[\d,]+/);
      if (name && priceMatch) {
        const price = parseInt(priceMatch[0].replace(/,/g, ""), 10);
        if (price > 0 && price < 10000) {
          results.push({
            name,
            price,
            event: eventText || null,
          });
        }
      }
    });

    return results;
  } catch (err) {
    console.error(`Failed to scrape pyony.com for ${brandSlug}/${keyword}:`, err instanceof Error ? err.message : err);
    return [];
  }
}

function matchProduct(
  name: string,
  size: string
): boolean {
  const normalized = name.toLowerCase();
  return normalized.includes(size.toLowerCase());
}

async function scrape(): Promise<void> {
  console.log("🥤 콜라 가격 스크래핑 시작...");

  const dataPath = path.join(process.cwd(), "data", "cola.json");

  // Load existing data as fallback
  let existingData: ColaData | null = null;
  try {
    const raw = fs.readFileSync(dataPath, "utf-8");
    existingData = JSON.parse(raw);
  } catch {
    console.log("기존 데이터 없음, 새로 생성합니다.");
  }

  const categories: Category[] = [];
  const brandMap = new Map<string, Product[]>();

  for (const item of SEARCH_ITEMS) {
    if (!brandMap.has(item.brand)) {
      brandMap.set(item.brand, []);
    }
  }

  for (const store of BRANDS) {
    const slug = BRAND_SLUGS[store];
    console.log(`  📍 ${store} 검색 중...`);

    for (const item of SEARCH_ITEMS) {
      for (const keyword of item.keywords) {
        const results = await searchPyony(slug, keyword);
        console.log(`    "${keyword}" → ${results.length}개 결과`);

        for (const result of results) {
          // Check for 355ml can or 500ml PET
          let size = "";
          let type = "";
          if (result.name.includes("355") || result.name.includes("캔")) {
            size = "355ml";
            type = "캔";
          } else if (result.name.includes("500")) {
            size = "500ml";
            type = "PET";
          } else {
            continue; // Skip other sizes
          }

          // Check excludes
          if (item.excludes.length > 0) {
            const hasExcluded = item.excludes.some((ex) =>
              result.name.includes(ex)
            );
            if (hasExcluded) continue;
          }

          const products = brandMap.get(item.brand)!;
          const productName = `${keyword} ${type} ${size}`;

          let product = products.find(
            (p) => p.size === size && p.name.includes(keyword.split(" ")[0])
          );

          if (!product) {
            product = {
              name: productName,
              size,
              type,
              stores: [],
            };
            products.push(product);
          }

          // Add store price if not already present
          if (!product.stores.find((s) => s.store === store)) {
            product.stores.push({
              store,
              price: result.price,
              event: result.event,
            });
          }
        }

        // Rate limit: be polite to pyony.com
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }
  }

  // Build categories
  for (const [brand, products] of brandMap) {
    if (products.length > 0) {
      categories.push({ brand, products });
    }
  }

  // If scraping returned no results, keep existing data
  if (categories.length === 0 && existingData) {
    console.log("⚠️ 스크래핑 결과 없음, 기존 데이터 유지");
    return;
  }

  const newData: ColaData = {
    updatedAt: new Date().toISOString(),
    categories: categories.length > 0 ? categories : (existingData?.categories || []),
  };

  fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2), "utf-8");
  console.log(`✅ cola.json 업데이트 완료 (${categories.length}개 브랜드)`);
}

scrape().catch(console.error);
