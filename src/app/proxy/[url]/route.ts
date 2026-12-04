import { NextResponse } from "next/server";

export async function GET(_: Request, { params }: { params: Promise<{ url: string }> }) {
  const { url } = await params;
  const response = await fetch(url);

  const buffer = await response.arrayBuffer();

  const headers = new Headers();

  // *** AGGIUNTA FONDAMENTALE PER IL PROXY ***
  // Permette al browser di accedere alla risorsa proxyzzata.
  headers.append("Access-Control-Allow-Origin", "*");
  
  const contentType = response.headers.get("Content-Type");
  if (contentType) headers.append("Content-Type", contentType);

  const contentLength = response.headers.get("Content-Length");
  if (contentLength) headers.append("Content-Length", buffer.byteLength.toString());

  const cacheControl = response.headers.get("Cache-Control");
  if (cacheControl) headers.append("Cache-Control", cacheControl);
  const lastModified = response.headers.get("Last-Modified");
  if (lastModified) headers.append("Last-Modified", lastModified);

  const eTag = response.headers.get("ETag");
  if (eTag) headers.append("ETag", eTag);

  /* console.log("processed", url); */
  return new NextResponse(buffer, {
    status: response.status,
    headers: headers,
  });
}
