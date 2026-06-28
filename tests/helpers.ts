import { promises as fs } from "fs";
import os from "os";
import path from "path";

/**
 * Create a fresh isolated data directory and point the JSON store at it via
 * BOOK_DATA_DIR, so tests never touch the real /data seed files.
 */
export async function useTempDataDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "book-mgr-test-"));
  process.env.BOOK_DATA_DIR = dir;
  return dir;
}

export async function cleanupDataDir(dir: string): Promise<void> {
  await fs.rm(dir, { recursive: true, force: true });
  delete process.env.BOOK_DATA_DIR;
}
