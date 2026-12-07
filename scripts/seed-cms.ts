/**
 * WardCheck Idempotent Strapi v5 CMS Seeder
 * Checks if authors, categories, tags, articles, and guides already exist by slug/name before creating,
 * avoiding "This attribute must be unique" validation errors on re-runs.
 */

const STRAPI_URL = process.env.STRAPI_URL || "https://keen-balance-production-c25d.up.railway.app";
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN || "";

const imageAssets = [
  { name: "burnout-kenya.jpg", url: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1200&q=80" },
  { name: "health-tech.jpg", url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80" },
  { name: "salary-finance.jpg", url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80" },
  { name: "workplace.jpg", url: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80" }
];

async function uploadImageToStrapi(imageUrl: string, filename: string): Promise<number | null> {
  try {
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) throw new Error("Failed to download image source");
    const blob = await imgRes.blob();

    const formData = new FormData();
    formData.append("files", blob, filename);

    const uploadRes = await fetch(`${STRAPI_URL}/api/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
      body: formData
    });

    const uploadResult = await uploadRes.json();
    if (uploadRes.ok && Array.isArray(uploadResult) && uploadResult.length > 0) {
      console.log(`[MEDIA UPLOAD SUCCESS] ID: ${uploadResult[0].id} (${filename})`);
      return uploadResult[0].id;
    }
    return null;
  } catch (err) {
    return null;
  }
}

async function upsertToStrapi(endpoint: string, uniqueField: string, uniqueValue: string, data: any) {
  try {
    // 1. Check if item already exists
    const checkRes = await fetch(`${STRAPI_URL}/api/${endpoint}?filters[${uniqueField}][$eq]=${encodeURIComponent(uniqueValue)}`, {
      headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` }
    });
    const checkResult = await checkRes.json();

    if (checkRes.ok && Array.isArray(checkResult.data) && checkResult.data.length > 0) {
      const existingId = checkResult.data[0].id;
      console.log(`[EXISTS] [${endpoint}] '${uniqueValue}' already exists (ID: $.id}). Skipping.`);
      return checkResult.data[0];
    }

    // 2. Create if not exists
    const response = await fetch(`${STRAPI_URL}/api/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${STRAPI_API_TOKEN}`
      },
      body: JSON.stringify({ data })
    });
    const result = await response.json();
    if (response.ok) {
      console.log(`[SUCCESS] Created [${endpoint}] ID: ${result.data?.id}`);
      return result.data;
    } else {
      console.error(`[ERROR] Failed to create [${endpoint}]:`, result);
      return null;
    }
  } catch (err) {
    console.error(`[EXCEPTION] Error upserting to ${endpoint}:`, err);
    return null;
  }
}

async function seedIdempotentWardCheckCMS() {
  console.log("Starting WardCheck Idempotent CMS Seeding...");

  const mediaIds: Record<string, number> = {};
  for (const asset of imageAssets) {
    const mediaId = await uploadImageToStrapi(asset.url, asset.name);
    if (mediaId) mediaIds[asset.name] = mediaId;
  }

  // 1. Author
  await upsertToStrapi("authors", "slug", "dr-eric-musanyi", {
    name: "Dr. Eric Musanyi",
    bio: "Clinical Officer, Epidemiologist, and Digital Health Specialist based in Nairobi, Kenya.",
    slug: "dr-eric-musanyi"
  });

  // 2. Categories
  await upsertToStrapi("categories", "slug", "clinical-practice", {
    name: "Clinical Practice",
    slug: "clinical-practice",
    description: "In-depth insights on patient care, ward management, and clinical excellence across Kenyan health facilities."
  });
  await upsertToStrapi("categories", "slug", "health-financing-policy", {
    name: "Health Financing & Policy",
    slug: "health-financing-policy",
    description: "Navigating SHIF, insurance claims, universal health coverage, and health regulations in Kenya."
  });
  await upsertToStrapi("categories", "slug", "healthcare-careers", {
    name: "Healthcare Careers",
    slug: "healthcare-careers",
    description: "Career growth, salary benchmarks, and professional opportunities for medical staff in Kenya."
  });

  // 3. Tags
  await upsertToStrapi("tags", "slug", "burnout", { name: "Burnout", slug: "burnout" });
  await upsertToStrapi("tags", "slug", "shif", { name: "SHIF", slug: "shif" });
  await upsertToStrapi("tags", "slug", "careers", { name: "Careers", slug: "careers" });

  // 4. Articles
  await upsertToStrapi("articles", "slug", "why-kenyan-healthcare-workers-reconsidering-future", {
    title: "Why Are So Many Kenyan Healthcare Workers Quietly Reconsidering Their Future in Clinical Practice?",
    slug: "why-kenyan-healthcare-workers-reconsidering-future",
    excerpt: "Between grueling shifts in county hospitals, delayed payments, and mounting administrative pressures, burnout has reached a boiling point across Kenya.",
    featuredImage: mediaIds["burnout-kenya.jpg"] || null,
    content: [
      {
        type: "paragraph",
        children: [{ type: "text", text: "Have you ever finished a grueling 12-hour shift at a county referral hospital in Kenya, walked out into the Nairobi or upcountry evening air, and asked yourself: 'Is this really what I sacrificed years of medical training for?' You are far from alone across Kenya." }]
      }
    ],
    publishedAt: null
  });

  // 5. Career Guide
  await upsertToStrapi("career-guides", "slug", "transition-clinical-practice-to-health-tech-kenya", {
    title: "How to Successfully Transition from Clinical Practice to Health Tech in Kenya",
    slug: "transition-clinical-practice-to-health-tech-kenya",
    excerpt: "Looking to step beyond the hospital ward? Here is the practical roadmap for Kenyan health professionals breaking into digital health.",
    featuredImage: mediaIds["health-tech.jpg"] || null,
    content: [
      {
        type: "paragraph",
        children: [{ type: "text", text: "Your clinical experience is your greatest superpower in health tech across Nairobi and beyond." }]
      }
    ],
    publishedAt: null
  });

  // 6. Salary Guide
  await upsertToStrapi("salary-guides", "slug", "healthcare-salary-benchmarks-kenya-2026", {
    title: "Healthcare Salary Benchmarks in Kenya: What Doctors, Clinical Officers, and Nurses Are Earning",
    slug: "healthcare-salary-benchmarks-kenya-2026",
    excerpt: "A comprehensive breakdown of remuneration across public county hospitals and private institutions in Kenya.",
    featuredImage: mediaIds["salary-finance.jpg"] || null,
    content: [
      {
        type: "paragraph",
        children: [{ type: "text", text: "Understanding your market value is essential for career progression and financial planning in Kenya." }]
      }
    ],
    publishedAt: null
  });

  // 7. Workplace Guide
  await upsertToStrapi("workplace-guides", "slug", "navigating-county-health-board-postings-kenya", {
    title: "Navigating County Health Board Postings, Transfers, and Grievances in Kenya",
    slug: "navigating-county-health-board-postings-kenya",
    excerpt: "A practical guide for medical professionals dealing with county deployment and employment rights in Kenya.",
    featuredImage: mediaIds["workplace.jpg"] || null,
    content: [
      {
        type: "paragraph",
        children: [{ type: "text", text: "Navigating county postings and employment disputes can be daunting for healthcare workers in Kenya." }]
      }
    ],
    publishedAt: null
  });

  console.log("WardCheck Idempotent CMS Seeding completed successfully!");
}

seedIdempotentWardCheckCMS();
export { seedIdempotentWardCheckCMS };
