/** Slice items safely into zero-indexed pages while clamping bounds. */
export function paginate<T>(items: T[], requestedPage: number, pageSize: number) {
  const safeSize = Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 1;
  const pages = Math.max(1, Math.ceil(items.length / safeSize));
  const safeRequested = Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 0;
  const page = Math.max(0, Math.min(safeRequested, pages - 1));
  const start = page * safeSize;
  return { items: items.slice(start, start + safeSize), page, pages, total: items.length, start };
}
