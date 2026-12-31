import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  Flower2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import { ScrollReveal } from '../components/ScrollReveal';
import { TiltCard } from '../components/TiltCard';
import { FLOWER_LIST, formatINR, formatQty, getRateDifferencePercent, getRegionMeta } from '../data/catalog';
import { computeMicroLotPools, filterByRegion, getEffectiveRate } from '../services/dataService';
import { DemoRole, FloriHubState, PageId } from '../types/florihub';

interface HomePageProps {
  state: FloriHubState;
  onNavigate: (page: PageId, role?: DemoRole) => void;
  onOpenBuyerTab: (tab: 'bulk' | 'stall') => void;
}

export const HomePage: React.FC<HomePageProps> = ({ state, onNavigate, onOpenBuyerTab }) => {
  const region = state.selectedRegion;
  const regionMeta = getRegionMeta(region);
  const pools = computeMicroLotPools(state, region);
  const totalPledges = filterByRegion(state.pledges, region).length;
  const totalPooledCrates = pools.reduce((s, p) => s + p.crateCount, 0);
  const totalGuaranteedValue = filterByRegion(state.settlements, region).reduce(
    (s, r) => s + r.netPayout,
    0
  );
  const rescuedCount = filterByRegion(state.rescues, region).length;

  return (
    <div className="space-y-7 sm:space-y-9">
      {/* Hero Section with Lightweight 3D Layered Depth */}
      <section className="relative overflow-hidden rounded-2xl border border-botanical-800/15 bg-gradient-to-br from-botanical-900 via-botanical-800 to-botanical-950 text-white shadow-card sm:rounded-3xl">
        {/* Ambient radial blooms (GPU-cheap CSS gradients, non-interactive) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-marigold-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl"
        />

        {/* Floating translucent jasmine/marigold 3D depth chips (desktop/tablet decorative, behind content) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[40%] top-6 hidden lg:block animate-float-slow"
        >
          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-jasmine-100/90 shadow-lg backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-marigold-300" />
            <span>GI No. 70 Verified</span>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-[44%] hidden lg:block animate-float-alt"
        >
          <div className="flex items-center gap-1.5 rounded-full border border-marigold-300/25 bg-marigold-400/15 px-3 py-1.5 text-[11px] font-semibold text-marigold-200 shadow-lg backdrop-blur-md">
            <Flower2 className="h-3.5 w-3.5" />
            <span>4 Chendu = 1 Atte</span>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-10 hidden h-28 w-28 rotate-12 rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-sm sm:block"
        />

        <div className="relative z-10 grid gap-6 px-4 py-6 sm:px-8 sm:py-10 lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-10 lg:py-11">
          <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-7">
            <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border border-botanical-600/60 bg-botanical-950/50 px-3 py-1.5 text-[11px] font-semibold text-marigold-300 sm:gap-2 sm:px-3.5 sm:text-xs">
              <Award className="h-3.5 w-3.5 shrink-0" />
              <span>Team Spark &bull; Sahyadri College of Engineering &amp; Management</span>
            </div>

            <h1 className="text-[1.7rem] font-extrabold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.65rem]">
              Cutting post-harvest flower loss from{' '}
              <span className="text-marigold-300">40%</span> to{' '}
              <span className="underline decoration-marigold-400 decoration-4 underline-offset-4">
                under 10%
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-botanical-100 sm:text-base lg:text-lg">
              FloriHub connects coastal Karnataka growers of <strong className="text-white">Udupi Mallige (GI No. 70)</strong>{' '}
              and <strong className="text-white">Jajji (Pink Jasmine)</strong> across{' '}
              {region === 'mangalore'
                ? 'Adyar, Vamanjoor, Mulki, Surathkal, Bantwal, Puttur & Moodbidri'
                : region === 'udupi'
                  ? 'Shankarapura, Shirva, Innanje & Katapady'
                  : 'Mangalore (DK) and Udupi coastal villages'}{' '}
              with auto-rickshaw drivers and Car Street stalls — with{' '}
              <strong className="text-marigold-300">₹0 hidden commission</strong>.
            </p>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('grower', 'grower')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-marigold-400 px-5 py-3 text-sm font-extrabold text-botanical-950 shadow-sm transition-colors hover:bg-marigold-300"
              >
                <Flower2 className="h-4 w-4" />
                Pledge Morning Harvest
                <ArrowRight className="h-4 w-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  onOpenBuyerTab('stall');
                  onNavigate('buyer', 'seller');
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-botanical-500/70 bg-botanical-800/80 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-botanical-700"
              >
                <Store className="h-4 w-4 text-marigold-300" />
                Car Street Arrivals
              </motion.button>
            </div>
          </div>

          {/* Interactive 3D Tilt Hero Live Snapshot Card with Layered Perspective Backplate */}
          <div className="relative min-w-0 lg:col-span-5">
            {/* Subtle offset 3D depth backplate */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 hidden rounded-[1.25rem] border border-white/10 bg-white/[0.04] md:block"
              style={{ transform: 'translate3d(10px, 12px, -20px) rotate(2deg)' }}
            />
            <TiltCard
              variant="dark"
              maxTilt={7}
              glareOpacity={0.2}
              className="relative rounded-2xl border border-botanical-500/40 bg-botanical-950/45 p-4 shadow-[0_18px_40px_rgba(9,32,24,0.45)] backdrop-blur-md sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-botanical-100 sm:text-xs">
                  Hero Live Snapshot
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-marigold-400/20 px-2.5 py-0.5 text-[11px] font-bold text-marigold-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-marigold-300" />
                  SIP Target
                </span>
              </div>

              <div className="mt-4 space-y-4 sm:mt-5">
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-medium text-botanical-100">Open-market katte loss</span>
                    <span className="font-mono text-base font-bold text-amber-200 tabular-nums sm:text-lg">
                      ~40%
                    </span>
                  </div>
                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-botanical-950/70 sm:h-4">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '40%' }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-amber-400/90"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-botanical-200">
                    Unmatched harvests, afternoon wilting &amp; surprise glut
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-semibold text-white">FloriHub pre-matched target</span>
                    <span className="font-mono text-base font-bold text-emerald-300 tabular-nums sm:text-lg">
                      &lt;10%
                    </span>
                  </div>
                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-botanical-950/70 sm:h-4">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '10%' }}
                      transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-emerald-400"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-botanical-200">
                    Early pledges + auto pooling + surplus oil/compost rescue
                  </p>
                </div>
              </div>

              {/* Live Demo Counters */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-botanical-600/40 pt-4 text-center">
                <div>
                  <div className="font-mono text-lg font-bold text-white tabular-nums sm:text-xl">
                    {totalPledges}
                  </div>
                  <div className="text-[10px] text-botanical-200 sm:text-[11px]">Pledges</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-marigold-300 tabular-nums sm:text-xl">
                    {totalPooledCrates}
                  </div>
                  <div className="text-[10px] text-botanical-200 sm:text-[11px]">Auto crates</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-emerald-300 tabular-nums sm:text-xl">
                    {rescuedCount}
                  </div>
                  <div className="text-[10px] text-botanical-200 sm:text-[11px]">Rescue logs</div>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* How It Works Flow — 3 Interactive 3D Tilt Cards */}
      <ScrollReveal className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-botanical-900 sm:text-2xl">
              How FloriHub connects coastal Karnataka
            </h2>
            <p className="text-xs text-ink-muted sm:text-sm">
              Built around existing auto-rickshaw routes and fee-free transparency — not forced apps.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-botanical-100 px-3 py-1 text-xs font-bold text-botanical-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Zero Middleman Markup
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Village Growers Pledge',
              desc: 'Farmers (or SHG volunteers) log morning Mallige, Jajji, Marigold, and Garland quantities in Kannada or English before 6:00 AM.',
              meta:
                region === 'mangalore'
                  ? 'Adyar • Vamanjoor • Mulki • Bantwal • Puttur'
                  : region === 'udupi'
                    ? 'Shankarapura • Shirva • Innanje • Katapady'
                    : 'Dakshina Kannada & Udupi Belt',
              icon: Flower2,
              accent: 'bg-botanical-100 text-botanical-800',
            },
            {
              step: '02',
              title: 'Auto-Rickshaw Micro-Pooling',
              desc: 'Small pledges auto-group into ventilated crate batches assigned to existing local auto-rickshaw drivers via WhatsApp dispatch slips.',
              meta: 'Same drivers • Better load factor',
              icon: Truck,
              accent: 'bg-marigold-100 text-marigold-800',
            },
            {
              step: '03',
              title: 'Confirmed Buyers & Stalls',
              desc: 'Bulk temples/events lock 20% deposit pre-orders while Car Street stall sellers see exact confirmed arrivals with ₹0 hidden fees.',
              meta: 'Car Street Market • Mangalore Events',
              icon: Store,
              accent: 'bg-emerald-100 text-emerald-800',
            },
          ].map((node, idx) => {
            const Icon = node.icon;
            return (
              <div key={node.step} className="relative min-w-0">
                <TiltCard
                  maxTilt={6}
                  glareOpacity={0.22}
                  className="flex h-full flex-col justify-between rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card transition-shadow hover:border-botanical-300 hover:shadow-[0_14px_30px_rgba(16,53,40,0.1)]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${node.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-ink-subtle">
                        STEP {node.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-botanical-900 sm:text-lg">
                      {node.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{node.desc}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 border-t border-jasmine-200 pt-3 text-xs font-semibold text-botanical-800">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-marigold-600" />
                    <span>{node.meta}</span>
                  </div>
                </TiltCard>
                {idx < 2 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 top-1/2 z-20 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-jasmine-300 bg-white text-botanical-700 shadow-sm md:flex"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollReveal>

      {/* Today's Live Rate Snapshot */}
      <ScrollReveal className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-botanical-900 sm:text-2xl">
              Today’s Live Rate Snapshot
            </h2>
            <p className="text-xs text-ink-muted sm:text-sm">
              {regionMeta.label} &bull; 31 Dec 2026 &bull; Fixed benchmark vs. local katte rate
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('dispatch', 'association')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-botanical-700 hover:bg-botanical-50 hover:text-botanical-900"
          >
            <TrendingUp className="h-4 w-4" />
            View 7-Day Price Trend
            <ArrowRight className="h-3.5 w-3.5" />
          </motion.button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FLOWER_LIST.map((flower) => {
            const pool = pools.find((p) => p.flowerType === flower.id);
            const rate = getEffectiveRate(state, region, flower.id);
            const pct = getRateDifferencePercent(rate.floriHubRate, rate.katteRate);
            return (
              <div
                key={flower.id}
                className="min-w-0 rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-base font-extrabold text-botanical-900">
                        {flower.nameEn}
                      </h3>
                      {flower.giTag && (
                        <span className="rounded bg-marigold-100 px-1.5 py-0.5 text-[10px] font-bold text-marigold-800">
                          {flower.giTag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-ink-muted lang-kn">{flower.nameKn}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                    +{pct}% vs katte
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-jasmine-100 p-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-botanical-700 sm:text-[11px]">
                      FloriHub Fixed
                    </div>
                    <div className="font-mono text-xl font-bold text-botanical-900 tabular-nums sm:text-2xl">
                      {formatINR(rate.floriHubRate)}
                    </div>
                    <div className="text-[11px] text-ink-muted">per {flower.baseUnit}</div>
                  </div>
                  <div className="border-l border-jasmine-300 pl-3">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-subtle sm:text-[11px]">
                      Est. Katte Rate
                    </div>
                    <div className="font-mono text-lg font-semibold text-ink-muted line-through decoration-amber-500/70 tabular-nums sm:text-xl">
                      {formatINR(rate.katteRate)}
                    </div>
                    <div className="text-[11px] text-ink-subtle">volatile daily</div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-muted">
                    Pooled today:{' '}
                    <strong className="font-mono text-ink tabular-nums">
                      {formatQty(pool?.totalBaseQuantity ?? 0)} {flower.baseUnit}
                    </strong>
                  </span>
                  <span className="font-semibold text-botanical-700">
                    {pool?.crateCount ?? 0} crate(s)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollReveal>

      {/* Field Visit Grounding Strip — 3D Tilt Insight Cards */}
      <ScrollReveal className="rounded-2xl border border-marigold-200 bg-marigold-50/70 p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-marigold-800 sm:text-xs">
              <Users className="h-3.5 w-3.5 shrink-0" />
              Field Insight &bull; Car Street Flower Market, Dec 4, 2026
            </div>
            <h3 className="text-base font-extrabold text-botanical-950 sm:text-lg">
              Three real-world findings shaping this prototype
            </h3>
          </div>
          <div className="text-xs font-semibold text-botanical-800">
            Weekly Ledger Tracked:{' '}
            <span className="font-mono text-sm font-bold text-botanical-900">
              {formatINR(totalGuaranteedValue)}
            </span>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            'Auto-rickshaw drivers already move flowers from villages to stalls — so FloriHub dispatches them instead of replacing them.',
            'Growers lack advance count visibility from stalls, causing morning gluts — pre-orders and pooled counts bridge that gap.',
            'Stall shopkeepers distrust fee-based apps — every FloriHub screen keeps ₹0 hidden commission front and center.',
          ].map((insight, i) => (
            <TiltCard
              key={i}
              maxTilt={5}
              glareOpacity={0.18}
              className="flex h-full items-start gap-2.5 rounded-xl border border-marigold-200/90 bg-white/95 p-3.5 text-xs leading-relaxed text-ink shadow-sm"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-botanical-700" />
              <span>{insight}</span>
            </TiltCard>
          ))}
        </div>
      </ScrollReveal>

      {/* Portal Launch Cards */}
      <ScrollReveal className="space-y-4">
        <h2 className="text-lg font-extrabold tracking-tight text-botanical-900 sm:text-2xl">
          Explore each FloriHub portal
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              title: 'Grower Portal',
              desc: 'English/Kannada harvest pledge, live cutoff timer & volunteer mode.',
              icon: Flower2,
              cta: 'Open Grower',
              onClick: () => onNavigate('grower', 'grower'),
            },
            {
              title: 'Bulk Buyers',
              desc: 'Assured buyback pre-orders with 20% demo deposit & fulfillment bar.',
              icon: ShoppingBag,
              cta: 'Pre-Order',
              onClick: () => {
                onOpenBuyerTab('bulk');
                onNavigate('buyer', 'buyer');
              },
            },
            {
              title: 'Car Street Stalls',
              desc: 'Exact confirmed morning arrivals & ₹0 hidden fee guarantee.',
              icon: Store,
              cta: 'View Arrivals',
              onClick: () => {
                onOpenBuyerTab('stall');
                onNavigate('buyer', 'seller');
              },
            },
            {
              title: 'Auto-Dispatch',
              desc: 'Micro-lot pooling, WhatsApp alerts, 7-day chart & glut rescue.',
              icon: Truck,
              cta: 'Open Board',
              onClick: () => onNavigate('dispatch', 'association'),
            },
            {
              title: 'GI Export Slip',
              desc: 'Weekly ₹0 commission ledger, GI No. 70 slip & WhatsApp share.',
              icon: ClipboardList,
              cta: 'View Slip',
              onClick: () => onNavigate('settlements', 'export'),
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.title}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={card.onClick}
                className="group flex min-h-[128px] flex-col justify-between rounded-2xl border border-jasmine-300 bg-white p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-botanical-400 hover:shadow-soft"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-botanical-50 text-botanical-800 transition-colors group-hover:bg-botanical-800 group-hover:text-marigold-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-extrabold text-botanical-900">{card.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{card.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-botanical-700 group-hover:text-botanical-900">
                  {card.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </ScrollReveal>
    </div>
  );
};
