import fs from 'fs';
import path from 'path';

export interface EggItem {
  store: string;
  storeLogo: string;
  name: string;
  price: number;
  unit: string;
  grade: string;
  url: string;
  badge: string | null;
}

export interface EggHistory {
  date: string;
  emart: number;
  homeplus: number;
  lottemart: number;
}

export interface EggsData {
  updatedAt: string;
  items: EggItem[];
  history: EggHistory[];
}

export interface ColaStore {
  store: string;
  price: number;
  event: string | null;
}

export interface ColaProduct {
  name: string;
  size: string;
  type: string;
  stores: ColaStore[];
}

export interface ColaCategory {
  brand: string;
  products: ColaProduct[];
}

export interface ColaData {
  updatedAt: string;
  categories: ColaCategory[];
}

function readJsonFile<T>(filename: string): T {
  const filePath = path.join(process.cwd(), 'data', filename);
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as T;
}

export function getEggsData(): EggsData {
  return readJsonFile<EggsData>('eggs.json');
}

export function getColaData(): ColaData {
  return readJsonFile<ColaData>('cola.json');
}

export function formatPrice(price: number): string {
  return price.toLocaleString('ko-KR') + '원';
}

export function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}
