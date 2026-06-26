import { createClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import type { Database } from "@/integrations/supabase/types";

const BASE_URL = "https://kinect-global.com";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

function createServerSupabase() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
  );
}


export const Route = createFileRoute("/sitemap/xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/about", changefreq: "monthly", priority: "0.8" },
          { path: "/join", changefreq: "monthly", priority: "0.8" },
          { path: "/network", changefreq: "daily", priority: "0.9" },
          { path: "/impact", changefreq: "daily", priority: "0.9" },
          { path: "/events", changefreq: "daily", priority: "0.9" },
          { path: "/mentorship", changefreq: "weekly", priority: "0.8" },
          { path: "/stories", changefreq: "weekly", priority: "0.7" },
        ];

        const { data: teams } = await createServerSupabase()
          .from("public_network_teams")
          .select("team_number")
          .order("team_number", { ascending: true });

        if (teams) {
          for (const t of teams) {
            entries.push({
              path: `/teams/${t.team_number}`,
              changefreq: "weekly",
              priority: "0.6",
            });
          }
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
