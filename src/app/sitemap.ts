import type { MetadataRoute } from "next";
import { COMPARISONS } from "@/lib/comparisons";
import { createPublicClient } from "@/lib/supabase/public";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// Built on every request. A prerendered sitemap (static or on a 5-minute refresh) was served
// frozen from the CDN: a post published from the admin editor stayed out of it until the next
// deploy, and neither revalidatePath("/sitemap.xml") nor a 5-minute revalidate changed that
// in production. Crawlers fetch the sitemap rarely, and the query below reads only slugs, so
// building it fresh costs almost nothing.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await createPublicClient().from("blog_posts").select("slug, published_at, updated_at").order("published_at", { ascending: false });
  const posts = data ?? [];
  const routes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; lastModified?: string }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/connect", priority: 0.9, changeFrequency: "weekly" },
    { path: "/connect/claude-and-chatgpt", priority: 0.8, changeFrequency: "monthly" },
    { path: "/connect/guide", priority: 0.7, changeFrequency: "monthly" },
    { path: "/pricing", priority: 0.9, changeFrequency: "weekly" },
    { path: "/free-read", priority: 0.8, changeFrequency: "monthly" },
    { path: "/how-it-works", priority: 0.8, changeFrequency: "monthly" },
    { path: "/faq", priority: 0.6, changeFrequency: "monthly" },
    { path: "/about", priority: 0.5, changeFrequency: "monthly" },
    { path: "/careers", priority: 0.4, changeFrequency: "monthly" },
    { path: "/affiliates", priority: 0.4, changeFrequency: "monthly" },
    { path: "/creators", priority: 0.4, changeFrequency: "monthly" },
    { path: "/press", priority: 0.3, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.3, changeFrequency: "monthly" },
    { path: "/state-of-competitive-intelligence", priority: 0.8, changeFrequency: "monthly" },
    { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
    { path: "/compare", priority: 0.7, changeFrequency: "monthly" },
    { path: "/alternatives", priority: 0.7, changeFrequency: "monthly" },
    { path: "/competitive-intelligence-quiz", priority: 0.6, changeFrequency: "monthly" },
    { path: "/security", priority: 0.5, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
    ...COMPARISONS.map((c) => ({
      path: `/compare/${c.slug}`,
      priority: 0.6,
      changeFrequency: "monthly" as const,
    })),
    ...COMPARISONS.map((c) => ({
      path: `/alternatives/${c.slug}`,
      priority: 0.6,
      changeFrequency: "monthly" as const,
    })),
    ...posts.map((p) => ({
      path: `/blog/${p.slug}`,
      lastModified: p.updated_at ?? p.published_at,
      priority: 0.6,
      changeFrequency: "monthly" as const,
    })),
  ];

  return routes.map((route) => ({
    url: `${APP_URL}${route.path}`,
    // Only where we know it. Stamping every page "now" on each request teaches crawlers to ignore the date.
    ...(route.lastModified ? { lastModified: new Date(route.lastModified) } : {}),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
