import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ countryCode: string }>}
) {
  try {
    console.log("Getting posts from db");

    const client = await clientPromise;
    const db = client.db("TDPCluster");


    const code = (await params).countryCode.toUpperCase();
    if(!/^[A-Z]{2}%/.test(code)) {
        return NextResponse.json({ error: "Invalid Country Code"}, { status: 400 })
    }

    const { searchParams } = new URL(request.url);
    const filter = { countries: code };
    

    const posts = await db
      .collection("posts")
      .find(filter)
      .toArray();

      if(posts.length > 0)
        console.log(`Response from db for query: ${filter}. API Endpoint: ${searchParams}. Status: OK}`)
      
      return NextResponse.json(posts);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}


