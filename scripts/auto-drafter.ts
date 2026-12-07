/**
 * WardCheck Automated Draft-First Article Generator & Strapi v5 Publisher
 * Optimized for Kenyan Audiences: Curiosity Question Hooks & Substantive, Deep Content
 */

const STRAPI_URL = process.env.STRAPI_URL || "https://keen-balance-production-c25d.up.railway.app";
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN || "";

interface ArticlePayload {
  title: string;
  slug: string;
  excerpt: string;
  content: Array<any>;
}

// Deep, hook-driven, curiosity-sparking topics tailored specifically for Kenya
const kenyaTopics = [
  {
    title: "Why Are So Many Kenyan Healthcare Workers Quietly Reconsidering Their Future in Clinical Practice?",
    slug: "why-kenyan-healthcare-workers-reconsidering-future",
    excerpt: "Between grueling shifts in county hospitals, delayed payments, and mounting administrative pressures, burnout has reached a boiling point. What is really driving this silent exodus across Kenya?",
    content: [
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "Have you ever finished a grueling 12-hour shift at a county referral hospital in Kenya, walked out into the Nairobi or upcountry evening air, and asked yourself: 'Is this really what I sacrificed years of medical training for?' You are far from alone. Across Kenya, a quiet storm is brewing among clinical officers, nurses, and medical officers who are waking up to the harsh reality of systemic burnout."
          }
        ]
      },
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "The issue isn't a lack of passion for healing patients—our clinicians care deeply about their communities. Rather, it’s the crushing weight of understaffed wards, delayed county salary disbursements, inadequate medical supplies, and the emotional toll of carrying an entire public health system on your shoulders with minimal institutional support."
          }
        ]
      },
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "When institutions fail to protect their workforce, professionals naturally look for exits. Some transition into private health tech, others migrate abroad, and many suffer in silence. But ignoring the problem only pushes our healthcare infrastructure closer to the edge. Solving this requires more than temporary policy Band-Aids; it demands structural accountability from county health boards, transparent remuneration, and mental health infrastructure embedded right into every hospital facility in Kenya."
          }
        ]
      }
    ]
  },
  {
    title: "Are You Making These Costly Mistakes When Navigating the New SHIF Transition in Kenya?",
    slug: "costly-mistakes-navigating-shif-transition-kenya",
    excerpt: "Transitioning from NHIF to the Social Health Insurance Fund has left many clinics and patients confused. Are your facility claims getting rejected due to these overlooked compliance traps?",
    content: [
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "Let’s face it: whenever major structural reforms hit Kenya's health financing sector, healthcare providers and patients bear the brunt of the confusion. The rollout of the Social Health Insurance Fund (SHIF) replacing NHIF has been no exception. Clinic administrators, cashiers, and billing officers across Nairobi and regional towns are staring at delayed reimbursements and rejected claims wondering what went wrong."
          }
        ]
      },
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "The most common trap facilities fall into is failing to update their internal electronic patient management systems to match the strict digital verification workflows mandated by the new Social Health Authority (SHA) portal. A single mismatched patient biometric verification or incomplete clinical coding can stall payouts for weeks, choking facility cash flow when you need liquidity the most."
          }
        ]
      },
      {
        type: "paragraph",
        children: [
          {
            type: "text",
            text: "To protect your practice and ensure uninterrupted patient care, proactive adaptation is non-negotiable. Audit your billing workflows today, train your administrative staff on the new portal protocols, and maintain meticulous digital records. Staying ahead of regulatory shifts is the single best defense against cash flow bottlenecks in Kenya's evolving healthcare landscape."
          }
        ]
      }
    ]
  }
];

async function createWardCheckDraft(article: ArticlePayload) {
  try {
    const payload = {
      data: {
        ...article,
        publishedAt: null // Strictly created as Draft in Strapi v5
      }
    };

    const response = await fetch(`${STRAPI_URL}/api/articles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${STRAPI_API_TOKEN}`
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (response.ok) {
      console.log(`Successfully created deep Kenyan draft article: "${article.title}" (ID: ${result.data?.id})`);
      return result.data;
    } else {
      console.error("Failed to create draft in Strapi:", result);
      throw new Error(result.error?.message || "Unknown Strapi error");
    }
  } catch (error) {
    console.error("Error connecting to WardCheck Strapi API:", error);
    throw error;
  }
}

async function runAutoDrafter() {
  console.log("Starting WardCheck deep content drafting run...");
  const topic = kenyaTopics[Math.floor(Math.random() * kenyaTopics.length)];
  await createWardCheckDraft(topic);
}

runAutoDrafter();
export { createWardCheckDraft, runAutoDrafter };
