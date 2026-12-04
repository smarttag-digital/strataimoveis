import { pageMetadata } from "@/lib/page-metadata";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/blog")({
  head: () => ({ meta: pageMetadata("Blog no painel | Letícia Souza Imóveis", "Blog no painel do portal Letícia Souza Imóveis em Tatuí e região.", true) }),
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Blog</h1>
      <p className="mt-2 text-sm text-muted-foreground">Editor de posts (em breve nesta versão do painel).</p>
    </div>
  ),
});
