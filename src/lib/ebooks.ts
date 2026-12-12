import { promises as fs } from "node:fs";
import path from "node:path";
import { EBOOKS, findEbookBySlug } from "@/data/ebooks";
import type { EbookItem } from "@/types/figado";

export const EBOOKS_STORAGE_DIR = path.resolve(process.cwd(), "storage", "ebooks");

export interface ResolvedEbookFile {
  ebook: EbookItem;
  filePath: string;
  sizeBytes: number;
}

/**
 * Resolves a whitelisted ebook file inside storage/ebooks and checks it exists on disk.
 */
export async function resolveEbookFile(slug: string): Promise<ResolvedEbookFile | null> {
  const ebook = findEbookBySlug(slug);
  if (!ebook) return null;

  const candidatePath = path.resolve(EBOOKS_STORAGE_DIR, ebook.fileName);
  const relative = path.relative(EBOOKS_STORAGE_DIR, candidatePath);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return null;
  }

  try {
    const stats = await fs.stat(candidatePath);
    if (!stats.isFile()) return null;
    return { ebook, filePath: candidatePath, sizeBytes: stats.size };
  } catch {
    return null;
  }
}

/**
 * Returns the ebook catalog enriched with real PDF file sizes when available on disk.
 */
export async function getEbookCatalogWithSizes(): Promise<EbookItem[]> {
  return Promise.all(
    EBOOKS.map(async (ebook) => {
      const resolved = await resolveEbookFile(ebook.slug);
      return resolved ? { ...ebook, sizeBytes: resolved.sizeBytes } : { ...ebook };
    }),
  );
}
