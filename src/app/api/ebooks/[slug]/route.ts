import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { getCurrentUserFromCookies } from "@/lib/auth";
import { isAuthEnabled } from "@/lib/auth-config";
import { resolveEbookFile } from "@/lib/ebooks";

export const runtime = "nodejs";

function parseByteRange(rangeHeader: string, totalSize: number) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const [, rawStart, rawEnd] = match;
  if (rawStart === "" && rawEnd === "") return null;

  let start: number;
  let end: number;

  if (rawStart === "") {
    const suffixLength = Number(rawEnd);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd === "" ? totalSize - 1 : Number(rawEnd);
  }

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    end < start ||
    start >= totalSize
  ) {
    return "unsatisfiable" as const;
  }

  return { start, end: Math.min(end, totalSize - 1) };
}

interface EbookRouteContext {
  params: Promise<{ slug: string }>;
}

async function handleEbookRequest(request: Request, context: EbookRouteContext, headOnly: boolean) {
  try {
    if (isAuthEnabled()) {
      const user = await getCurrentUserFromCookies();
      if (!user) {
        return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
      }
    }

    const { slug } = await context.params;
    const resolved = await resolveEbookFile(slug);
    if (!resolved) {
      return NextResponse.json({ error: "E-book não encontrado." }, { status: 404 });
    }

    const { ebook, filePath, sizeBytes } = resolved;
    const { searchParams } = new URL(request.url);
    const isDownload = searchParams.get("download") === "1";
    const disposition = isDownload ? "attachment" : "inline";

    const baseHeaders = new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${ebook.downloadName}"`,
      "Accept-Ranges": "bytes",
      "Cache-Control": "private, max-age=3600",
    });

    const rangeHeader = request.headers.get("range");
    if (rangeHeader) {
      const parsedRange = parseByteRange(rangeHeader, sizeBytes);
      if (parsedRange === "unsatisfiable") {
        return new NextResponse(null, {
          status: 416,
          headers: {
            "Content-Range": `bytes */${sizeBytes}`,
            "Accept-Ranges": "bytes",
          },
        });
      }

      if (parsedRange) {
        const { start, end } = parsedRange;
        baseHeaders.set("Content-Range", `bytes ${start}-${end}/${sizeBytes}`);
        baseHeaders.set("Content-Length", String(end - start + 1));

        if (headOnly) {
          return new NextResponse(null, { status: 206, headers: baseHeaders });
        }

        const nodeStream = createReadStream(filePath, { start, end });
        const webStream = Readable.toWeb(nodeStream) as ReadableStream;
        return new NextResponse(webStream, { status: 206, headers: baseHeaders });
      }
    }

    baseHeaders.set("Content-Length", String(sizeBytes));
    if (headOnly) {
      return new NextResponse(null, { status: 200, headers: baseHeaders });
    }

    const nodeStream = createReadStream(filePath);
    const webStream = Readable.toWeb(nodeStream) as ReadableStream;
    return new NextResponse(webStream, { status: 200, headers: baseHeaders });
  } catch (error) {
    return handleApiError(error, "Não foi possível carregar o e-book solicitado.");
  }
}

export async function GET(request: Request, context: EbookRouteContext) {
  return handleEbookRequest(request, context, false);
}

export async function HEAD(request: Request, context: EbookRouteContext) {
  return handleEbookRequest(request, context, true);
}
