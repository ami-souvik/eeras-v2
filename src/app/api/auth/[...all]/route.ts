import { NextRequest, NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json(
      { error: "Database is not configured for Better Auth." },
      { status: 503 }
    );
  }
  const handler = toNextJsHandler(auth);
  return handler.GET(req);
}

export async function POST(req: NextRequest) {
  const auth = getAuth();
  if (!auth) {
    return NextResponse.json(
      { error: "Database is not configured for Better Auth." },
      { status: 503 }
    );
  }
  const handler = toNextJsHandler(auth);
  return handler.POST(req);
}
