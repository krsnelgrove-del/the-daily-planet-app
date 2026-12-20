export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ countryCode: string }> }
) {
  try {
    const code = (await params).countryCode.toUpperCase();

    if (!/^[A-Z]{2}$/.test(code)) {
      return NextResponse.json({ error: "Invalid Country Code" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("TDPCluster");

    const filter = { countries: code };
    const posts = await db.collection("posts").find(filter).toArray();

    console.log(`Query ${JSON.stringify(filter)} returned ${posts.length} posts`);

    return NextResponse.json(posts);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}