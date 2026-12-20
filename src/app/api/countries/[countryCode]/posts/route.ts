export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ countryCode: string }> }
) {
  try {
    const code = (await params).countryCode.toUpperCase();
    const filter = (code != "ALL") ? { country: code } : {} ;

  if(code != "ALL") {
    if (!/^[A-Z]{2}$/.test(code)) {
      return NextResponse.json({ error: "Invalid Country Code" }, { status: 400 });
    }
  }

    const limit = Math.min(Number(request.nextUrl.searchParams.get("limit")) || 20, 100);

    const client = await clientPromise;
    const db = client.db("TDP-Posts-Database");

    const posts = await db
      .collection("posts")
      .find(filter)
      .sort({ published_at: -1 }) // newest first
      .limit(limit)
      .toArray();

    console.log(`Query ${JSON.stringify(filter)} returned ${posts.length} posts`);

    return NextResponse.json(posts);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}