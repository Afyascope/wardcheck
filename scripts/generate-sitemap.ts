import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const SITE_URL = (
  process.env.SITE_URL || "https://www.wardcheck.co.ke"
).replace(/\/$/, "");

const API_ORIGIN = (
  process.env.API_ORIGIN || "https://wardcheck-production.up.railway.app"
).replace(/\/$/, "");

type FacilitySlugItem = {
  slug: string;
  updatedAt: string | null;
};

type CmsListItem = {
  slug: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
};

type CmsCategoryItem = {
  slug: string;
  updatedAt?: string | null;
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      text || `Failed to fetch ${url}: ${response.status} ${response.statusText}`,
    );
  }
  return (await response.json()) as T;
}

function normalizeOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

async function fetchCmsList(base: string, path: string): Promise<unknown[]> {
  const url = new URL(`/api/${path}`, `${base}/`);
  url.searchParams.set("sort", "publishedAt:desc");
  url.searchParams.set("pagination[pageSize]", "100");
  const payload = await fetchJson<{ data?: unknown }>(url.toString());
  return Array.isArray(payload.data) ? payload.data : [];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function main() {
  console.log(`Site URL:   ${SITE_URL}`);
  console.log(`API Origin: ${API_ORIGIN}`);

  const today = new Date().toISOString().slice(0, 10);

  const facilities = await fetchJson<FacilitySlugItem[]>(
    `${API_ORIGIN}/api/sitemap/facilities`,
  );
  console.log(`Fetched ${facilities.length} facilities`);

  const urlEntries: string[] = [];

  // Homepage — priority 1.0, weekly
  urlEntries.push(
    `  <url>\n    <loc>${escapeXml(SITE_URL + "/")}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  );

  const editorialPages = [
    "/news",
    "/workforce",
    "/salary",
    "/policy",
    "/research",
    "/opinion",
    "/careers",
    "/guides",
  ];
  for (const path of editorialPages) {
    urlEntries.push(
      `  <url>\n    <loc>${escapeXml(SITE_URL + path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
    );
  }

  const dataPages = [
    "/facilities",
    "/reported-facilities",
    "/no-reports",
    "/reports",
    "/guides/salary",
    "/guides/career",
    "/guides/workplace",
  ];
  for (const path of dataPages) {
    urlEntries.push(
      `  <url>\n    <loc>${escapeXml(SITE_URL + path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
    );
  }

  // Static pages — priority 0.6, monthly
  const staticPages = ["/about", "/privacy", "/terms", "/contact"];
  for (const path of staticPages) {
    urlEntries.push(
      `  <url>\n    <loc>${escapeXml(SITE_URL + path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`,
    );
  }

  const cmsBase = normalizeOrigin(
    process.env.VITE_WARDCHECK_CMS_URL || process.env.WARDCHECK_CMS_URL,
  );

  if (cmsBase) {
    try {
      const articles = (await fetchCmsList(cmsBase, "articles")) as CmsListItem[];
      for (const article of articles) {
        const lastmod = article.updatedAt || article.publishedAt || today;
        urlEntries.push(
          `  <url>\n    <loc>${escapeXml(`${SITE_URL}/blog/${article.slug}`)}</loc>\n    <lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
        );
      }
      console.log(`Fetched ${articles.length} CMS articles`);

      const categories = (await fetchCmsList(cmsBase, "categories")) as CmsCategoryItem[];
      for (const category of categories) {
        const lastmod = category.updatedAt || today;
        urlEntries.push(
          `  <url>\n    <loc>${escapeXml(`${SITE_URL}/category/${category.slug}`)}</loc>\n    <lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
        );
      }
      console.log(`Fetched ${categories.length} CMS categories`);

      for (const [kind, endpoint] of [
        ["salary", "salary-guides"],
        ["career", "career-guides"],
        ["workplace", "workplace-guides"],
      ] as const) {
        const guides = (await fetchCmsList(cmsBase, endpoint)) as CmsListItem[];
        for (const guide of guides) {
          const lastmod = guide.updatedAt || guide.publishedAt || today;
          urlEntries.push(
            `  <url>\n    <loc>${escapeXml(`${SITE_URL}/guides/${kind}/${guide.slug}`)}</loc>\n    <lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
          );
        }
        console.log(`Fetched ${guides.length} ${kind} guides`);
      }
    } catch (error) {
      console.warn(
        `Skipping CMS URLs: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  } else {
    console.warn("Skipping CMS URLs: no CMS base URL configured");
  }

  // Facility pages — priority 0.8, weekly
  for (const facility of facilities) {
    const lastmod = facility.updatedAt
      ? new Date(facility.updatedAt).toISOString().slice(0, 10)
      : today;
    urlEntries.push(
      `  <url>\n    <loc>${escapeXml(SITE_URL + "/facility/" + facility.slug)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
    );
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlEntries,
    "</urlset>",
    "",
  ].join("\n");

  const outPath = resolve(import.meta.dirname, "../public/sitemap.xml");
  writeFileSync(outPath, xml, "utf-8");

  console.log(`Wrote ${urlEntries.length} URLs to ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
