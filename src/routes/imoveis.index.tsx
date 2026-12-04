import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SearchBar } from "@/components/site/SearchBar";
import { PropertyCard, type PropertyCardData } from "@/components/site/PropertyCard";
import { PROPERTY_TYPES } from "@/lib/site";
import { Search } from "lucide-react";

type Filters = {
  transaction: string;
  type: string;
  status: string;
  city: string;
  neighborhood: string;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  bathrooms: string;
  parking: string;
};

const empty: Filters = {
  transaction: "", type: "", status: "", city: "", neighborhood: "", minPrice: "", maxPrice: "",
  bedrooms: "", bathrooms: "", parking: "",
};

const PAGE_SIZE = 12;

export const Route = createFileRoute("/imoveis/")({
  validateSearch: (s: Record<string, unknown>): Partial<Filters> => ({
    transaction: (s.transaction as string) || "",
    type: (s.type as string) || "",
    status: (s.status as string) || "",
    city: (s.city as string) || "",
    neighborhood: (s.neighborhood as string) || "",
    minPrice: (s.minPrice as string) || "",
    maxPrice: (s.maxPrice as string) || "",
    bedrooms: (s.bedrooms as string) || "",
    bathrooms: (s.bathrooms as string) || "",
    parking: (s.parking as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Imóveis à venda e para alugar em Tatuí — Letícia Souza Imóveis" },
      { name: "description", content: "Busque casas, apartamentos, terrenos e condomínios em Tatuí e região. Filtros por valor, bairro, dormitórios e mais." },
      { property: "og:title", content: "Imóveis em Tatuí | Letícia Souza Imóveis" },
      { property: "og:description", content: "Casas, apartamentos e terrenos para morar ou investir em Tatuí e região." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ImoveisPage,
});

function ImoveisPage() {
  const initial = Route.useSearch();
  const [filters, setFilters] = useState<Filters>({ ...empty, ...initial });
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["properties", filters, page],
    queryFn: async () => {
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      let q = supabase
        .from("properties")
        .select("id,slug,title,city,neighborhood,price,bedrooms,bathrooms,parking_spaces,built_area,cover_image,status,is_featured,is_new,is_opportunity,is_launch", { count: "exact" })
        .eq("published", true)
        .eq("archived", false);
      if (filters.status) q = q.eq("status", filters.status);
      else q = q.in("status", ["disponivel", "reservado"]);
      if (filters.transaction) q = q.eq("transaction_type", filters.transaction);
      if (filters.type) q = q.eq("property_type", filters.type);
      if (filters.city) q = q.ilike("city", `%${filters.city}%`);
      if (filters.neighborhood) q = q.ilike("neighborhood", `%${filters.neighborhood}%`);
      if (filters.minPrice) q = q.gte("price", Number(filters.minPrice));
      if (filters.maxPrice) q = q.lte("price", Number(filters.maxPrice));
      if (filters.bedrooms) q = q.gte("bedrooms", Number(filters.bedrooms));
      if (filters.bathrooms) q = q.gte("bathrooms", Number(filters.bathrooms));
      if (filters.parking) q = q.gte("parking_spaces", Number(filters.parking));
      q = q.order("is_featured", { ascending: false }).order("created_at", { ascending: false }).range(from, to);
      const { data, error, count } = await q;
      if (error) throw error;
      return { rows: data as PropertyCardData[], total: count ?? 0 };
    },
  });

  function update<K extends keyof Filters>(k: K, v: string) {
    setPage(1);
    setFilters((f) => ({ ...f, [k]: v }));
  }

  const rows = data?.rows ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <SiteLayout>
      <section className="border-b border-border bg-secondary py-12">
        <div className="container-prose">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Busca de imóveis</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Encontre seu próximo lar ou investimento</h1>
          <div className="mt-6">
            <SearchBar
              variant="inline"
              initial={{ ...initial, transaction: (initial.transaction === "venda" || initial.transaction === "aluguel" ? initial.transaction : "") }}
            />
          </div>
        </div>
      </section>

      <section className="container-prose grid gap-6 py-8 lg:grid-cols-[280px_1fr]">
        <aside className="self-start rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider">Refinar busca</h2>
          <div className="space-y-3">
            <Field label="Negócio">
              <select value={filters.transaction} onChange={(e) => update("transaction", e.target.value)} className="input">
                <option value="">Todos</option>
                <option value="venda">Comprar</option>
                <option value="aluguel">Alugar</option>
              </select>
            </Field>
            <Field label="Tipo">
              <select value={filters.type} onChange={(e) => update("type", e.target.value)} className="input">
                <option value="">Todos</option>
                {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select value={filters.status} onChange={(e) => update("status", e.target.value)} className="input">
                <option value="">Disponíveis e reservados</option>
                <option value="disponivel">Disponíveis</option>
                <option value="reservado">Reservados</option>
                <option value="vendido">Vendidos</option>
                <option value="alugado">Alugados</option>
              </select>
            </Field>
            <Field label="Cidade">
              <input value={filters.city} onChange={(e) => update("city", e.target.value)} className="input" placeholder="Tatuí" />
            </Field>
            <Field label="Bairro">
              <input value={filters.neighborhood} onChange={(e) => update("neighborhood", e.target.value)} className="input" />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Valor min">
                <input value={filters.minPrice} onChange={(e) => update("minPrice", e.target.value)} className="input" inputMode="numeric" />
              </Field>
              <Field label="Valor max">
                <input value={filters.maxPrice} onChange={(e) => update("maxPrice", e.target.value)} className="input" inputMode="numeric" />
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Dorm.">
                <input value={filters.bedrooms} onChange={(e) => update("bedrooms", e.target.value)} className="input" inputMode="numeric" />
              </Field>
              <Field label="Banh.">
                <input value={filters.bathrooms} onChange={(e) => update("bathrooms", e.target.value)} className="input" inputMode="numeric" />
              </Field>
              <Field label="Vagas">
                <input value={filters.parking} onChange={(e) => update("parking", e.target.value)} className="input" inputMode="numeric" />
              </Field>
            </div>
            <button
              type="button"
              onClick={() => setFilters({ ...empty })}
              className="mt-2 w-full text-xs text-muted-foreground underline-offset-2 hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Buscando..." : `${total} imóveis encontrados`}
            </p>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {[...Array(4)].map((_, i) => <div key={i} className="h-96 animate-pulse rounded-lg bg-secondary" />)}
            </div>
          ) : rows.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {rows.map((p) => <PropertyCard key={p.id} p={p} />)}
              </div>
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <button type="button" className="btn-outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Anterior</button>
                  <span className="text-sm text-muted-foreground">Página {page} de {totalPages}</span>
                  <button type="button" className="btn-outline" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Próxima</button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-secondary/50 p-12 text-center">
              <Search className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">Nenhum imóvel encontrado com esses filtros.</p>
            </div>
          )}
        </div>
      </section>

      <style>{`.input { width: 100%; border: 1px solid var(--color-border); background: var(--color-background); padding: 0.55rem 0.75rem; border-radius: var(--radius); font-size: 0.85rem; }`}</style>
    </SiteLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
