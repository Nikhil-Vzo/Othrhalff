'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  MapPin,
  MessageCircle,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { CampusData } from '../data/campuses';

interface CampusDirectoryItem {
  campus: CampusData;
  tagline: string;
}

interface CampusDirectoryClientProps {
  items: CampusDirectoryItem[];
  countries: { country: string; count: number }[];
}

export const CampusDirectoryClient: React.FC<CampusDirectoryClientProps> = ({
  items,
  countries,
}) => {
  const [query, setQuery] = useState('');
  const [activeCountry, setActiveCountry] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(({ campus, tagline }) => {
      if (activeCountry !== 'All' && campus.country !== activeCountry) return false;
      if (!q) return true;
      return (
        campus.name.toLowerCase().includes(q) ||
        campus.shortName.toLowerCase().includes(q) ||
        campus.location.toLowerCase().includes(q) ||
        campus.country.toLowerCase().includes(q) ||
        campus.popularTopics.some((t) => t.toLowerCase().includes(q)) ||
        tagline.toLowerCase().includes(q)
      );
    });
  }, [items, query, activeCountry]);

  const grouped = useMemo(() => {
    const map = new Map<string, CampusDirectoryItem[]>();
    for (const item of filtered) {
      const list = map.get(item.campus.country) || [];
      list.push(item);
      map.set(item.campus.country, list);
    }
    return countries
      .map(({ country }) => ({
        country,
        campuses: map.get(country) || [],
      }))
      .filter((g) => g.campuses.length > 0);
  }, [filtered, countries]);

  return (
    <div className="space-y-12">
      {/* Search + Country Pill Bar */}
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
              placeholder="Search university, city, or campus spot..."
              aria-label="Search universities"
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
            Showing <span className="text-white">{filtered.length}</span> of {items.length}{' '}
            universities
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
              {items.length}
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

      {/* Empty state */}
      {grouped.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] px-6 py-14 text-center">
          <p className="text-base font-semibold text-white">No campuses matched “{query}”</p>
          <p className="mt-2 text-sm text-zinc-400">
            Try a different city or university name, or request your campus to be added.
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
              href="/contact"
              className="rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.08]"
            >
              Request your campus
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-16">
          {grouped.map(({ country, campuses }) => (
            <section
              key={country}
              id={country.toLowerCase().replace(/\s+/g, '-')}
              className="scroll-mt-24"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#ff94bc]">
                    Region
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                    {country}
                  </h2>
                </div>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-zinc-400">
                  {campuses.length} {campuses.length === 1 ? 'campus' : 'campuses'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {campuses.map(({ campus, tagline }) => (
                  <article
                    key={campus.slug}
                    className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-200 hover:border-[#ff94bc]/40 hover:bg-white/[0.05]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ff94bc]" aria-hidden="true" />
                          {campus.shortName}
                        </span>
                        <span className="text-[11px] text-zinc-500">{campus.type}</span>
                      </div>

                      <h3 className="mt-3 text-[16px] font-semibold leading-snug tracking-[-0.01em] text-white">
                        <Link
                          href={`/campus/${campus.slug}`}
                          className="transition-colors group-hover:text-[#ffbbd7]"
                        >
                          {campus.name}
                        </Link>
                      </h3>

                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-zinc-400">
                        {tagline}
                      </p>

                      <div className="mt-3.5 space-y-1 text-xs text-zinc-500">
                        <p className="flex items-center gap-1.5">
                          <MapPin size={13} className="shrink-0 text-zinc-500" aria-hidden="true" />
                          <span>{campus.location}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Users size={13} className="shrink-0 text-zinc-500" aria-hidden="true" />
                          <span>{campus.studentsCount} campus size</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-3.5">
                      <Link
                        href={`/campus/${campus.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white hover:text-zinc-950"
                      >
                        <Compass size={13} aria-hidden="true" />
                        <span>Campus Hub</span>
                      </Link>
                      <Link
                        href={`/tea/${campus.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/[0.1] bg-transparent px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#ff94bc]/50 hover:text-[#ffbbd7]"
                      >
                        <MessageCircle size={13} aria-hidden="true" />
                        <span>Campus Tea</span>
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
          Want to figure out your campus vibe before joining a hub?
        </p>
        <Link
          href="/vibe"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffbbd7] transition-colors hover:text-white"
        >
          <span>Take the campus personality quiz</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};
