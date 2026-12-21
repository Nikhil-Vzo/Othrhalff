'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  MapPin,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
import type { CampusData } from '../data/campuses';

interface TeaDirectoryClientProps {
  campuses: CampusData[];
  countries: { country: string; count: number }[];
}

export const TeaDirectoryClient: React.FC<TeaDirectoryClientProps> = ({
  campuses,
  countries,
}) => {
  const [query, setQuery] = useState('');
  const [activeCountry, setActiveCountry] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campuses.filter((campus) => {
      if (activeCountry !== 'All' && campus.country !== activeCountry) return false;
      if (!q) return true;
      return (
        campus.name.toLowerCase().includes(q) ||
        campus.shortName.toLowerCase().includes(q) ||
        campus.location.toLowerCase().includes(q) ||
        campus.country.toLowerCase().includes(q) ||
        campus.popularTopics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [campuses, query, activeCountry]);

  const grouped = useMemo(() => {
    const map = new Map<string, CampusData[]>();
    for (const campus of filtered) {
      const list = map.get(campus.country) || [];
      list.push(campus);
      map.set(campus.country, list);
    }
    return countries
      .map(({ country }) => ({
        country,
        boards: map.get(country) || [],
      }))
      .filter((g) => g.boards.length > 0);
  }, [filtered, countries]);

  return (
    <div className="space-y-12">
      {/* Search + Country Filter Bar */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={15}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search campus confession board, city, or topic..."
              aria-label="Search confession boards"
              className="w-full rounded-full border border-white/[0.1] bg-white/[0.04] py-2.5 pl-10 pr-10 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#ff94bc]/60 focus:bg-white/[0.06]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <p className="text-xs font-medium text-zinc-400">
            Showing <span className="text-white">{filtered.length}</span> of {campuses.length}{' '}
            boards
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCountry('All')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeCountry === 'All'
                ? 'border-white bg-white text-zinc-950'
                : 'border-white/[0.09] bg-white/[0.03] text-zinc-300 hover:border-white/[0.2] hover:text-white'
            }`}
          >
            <span>All</span>
            <span
              className={`font-mono text-[10px] ${
                activeCountry === 'All' ? 'text-zinc-600' : 'text-zinc-500'
              }`}
            >
              {campuses.length}
            </span>
          </button>
          {countries.map(({ country, count }) => {
            const active = activeCountry === country;
            return (
              <button
                key={country}
                type="button"
                onClick={() => setActiveCountry(country)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-white bg-white text-zinc-950'
                    : 'border-white/[0.09] bg-white/[0.03] text-zinc-300 hover:border-white/[0.2] hover:text-white'
                }`}
              >
                <span>{country}</span>
                <span
                  className={`font-mono text-[10px] ${
                    active ? 'text-zinc-600' : 'text-zinc-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {grouped.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] px-6 py-14 text-center">
          <p className="text-base font-semibold text-white">No boards matched “{query}”</p>
          <p className="mt-2 text-sm text-zinc-400">
            Try another university or city, or browse the global confessions feed.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCountry('All');
              }}
              className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              Reset filters
            </button>
            <Link
              href="/confessions"
              className="rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.08]"
            >
              Open global confessions
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-16">
          {grouped.map(({ country, boards }) => (
            <section
              key={country}
              id={country.toLowerCase().replace(/\s+/g, '-')}
              className="scroll-mt-24"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#ff94bc]">
                    Confession boards
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                    {country}
                  </h2>
                </div>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-400">
                  {boards.length} {boards.length === 1 ? 'board' : 'boards'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {boards.map((campus) => (
                  <article
                    key={campus.slug}
                    className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-200 hover:border-[#ff94bc]/40 hover:bg-white/[0.05]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
                          {campus.shortName} Tea
                        </span>
                        <span className="flex items-center gap-1 truncate text-[11px] text-zinc-500">
                          <MapPin size={11} className="shrink-0" aria-hidden="true" />
                          <span className="truncate">{campus.location.split(',')[0]}</span>
                        </span>
                      </div>

                      <h3 className="mt-3 text-[16px] font-semibold leading-snug tracking-[-0.01em] text-white">
                        <Link
                          href={`/tea/${campus.slug}`}
                          className="transition-colors group-hover:text-[#ffbbd7]"
                        >
                          {campus.name} Confessions
                        </Link>
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {campus.popularTopics.slice(0, 3).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-zinc-400"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-3.5">
                      <Link
                        href={`/tea/${campus.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white hover:text-zinc-950"
                      >
                        <MessageCircle size={13} aria-hidden="true" />
                        <span>Open board</span>
                      </Link>
                      <Link
                        href={`/campus/${campus.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/[0.1] bg-transparent px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#ff94bc]/50 hover:text-[#ffbbd7]"
                      >
                        <Compass size={13} aria-hidden="true" />
                        <span>Campus hub</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Subtle Bottom Helper */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-6 py-5">
        <p className="text-sm text-zinc-300">
          Want the bigger picture on campus confessions culture and safety?
        </p>
        <Link
          href="/blog/anonymous-college-confessions-india-guide"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffbbd7] transition-colors hover:text-white"
        >
          <span>Read the confessions guide</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};
