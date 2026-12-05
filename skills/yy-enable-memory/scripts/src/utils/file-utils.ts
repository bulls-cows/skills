import { readFileSync, statSync, readdirSync, existsSync } from "node:fs";
import { basename, join } from "node:path";
import type { FileInfo } from "#typings/result";

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
}

export function getFileInfo(filePath: string): FileInfo | null {
  try {
    const wallStartMs = Date.now();
    const monotonicStartMs = performance.now();
    const stats = statSync(filePath);
    const content = readFileSync(filePath, "utf-8");
    const monotonicElapsedMs = performance.now() - monotonicStartMs;
    const wallEndMs = Date.now();
    const mtimeDateMs = stats.mtime.getTime();
    const deltaMs = wallEndMs - mtimeDateMs;

    if (deltaMs < 0) {
      console.warn(
        "[yy-memory] File modification time is ahead of the system clock",
        JSON.stringify({
          filePath,
          mtimeMs: stats.mtimeMs,
          mtimeDateMs,
          wallStartMs,
          wallEndMs,
          wallElapsedMs: wallEndMs - wallStartMs,
          monotonicElapsedMs,
          deltaMs,
        }),
      );
    }

    const elapsedMs = Math.max(0, deltaMs);
    return {
      path: filePath,
      name: basename(filePath),
      size: stats.size,
      modified: stats.mtime,
      daysSinceModified: Math.floor(elapsedMs / (1000 * 60 * 60 * 24)),
      lines: content.split("\n").length,
    };
  } catch {
    return null;
  }
}

export function scanDirectory(dir: string, results: FileInfo[] = []): FileInfo[] {
  if (!existsSync(dir)) return results;

  const entries = readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      scanDirectory(fullPath, results);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      const fileInfo = getFileInfo(fullPath);
      if (fileInfo) {
        results.push(fileInfo);
      }
    }
  }

  return results;
}
