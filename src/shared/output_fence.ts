/**
 * The output fence: proof that running the test suite did not modify the real
 * artifact corpus.
 *
 * `output/` is gitignored, so `git status` and the gate's `git diff --check` are
 * both blind to it — which is how one test's fixture accumulated 381 fabricated
 * government-meeting batches in the corpus, and how the Pages export came to
 * publish a fabricated city council meeting as a real record. A test that writes
 * into the corpus is a mock on a path reachable from a reported result; the only
 * reliable way to find the next one is to measure the tree before and after.
 *
 * Same-size rewrites can share a modification time on coarse clocks, so
 * compare content too. Keep mtime to detect a save and restore even when
 * the original bytes have been put back.
 */
import { readdir } from "fs/promises";
import { join, relative } from "path";
import { fingerprintOutputFile } from "./data.js";
import { assertSafeFilesystemPath } from "./storage.js";

/** Relative path to size, modification time and SHA-256 for each regular file. */
export type TreeSnapshot = Record<string, string>;

/** What changed between two snapshots of the same tree. */
export interface TreeDrift {
  added: string[];
  removed: string[];
  changed: string[];
}

/**
 * Snapshot every regular file under `root`. A missing root is an empty
 * snapshot, not an error: a clean clone has no output tree yet.
 */
export async function snapshotTree(root: string): Promise<TreeSnapshot> {
  root = await assertSafeFilesystemPath(root);
  const snapshot: TreeSnapshot = Object.create(null);
  const walk = async (directory: string): Promise<void> => {
    const entries = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
      if (directory === root && error.code === "ENOENT") return [];
      throw error;
    });
    for (const entry of entries) {
      const full = join(directory, entry.name);
      if (entry.isDirectory()) { await walk(full); continue; }
      if (!entry.isFile()) continue;
      snapshot[relative(root, full)] = await fingerprintOutputFile(full);
    }
  };
  await walk(root);
  return snapshot;
}

/** Compare two snapshots of the same tree, newest second. */
export function diffTrees(before: TreeSnapshot, after: TreeSnapshot): TreeDrift {
  const added = Object.keys(after).filter(path => !Object.hasOwn(before, path)).sort();
  const removed = Object.keys(before).filter(path => !Object.hasOwn(after, path)).sort();
  const changed = Object.keys(after).filter(path => Object.hasOwn(before, path) && before[path] !== after[path]).sort();
  return { added, removed, changed };
}

/** True when nothing about the tree moved. */
export function isUnchanged(drift: TreeDrift): boolean {
  return drift.added.length === 0 && drift.removed.length === 0 && drift.changed.length === 0;
}

/**
 * A one-line-per-path report, capped so a runaway diff cannot bury the console.
 * The cap is reported rather than silently applied.
 */
export function describeDrift(drift: TreeDrift, limit = 12): string[] {
  const lines: string[] = [];
  for (const [label, paths] of [["added", drift.added], ["removed", drift.removed], ["modified", drift.changed]] as Array<[string, string[]]>) {
    for (const path of paths.slice(0, limit)) lines.push(`  ${label}: ${path}`);
    if (paths.length > limit) lines.push(`  ${label}: … and ${paths.length - limit} more`);
  }
  return lines;
}
