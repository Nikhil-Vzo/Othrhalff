'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { CompatibilityPair, PersonalityType } from '../data/personalityTypes';
import { compatibilitySlug } from '../compatibility';

interface PairEntry {
  slug: string;
  pair: CompatibilityPair;
}

interface GroupedEntry {
  typeA: PersonalityType;
  pairs: PairEntry[];
}

interface CompatibilityDirectoryClientProps {
  types: PersonalityType[];
  groupedPairs: GroupedEntry[];
}

const TIERS: ('All' | CompatibilityPair['chemistryTier'])[] = [
  'All',
  'Peak Synergy',
  'Dynamic Chemistry',
  'Complementary Balance',
  'Growth Catalyst',
];

function getTierBadgeClasses(tier: CompatibilityPair['chemistryTier']) {
  switch (tier) {
    case 'Peak Synergy':
      return 'border-[#ff94bc]/35 bg-[#ff94bc]/10 text-[#ffbbd7]';
    case 'Dynamic Chemistry':
      return 'border-violet-400/30 bg-violet-500/10 text-violet-200';
    case 'Complementary Balance':
      return 'border-sky-400/25 bg-sky-500/10 text-sky-200';
    default:
      return 'border-amber-400/25 bg-amber-500/10 text-amber-200';
  }
}

export const CompatibilityDirectoryClient: React.FC<CompatibilityDirectoryClientProps> = ({
  types,
  groupedPairs,
}) => {
  const [pickA, setPickA] = useState('INFP');
  const [pickB, setPickB] = useState('INTJ');
  const [activeTier, setActiveTier] = useState<(typeof TIERS)[number]>('All');
  const [activeType, setActiveType] = useState<string>('All');

  const allPairs = useMemo(
    () => groupedPairs.flatMap((g) => g.pairs),
    [groupedPairs]
  );

  const selectedSlug = compatibilitySlug(pickA, pickB);
  const selectedMatch = useMemo(() => {
    const direct = allPairs.find((p) => p.slug === selectedSlug);
    return direct?.pair || null;
  }, [allPairs, selectedSlug]);

  const filteredGroups = useMemo(() => {
    if (activeType === 'All' && activeTier === 'All') {
      return groupedPairs;
    }
    // Each URL appears once in the directory. A type can be on either side of a pair.
    const selected = types.find(t => t.code === activeType);
    const groups = selected ? [{
      typeA: selected,
      pairs: allPairs.filter(({ pair }) => pair.typeA.code === activeType || pair.typeB.code === activeType),
    }] : groupedPairs;
    return groups
      .map((g) => ({
        ...g,
        pairs: g.pairs.filter((p) => activeTier === 'All' || p.pair.chemistryTier === activeTier),
      }))
      .filter((g) => g.pairs.length > 0);
  }, [groupedPairs, allPairs, types, activeType, activeTier]);

  const shownCount = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.pairs.length, 0),
    [filteredGroups]
  );

  return (
    <div className="space-y-14">
      {/* Interactive Quick Pair Finder */}
      <div className="rounded-3xl border border-white/[0.1] bg-gradient-to-b from-white/[0.05] to-white/[0.02] p-6 backdrop-blur-2xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-[#ffbbd7]">
            <Sparkles size={14} aria-hidden="true" />
            <span>Quick pair finder</span>
          </div>
          {selectedMatch && (
            <span
              className={`rounded-full border px-3 py-0.5 font-mono text-[11px] font-medium ${getTierBadgeClasses(
                selectedMatch.chemistryTier
              )}`}
            >
              {selectedMatch.score}% · {selectedMatch.chemistryTier}
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr_auto]">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">First type</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#14141a] px-3.5 py-2.5">
              <img
                src={`/vibe-art/${pickA.toLowerCase()}.svg`}
                alt=""
                width={30}
                height={30}
                className="shrink-0"
              />
              <select
                value={pickA}
                onChange={(e) => setPickA(e.target.value)}
                aria-label="First personality type"
                className="w-full bg-transparent text-sm font-medium text-white outline-none"
              >
                {types.map((t) => (
                  <option key={t.code} value={t.code} className="bg-[#14141a] text-white">
                    {t.code} — {t.name}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <span className="hidden pb-3 text-center text-sm font-medium text-zinc-500 md:block">
            &amp;
          </span>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Second type</span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#14141a] px-3.5 py-2.5">
              <img
                src={`/vibe-art/${pickB.toLowerCase()}.svg`}
                alt=""
                width={30}
                height={30}
                className="shrink-0"
              />
              <select
                value={pickB}
                onChange={(e) => setPickB(e.target.value)}
                aria-label="Second personality type"
                className="w-full bg-transparent text-sm font-medium text-white outline-none"
              >
                {types.map((t) => (
                  <option key={t.code} value={t.code} className="bg-[#14141a] text-white">
                    {t.code} — {t.name}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <Link
            href={`/compatibility/${selectedSlug}`}
            className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#fff2f7] px-6 text-sm font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            <span>Compare</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {selectedMatch && (
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">{selectedMatch.summary}</p>
        )}
      </div>

      {/* Filters */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TIERS.map((tier) => {
              const active = activeTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setActiveTier(tier)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-white bg-white text-zinc-950'
                      : 'border-white/[0.09] bg-white/[0.03] text-zinc-300 hover:border-white/[0.2] hover:text-white'
                  }`}
                >
                  {tier}
                </button>
              );
            })}
          </div>
          <p className="text-xs font-medium text-zinc-400">
            Showing <span className="text-white">{shownCount}</span> of {allPairs.length} pairings
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveType('All')}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
              activeType === 'All'
                ? 'border-[#ff94bc]/60 bg-[#ff94bc]/15 text-[#ffbbd7]'
                : 'border-white/[0.08] bg-white/[0.025] text-zinc-400 hover:border-white/[0.2] hover:text-white'
            }`}
          >
            All types
          </button>
          {types.map((t) => {
            const active = activeType === t.code;
            return (
              <button
                key={t.code}
                type="button"
                onClick={() => setActiveType(active ? 'All' : t.code)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#ff94bc]/60 bg-[#ff94bc]/15 text-[#ffbbd7]'
                    : 'border-white/[0.08] bg-white/[0.025] text-zinc-400 hover:border-white/[0.2] hover:text-white'
                }`}
              >
                {t.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Canonical Pairings */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] px-6 py-12 text-center">
          <p className="text-base font-semibold text-white">No pairings match those filters</p>
          <p className="mt-2 text-sm text-zinc-400">
            Reset the filters to view all 136 pairings.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTier('All');
              setActiveType('All');
            }}
            className="mt-5 rounded-full bg-[#fff2f7] px-5 py-2.5 text-xs font-semibold text-[#151017] transition-colors hover:bg-[#ffbbd7]"
          >
            Show all pairings
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredGroups.map(({ typeA, pairs }) => (
            <section
              key={typeA.code}
              id={typeA.code.toLowerCase()}
              className="scroll-mt-24 rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
                <div className="flex items-center gap-4">
                  <img
                    src={`/vibe-art/${typeA.code.toLowerCase()}.svg`}
                    alt=""
                    width={52}
                    height={52}
                    className="shrink-0"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#ff94bc]">
                        {typeA.code}
                      </span>
                      <span className="text-xs text-zinc-500">· {typeA.archetype}</span>
                    </div>
                    <h2 className="mt-0.5 text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl">
                      {typeA.name}
                    </h2>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/vibe/${typeA.code.toLowerCase()}`}
                    className="text-xs font-medium text-zinc-400 transition-colors hover:text-[#ffbbd7]"
                  >
                    Read {typeA.code} guide
                  </Link>
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 font-mono text-[10px] text-zinc-400">
                    {pairs.length} {pairs.length === 1 ? 'pair' : 'pairs'}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {pairs.map(({ slug, pair }) => {
                  const partner = pair.typeA.code === typeA.code ? pair.typeB : pair.typeA;
                  return (
                  <Link
                    key={slug}
                    href={`/compatibility/${slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 transition-all duration-200 hover:border-[#ff94bc]/40 hover:bg-white/[0.055]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <img
                          src={`/vibe-art/${partner.code.toLowerCase()}.svg`}
                          alt=""
                          width={24}
                          height={24}
                          loading="lazy"
                          className="shrink-0"
                        />
                        <span className="font-mono text-xs font-semibold text-white">
                          {typeA.code} + {partner.code}
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${getTierBadgeClasses(
                          pair.chemistryTier
                        )}`}
                      >
                        {pair.score}%
                      </span>
                    </div>
                    <p className="mt-2.5 truncate text-xs text-zinc-400">{partner.name}</p>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500 transition-colors group-hover:text-[#ffbbd7]">
                      <span className="truncate">{pair.chemistryTier}</span>
                      <ArrowRight
                        size={12}
                        className="shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
