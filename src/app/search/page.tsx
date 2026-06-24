import { Suspense } from "react";
import type { Metadata } from "next";
import SearchClient from "./SearchClient";

interface Props { searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q = "" } = await searchParams;
  return {
    title: q ? `${q} — Card Search` : "Search Cards",
    description: q ? `eBay sold prices and AI predictions for ${q} sports cards.` : "Search any player or card.",
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchClient initialQuery={q} />
    </Suspense>
  );
}

function SearchSkeleton() {
  return (
    <div className="px-4 py-4 max-w-2xl mx-auto">
      <div className="skeleton h-12 w-full mb-4" />
      <div className="skeleton h-32 w-full mb-3" />
      <div className="skeleton h-12 w-full mb-3" />
      {[...Array(5)].map((_, i) => (
        <div key={i} className="skeleton h-20 w-full mb-2" />
      ))}
    </div>
  );
}
