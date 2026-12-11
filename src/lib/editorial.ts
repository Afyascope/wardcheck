import type { CmsBlock, CmsContentBase, CmsInlineNode } from "@/types/cms";

export interface EditorialHeading {
  id: string;
  text: string;
  level: number;
}

function inlineText(nodes: CmsInlineNode[] | undefined): string {
  if (!Array.isArray(nodes)) return "";
  return nodes
    .map((node) => {
      if (node.type === "text") return node.text;
      return inlineText(node.children);
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getBlockText(block: CmsBlock | unknown): string {
  if (!block || typeof block !== "object") return "";
  const record = block as Record<string, unknown>;
  if (typeof record.text === "string") return record.text;
  if (Array.isArray(record.children)) {
    return (record.children as CmsInlineNode[])
      .map((child) => inlineText([child]))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

export function slugifyHeading(value: string): string {
  return (
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

export function extractHeadings(blocks: CmsBlock[] | null | undefined): EditorialHeading[] {
  if (!Array.isArray(blocks)) return [];
  const used = new Map<string, number>();

  return blocks.flatMap((block) => {
    if (block.type !== "heading") return [];
    const text = inlineText(block.children);
    if (!text) return [];
    const base = slugifyHeading(text);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    return [{ id: count === 0 ? base : `${base}-${count + 1}`, text, level: block.level }];
  });
}

export function estimateReadingTime(blocks: CmsBlock[] | null | undefined): number {
  if (!Array.isArray(blocks) || blocks.length === 0) return 1;
  const words = blocks
    .flatMap((block) => {
      if (block.type === "list") {
        return block.children.flatMap((item) => getBlockText(item).split(/\s+/));
      }
      if (block.type === "image") return [];
      return getBlockText(block).split(/\s+/);
    })
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min read`;
}

/** Rank published items without recommending the item currently being viewed. */
export function getRelatedEditorial<T extends CmsContentBase>(
  current: CmsContentBase,
  candidates: T[],
  limit = 3,
): T[] {
  const currentTags = new Set((current.tags ?? []).map((tag) => tag.slug));

  return candidates
    .filter((candidate) => candidate.slug !== current.slug)
    .map((candidate, index) => {
      const sameCategory =
        current.category?.slug && candidate.category?.slug === current.category.slug ? 100 : 0;
      const sharedTags = (candidate.tags ?? []).filter((tag) => currentTags.has(tag.slug)).length;
      const publishedAt = candidate.publishedAt ? new Date(candidate.publishedAt).getTime() : 0;
      return { candidate, score: sameCategory + sharedTags * 10 + publishedAt / 1e14, index };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
