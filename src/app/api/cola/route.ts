import { NextResponse } from "next/server";
import { getColaData } from "@/lib/data";

export async function GET() {
  const data = getColaData();
  return NextResponse.json(data);
}
