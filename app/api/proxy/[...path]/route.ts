import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE_URL = process.env.BACKEND_BASE_URL || 'http://localhost:5000';

async function proxy(request: NextRequest, { params }: { params: { path: Promise<string[]> } }) {
  const path = await params.path;
  const url = `${BACKEND_BASE_URL}/${path.join('/')}${request.nextUrl.search}`;

  const init: RequestInit = {
    method: request.method,
    headers: request.headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text(),
  };

  const res = await fetch(url, init);
  const body = await res.arrayBuffer();
  const responseHeaders = new Headers(res.headers);
  responseHeaders.set('x-proxy', 'true');

  return new Response(body, {
    status: res.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
export const PATCH = proxy;
export const OPTIONS = proxy;
