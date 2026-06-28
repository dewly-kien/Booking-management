import { promises as fs } from "fs";
import path from "path";

/**
 * Tiny file-backed JSON store used in place of a database.
 * Each collection is one array stored in a `.json` file under /data.
 *
 * Writes for a given file are serialized through a per-file promise chain so
 * two concurrent requests cannot interleave read-modify-write and clobber
 * each other (the classic lost-update race on a flat file).
 */

/** Override with BOOK_DATA_DIR (used by tests for isolation). */
function dataDir(): string {
  return process.env.BOOK_DATA_DIR ?? path.join(process.cwd(), "data");
}

const writeLocks = new Map<string, Promise<unknown>>();

function filePath(collection: string): string {
  return path.join(dataDir(), `${collection}.json`);
}

export async function readCollection<T>(collection: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath(collection), "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (err) {
    // Missing file → empty collection. Anything else is a real error.
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function writeCollection<T>(collection: string, items: T[]): Promise<void> {
  await fs.mkdir(dataDir(), { recursive: true });
  const target = filePath(collection);
  const tmp = `${target}.${process.pid}.tmp`;
  // Write to a temp file then rename — rename is atomic on the same volume, so
  // a crash mid-write can never leave the collection truncated/corrupted.
  await fs.writeFile(tmp, JSON.stringify(items, null, 2) + "\n", "utf-8");
  await fs.rename(tmp, target);
}

/**
 * Atomically read the collection, transform it, and persist the result.
 * Serialized per collection so concurrent mutations don't lose updates.
 */
export async function mutateCollection<T, R>(
  collection: string,
  mutator: (items: T[]) => { items: T[]; result: R } | Promise<{ items: T[]; result: R }>,
): Promise<R> {
  const prev = writeLocks.get(collection) ?? Promise.resolve();

  const run = prev.then(async () => {
    const items = await readCollection<T>(collection);
    const { items: next, result } = await mutator(items);
    await writeCollection(collection, next);
    return result;
  });

  // Keep the chain alive even if this op throws, so later writes still queue.
  writeLocks.set(
    collection,
    run.catch(() => undefined),
  );
  return run;
}
