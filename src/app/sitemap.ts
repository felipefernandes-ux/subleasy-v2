import type { MetadataRoute } from "next";
import { CITY_PAGES, cityPagePath } from "@/lib/city-pages";
import { TERMS_VERSION } from "@/lib/legal";
import { PROFESSION_PAGES, cityTypeHref, cityTypePairs } from "@/lib/profession-pages";
import { SITE_URL } from "@/lib/site";
import { createPublicClient } from "@/lib/supabase/public";

// Cresce com as páginas por cidade e tipo de espaço (fase 2). Os anúncios no ar entram aqui;
// as URLs antigas do WordPress têm 301 (next.config.ts e src/app/anuncios).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data: listings } = await createPublicClient()
    .from("listings")
    .select("slug, updated_at, city, state, space_type")
    .eq("status", "active")
    .gt("expires_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(5000);

  return [
    {
      url: SITE_URL,
      lastModified: new Date("2026-10-21"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/espacos`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...CITY_PAGES.map((page) => ({
      url: `${SITE_URL}${cityPagePath(page)}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...PROFESSION_PAGES.filter((page) => listings?.some((listing) => listing.space_type === page.type)).map((page) => ({
      url: `${SITE_URL}${page.path}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    // Cidade e tipo com 3 salas ou mais. O "&" da URL precisa sair escapado no XML.
    ...cityTypePairs(listings ?? []).map((pair) => ({
      url: `${SITE_URL}${cityTypeHref(pair.city, pair.type).replaceAll("&", "&amp;")}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...(listings ?? []).map((listing) => ({
      url: `${SITE_URL}/espaco/${listing.slug}`,
      lastModified: new Date(listing.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    {
      url: `${SITE_URL}/como-funciona`,
      lastModified: new Date("2026-10-26"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/quanto-cobrar-sublocacao-consultorio`,
      lastModified: new Date("2026-11-07"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/vale-a-pena-alugar-consultorio-por-hora`,
      lastModified: new Date("2026-11-07"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...["/termos", "/privacidade"].map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: new Date(TERMS_VERSION),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
