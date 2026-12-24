// Plain <img> and metadata URLs don't get Next's basePath added automatically.
export const asset = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
