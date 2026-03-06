/**
 * 대형마트 계란 30구 가격 스크래핑 (Playwright 기반)
 *
 * 대상: 이마트(SSG), 홈플러스, 롯데마트(롯데온)
 *
 * 사용법: npx ts-node scripts/scrape-eggs.ts
 *
 * 주의: Playwright 브라우저가 설치되어 있어야 합니다.
 *   npx playwright install chromium
 */

import * as fs from "fs";
import * as path from "path";

interface EggItem {
  store: string;
  storeLogo: string;
  name: string;
  price: number;
  unit: string;
  grade: string;
  url: string;
  badge: string | null;
}

interface EggHistory {
  date: string;
  emart: number;
  homeplus: number;
  lottemart: number;
}

interface EggsData {
  updatedAt: string;
  items: EggItem[];
  history: EggHistory[];
}

async function scrapeEmart(): Promise<EggItem | null> {
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    await page.setExtraHTTPHeaders({
      "Accept-Language": "ko-KR,ko;q=0.9",
    });

    const searchUrl = "https://emart.ssg.com/search.ssg?query=" + encodeURIComponent("계란 30구");
    await page.goto(searchUrl, { waitUntil: "networkidle", timeout: 30000 });

    // Wait for product list to load
    await page.waitForSelector('[class*="product"], [class*="item"]', { timeout: 10000 }).catch(() => null);

    // Extract first egg product with price
    const result = await page.evaluate(() => {
      const items = document.querySelectorAll('[class*="product"], [class*="item"], .cunit_t232');
      for (const item of items) {
        const nameEl = item.querySelector('[class*="title"], [class*="name"], .cunit_info a');
        const priceEl = item.querySelector('[class*="price"] em, [class*="price"] strong, .ssg_price');

        if (nameEl && priceEl) {
          const name = nameEl.textContent?.trim() || "";
          const priceText = priceEl.textContent?.trim() || "";
          const priceMatch = priceText.replace(/[^0-9]/g, "");

          if (name.includes("30") && name.includes("계란") || name.includes("란")) {
            return {
              name,
              price: parseInt(priceMatch, 10),
            };
          }
        }
      }
      return null;
    });

    await browser.close();

    if (result && result.price > 0) {
      return {
        store: "이마트",
        storeLogo: "emart",
        name: result.name,
        price: result.price,
        unit: "30구",
        grade: "특란",
        url: searchUrl,
        badge: null,
      };
    }
  } catch (err) {
    console.error("이마트 스크래핑 실패:", err instanceof Error ? err.message : err);
  }
  return null;
}

async function scrapeHomeplus(): Promise<EggItem | null> {
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    await page.setExtraHTTPHeaders({
      "Accept-Language": "ko-KR,ko;q=0.9",
    });

    const searchUrl = "https://mfront.homeplus.co.kr/search?keyword=" + encodeURIComponent("계란 30구");
    await page.goto(searchUrl, { waitUntil: "networkidle", timeout: 30000 });

    await page.waitForSelector('[class*="product"], [class*="item"]', { timeout: 10000 }).catch(() => null);

    const result = await page.evaluate(() => {
      const items = document.querySelectorAll('[class*="product"], [class*="item"], li');
      for (const item of items) {
        const nameEl = item.querySelector('[class*="name"], [class*="title"]');
        const priceEl = item.querySelector('[class*="price"] strong, [class*="price"] em, [class*="price"] span');

        if (nameEl && priceEl) {
          const name = nameEl.textContent?.trim() || "";
          const priceText = priceEl.textContent?.trim() || "";
          const priceMatch = priceText.replace(/[^0-9]/g, "");
          const price = parseInt(priceMatch, 10);

          if ((name.includes("30") || name.includes("계란")) && price > 3000 && price < 20000) {
            return { name, price };
          }
        }
      }
      return null;
    });

    await browser.close();

    if (result && result.price > 0) {
      return {
        store: "홈플러스",
        storeLogo: "homeplus",
        name: result.name,
        price: result.price,
        unit: "30구",
        grade: "특란",
        url: searchUrl,
        badge: null,
      };
    }
  } catch (err) {
    console.error("홈플러스 스크래핑 실패:", err instanceof Error ? err.message : err);
  }
  return null;
}

async function scrapeLottemart(): Promise<EggItem | null> {
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    await page.setExtraHTTPHeaders({
      "Accept-Language": "ko-KR,ko;q=0.9",
    });

    const searchUrl = "https://www.lotteon.com/search/search/search.ecn?render=search&platform=pc&q=" + encodeURIComponent("계란 30구");
    await page.goto(searchUrl, { waitUntil: "networkidle", timeout: 30000 });

    await page.waitForSelector('[class*="product"], [class*="item"]', { timeout: 10000 }).catch(() => null);

    const result = await page.evaluate(() => {
      const items = document.querySelectorAll('[class*="product"], [class*="item"], [class*="srchProductItem"]');
      for (const item of items) {
        const nameEl = item.querySelector('[class*="name"], [class*="title"]');
        const priceEl = item.querySelector('[class*="price"] strong, [class*="price"] em');

        if (nameEl && priceEl) {
          const name = nameEl.textContent?.trim() || "";
          const priceText = priceEl.textContent?.trim() || "";
          const priceMatch = priceText.replace(/[^0-9]/g, "");
          const price = parseInt(priceMatch, 10);

          if ((name.includes("30") || name.includes("계란")) && price > 3000 && price < 20000) {
            return { name, price };
          }
        }
      }
      return null;
    });

    await browser.close();

    if (result && result.price > 0) {
      return {
        store: "롯데마트",
        storeLogo: "lottemart",
        name: result.name,
        price: result.price,
        unit: "30구",
        grade: "대란",
        url: searchUrl,
        badge: null,
      };
    }
  } catch (err) {
    console.error("롯데마트 스크래핑 실패:", err instanceof Error ? err.message : err);
  }
  return null;
}

async function scrape(): Promise<void> {
  console.log("🥚 계란 30구 가격 스크래핑 시작...");

  const dataPath = path.join(process.cwd(), "data", "eggs.json");

  // Load existing data
  let existingData: EggsData | null = null;
  try {
    const raw = fs.readFileSync(dataPath, "utf-8");
    existingData = JSON.parse(raw);
  } catch {
    console.log("기존 데이터 없음");
  }

  const results = await Promise.allSettled([
    scrapeEmart(),
    scrapeHomeplus(),
    scrapeLottemart(),
  ]);

  const items: EggItem[] = [];

  for (const result of results) {
    if (result.status === "fulfilled" && result.value) {
      items.push(result.value);
    }
  }

  console.log(`  스크래핑 결과: ${items.length}/3 마트`);

  // If no results, keep existing data
  if (items.length === 0 && existingData) {
    console.log("⚠️ 스크래핑 결과 없음, 기존 데이터 유지");
    return;
  }

  // Fill missing stores from existing data
  if (existingData) {
    const scrapedStores = new Set(items.map((i) => i.store));
    for (const existing of existingData.items) {
      if (!scrapedStores.has(existing.store)) {
        console.log(`  ⚠️ ${existing.store} 스크래핑 실패, 기존 데이터 사용`);
        items.push(existing);
      }
    }
  }

  // Sort by price and assign badges
  items.sort((a, b) => a.price - b.price);
  items.forEach((item, idx) => {
    item.badge = idx === 0 ? "최저가" : null;
  });

  // Update history
  const today = new Date().toISOString().slice(0, 10);
  const history = existingData?.history || [];

  const emartItem = items.find((i) => i.store === "이마트");
  const homeplusItem = items.find((i) => i.store === "홈플러스");
  const lottemartItem = items.find((i) => i.store === "롯데마트");

  // Only add to history if we have data and it's a new date
  if (emartItem && homeplusItem && lottemartItem) {
    const lastEntry = history[history.length - 1];
    if (!lastEntry || lastEntry.date !== today) {
      history.push({
        date: today,
        emart: emartItem.price,
        homeplus: homeplusItem.price,
        lottemart: lottemartItem.price,
      });
    }
  }

  // Keep only last 30 days
  const trimmedHistory = history.slice(-30);

  const newData: EggsData = {
    updatedAt: new Date().toISOString(),
    items,
    history: trimmedHistory,
  };

  fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2), "utf-8");
  console.log(`✅ eggs.json 업데이트 완료`);
}

scrape().catch(console.error);
