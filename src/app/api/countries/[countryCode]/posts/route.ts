export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { placePost } from "@/lib/geo/placePost";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ countryCode: string }> }
) {
  try {
    const code = (await params).countryCode.toUpperCase();

    if (code !== "ALL" && !/^[A-Z]{2}$/.test(code)) {
      return NextResponse.json({ error: "Invalid Country Code" }, { status: 400 });
    }

    const filter = code !== "ALL" ? { country: code } : {};
    const limit = Math.min(Number(request.nextUrl.searchParams.get("limit")) || 20, 100);

    const client = await clientPromise;
    const db = client.db("TDP-Posts-Database");

    const posts = await db
      .collection("posts")
      .find(filter)
      .sort({ published_at: -1 }) // newest first
      .limit(limit)
      .toArray();

    // Attach a stable lat/lon inside the post's country.
    // Long term, compute this once at ingest and store it on the document instead.
    const withLocation = posts.map((post) => ({
      ...post,
      location: post.location ?? placePost(post.id ?? String(post._id), post.country ?? []),
    }));

    return NextResponse.json(withLocation);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}