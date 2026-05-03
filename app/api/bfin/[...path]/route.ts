import { NextRequest, NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";

async function handle(request: NextRequest, method: string) {
  const API_BASE = process.env.BFIN_API_URL;
  if (!API_BASE) {
    return NextResponse.json(
      { error: "Missing BFIN_API_URL environment variable" },
      { status: 500 }
    );
  }

  const tokenRes = await auth0.getAccessToken();
  const accessToken = tokenRes?.token;

  const path = request.nextUrl.pathname.replace("/api/bfin", "");
  const search = request.nextUrl.search;
  const url = `${API_BASE}${path}${search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("cookie");
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const body = ["GET", "HEAD", "OPTIONS"].includes(method)
    ? undefined
    : await request.blob();

  const upstream = await fetch(url, {
    method,
    headers,
    body,
  });

  const response = new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: upstream.headers,
  });

  return response;
}

export const GET = (req: NextRequest) => handle(req, "GET");
export const POST = (req: NextRequest) => handle(req, "POST");
export const PUT = (req: NextRequest) => handle(req, "PUT");
export const PATCH = (req: NextRequest) => handle(req, "PATCH");
export const DELETE = (req: NextRequest) => handle(req, "DELETE");
