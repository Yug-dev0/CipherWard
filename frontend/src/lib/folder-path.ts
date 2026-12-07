/** Split a relative upload path into validated single-segment path components. */
export function safeParts(path: string): string[] {
  const parts = path.split("/");
  if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\") || /[\x00-\x1f]/.test(part))) {
    throw new Error("Invalid folder path");
  }
  return parts;
}

/** Build a safe output path preserving source subdirectories while replacing the filename. */
export function outputPath(sourcePath: string, exportName: string): string[] {
  const parts = safeParts(sourcePath);
  parts.pop();
  if (safeParts(exportName).length !== 1) throw new Error("Invalid export filename");
  return [...parts, exportName];
}
