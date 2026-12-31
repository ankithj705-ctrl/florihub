import React from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  FLOWERS,
  formatINR,
  formatQty,
  getRegionMeta,
  getVillagesForRegion,
} from '../data/catalog';
import {
  buildSettlementWhatsAppSummary,
  computeMicroLotPools,
  filterByRegion,
  getEffectiveRate,
} from '../services/dataService';
import { FloriHubState, Village } from '../types/florihub';

interface SettlementsSlipPageProps {
  state: FloriHubState;
  onToggleSettlementStatus: (settlementId: string) => void;
  onNotify: (msg: string) => void;
}

export const SettlementsSlipPage: React.FC<SettlementsSlipPageProps> = ({
  state,
  onToggleSettlementStatus,
  onNotify,
}) => {
  const region = state.selectedRegion;
  const regionMeta = getRegionMeta(region);
  const availableVillages = getVillagesForRegion(region);
  const regionSettlements = filterByRegion(state.settlements, region);

  const [villageFilter, setVillageFilter] = React.useState<'All' | Village>('All');
  const [statusFilter, setStatusFilter] = React.useState<'All' | 'Pending' | 'Settled'>('All');
  const [copied, setCopied] = React.useState(false);
  const [showPreview, setShowPreview] = React.useState(false);

  React.useEffect(() => {
    if (villageFilter !== 'All' && !availableVillages.includes(villageFilter)) {
      setVillageFilter('All');
    }
  }, [region, villageFilter, availableVillages]);

  const pools = computeMicroLotPools(state, region);
  const malligePool = pools.find((p) => p.flowerType === 'mallige')!;
  const jajjiPool = pools.find((p) => p.flowerType === 'jajji')!;
  const malligeRate = getEffectiveRate(state, region, 'mallige');
  const whatsappSummary = buildSettlementWhatsAppSummary(state, region);

  const filteredSettlements = regionSettlements.filter((s) => {
    if (villageFilter !== 'All' && s.village !== villageFilter) return false;
    if (statusFilter !== 'All' && s.status !== statusFilter) return false;
    return true;
  });

  const totalGross = filteredSettlements.reduce((sum, s) => sum + s.grossAmount, 0);
  const totalNet = filteredSettlements.reduce((sum, s) => sum + s.netPayout, 0);
  const settledTotal = regionSettlements.filter((s) => s.status === 'Settled').length;
  const batchRef =
    region === 'mangalore'
      ? 'FH-DK-MNG-2026-W52'
      : region === 'udupi'
        ? 'FH-GI70-UDUPI-2026-W52'
        : 'FH-TULUNADU-2026-W52';

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(whatsappSummary);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = whatsappSummary;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify('WhatsApp summary copied! Ready to paste into Association group.');
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-marigold-100 px-3 py-1 text-xs font-bold text-marigold-800">
              <Award className="h-3.5 w-3.5" />
              Settlements &amp; GI No. 70 Export Slip
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-botanical-900 sm:text-3xl">
              Transparent Payouts &amp; GI Traceability
            </h1>
            <p className="text-sm text-ink-muted">
              Every rupee earned passes directly to growers with ₹0 hidden commission. Print or share batch summaries in one tap.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleCopySummary}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-botanical-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-botanical-700"
            >
              {copied ? (
                <Check className="h-4 w-4 text-marigold-300" />
              ) : (
                <ClipboardCopy className="h-4 w-4 text-marigold-300" />
              )}
              {copied ? 'Summary Copied!' : 'Copy WhatsApp Summary'}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => window.print()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-jasmine-300 bg-white px-4 py-2.5 text-sm font-bold text-botanical-900 hover:bg-jasmine-100"
            >
              <Printer className="h-4 w-4" />
              Print Slip
            </motion.button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* GI No. 70 Udupi Mallige Export Batch Slip */}
        <section className="min-w-0 xl:col-span-5">
          <div className="print-slip overflow-hidden rounded-2xl border-2 border-botanical-800 bg-white shadow-card">
            {/* Certificate Header */}
            <div className="bg-botanical-900 px-5 py-4 text-white">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-marigold-300">
                    Geographical Indication Export Batch Slip
                  </div>
                  <h2 className="mt-0.5 text-xl font-extrabold tracking-tight">
                    GI No. 70 &bull; Udupi Mallige
                  </h2>
                  <p className="text-xs text-botanical-200 lang-kn">
                    ಉಡುಪಿ ಮಲ್ಲಿಗೆ — ಶಂಕರಪುರ ಬೆಳೆಗಾರರ ಒಕ್ಕೂಟ
                  </p>
                </div>
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border-2 border-marigold-400 bg-botanical-800 text-center">
                  <Sparkles className="h-4 w-4 text-marigold-300" />
                  <span className="font-mono text-[9px] font-extrabold text-marigold-200">
                    GI 70
                  </span>
                </div>
              </div>
            </div>

            {/* Slip Body */}
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between border-b border-dashed border-jasmine-400 pb-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                    Batch Reference
                  </div>
                  <div className="font-mono text-sm font-extrabold text-botanical-900">
                    {batchRef}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                    Issue Date
                  </div>
                  <div className="font-mono text-sm font-bold text-ink">31 Dec 2026</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-jasmine-100 p-3.5 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase text-ink-subtle">
                    Mallige Pooled
                  </div>
                  <div className="font-mono text-lg font-extrabold text-botanical-900">
                    {formatQty(malligePool.totalBaseQuantity)} Atte
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-botanical-700">
                    ({malligePool.chenduEquivalent} Chendu)
                  </div>
                </div>
                <div className="border-l border-jasmine-300 pl-3">
                  <div className="text-[10px] font-bold uppercase text-ink-subtle">
                    Jajji (Pink Jasmine)
                  </div>
                  <div className="font-mono text-lg font-extrabold text-botanical-900">
                    {formatQty(jajjiPool.totalBaseQuantity)} Atte
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-botanical-700">
                    ({jajjiPool.chenduEquivalent} Chendu)
                  </div>
                </div>
              </div>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Active Region</dt>
                  <dd className="text-right font-bold text-ink">{regionMeta.label}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Origin Areas</dt>
                  <dd className="text-right font-bold text-ink">
                    {malligePool.villages.length > 0
                      ? malligePool.villages.join(', ')
                      : region === 'mangalore'
                        ? 'Adyar, Surathkal'
                        : 'Shankarapura, Shirva'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">First-Mile Transport</dt>
                  <dd className="text-right font-bold text-ink">
                    Verified Auto-Rickshaw Cluster (Bay A/B)
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Export Dispatch Hub</dt>
                  <dd className="text-right font-bold text-ink">
                    Mangalore Int’l Airport Cargo (Bajpe)
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Platform Commission</dt>
                  <dd className="font-mono font-extrabold text-emerald-700">₹0 (Zero Fee)</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Mallige Fixed Rate</dt>
                  <dd className="font-mono font-bold text-botanical-900">
                    {formatINR(malligeRate.floriHubRate)} / Atte ({formatINR(malligeRate.floriHubRate / 4)} / Chendu)
                  </dd>
                </div>
              </dl>

              {/* Vector Seal & Geometric Verification Code */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-botanical-200 bg-botanical-50/70 p-3">
                <div className="flex items-center gap-2.5">
                  {/* Minimal geometric batch matrix SVG */}
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 24 24"
                    className="shrink-0 rounded bg-white p-1 border border-botanical-200"
                    aria-label="GI Batch Verification Seal"
                  >
                    <rect x="2" y="2" width="7" height="7" fill="#144433" />
                    <rect x="4" y="4" width="3" height="3" fill="#FCFBF7" />
                    <rect x="15" y="2" width="7" height="7" fill="#144433" />
                    <rect x="17" y="4" width="3" height="3" fill="#FCFBF7" />
                    <rect x="2" y="15" width="7" height="7" fill="#144433" />
                    <rect x="4" y="17" width="3" height="3" fill="#FCFBF7" />
                    <rect x="11" y="11" width="3" height="3" fill="#D97706" />
                    <rect x="15" y="15" width="3" height="3" fill="#144433" />
                    <rect x="19" y="19" width="3" height="3" fill="#144433" />
                    <rect x="15" y="19" width="2" height="3" fill="#144433" />
                    <rect x="11" y="4" width="2" height="5" fill="#144433" />
                    <rect x="11" y="16" width="2" height="5" fill="#144433" />
                  </svg>
                  <div className="leading-tight">
                    <div className="text-[11px] font-extrabold text-botanical-900">
                      Traceability Verified (Demo)
                    </div>
                    <div className="text-[10px] text-ink-muted">
                      Shankarapura Mallige Association &bull; SCEM Spark
                    </div>
                  </div>
                </div>
                <ShieldCheck className="h-5 w-5 shrink-0 text-botanical-700" />
              </div>

              <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-jasmine-200 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="min-h-[44px] text-xs font-bold text-botanical-700 hover:underline"
                >
                  {showPreview ? 'Hide WhatsApp text' : 'Preview WhatsApp summary text'}
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCopySummary}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-marigold-100 px-3 py-1.5 text-xs font-bold text-marigold-800 hover:bg-marigold-200"
                >
                  <ClipboardCopy className="h-3.5 w-3.5" />
                  {copied ? 'Copied' : 'One-Tap Copy'}
                </motion.button>
              </div>

              {showPreview && (
                <pre className="no-print whitespace-pre-wrap rounded-xl border border-jasmine-300 bg-jasmine-50 p-3 font-sans text-xs leading-relaxed text-ink">
                  {whatsappSummary}
                </pre>
              )}
            </div>
          </div>
        </section>

        {/* Weekly Transparent Grower Settlement Ledger */}
        <section className="no-print min-w-0 space-y-4 rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card sm:p-5 xl:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-botanical-900">
                Weekly Grower Settlement Ledger
              </h2>
              <p className="text-xs text-ink-muted">
                {regionMeta.label} &bull; 25 Dec – 31 Dec 2026 &bull; {settledTotal}/{regionSettlements.length} settled
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
              ₹0 Hidden Commission
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 border-y border-jasmine-200 py-3">
            <select
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value as 'All' | Village)}
              className="min-h-[44px] rounded-lg border border-jasmine-300 bg-jasmine-50 px-3 py-1.5 text-xs font-bold text-ink"
              aria-label="Filter by village"
            >
              <option value="All">All Areas ({regionMeta.shortLabel})</option>
              {availableVillages.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <div className="flex gap-1">
              {(['All', 'Pending', 'Settled'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${statusFilter === st
                    ? 'bg-botanical-800 text-white'
                    : 'bg-jasmine-100 text-ink-muted hover:bg-botanical-50'
                    }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Summary Strip */}
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-botanical-50 p-3 text-center">
            <div>
              <div className="text-[10px] font-bold uppercase text-botanical-700">Gross Value</div>
              <div className="font-mono text-base font-extrabold text-botanical-900 tabular-nums">
                {formatINR(totalGross)}
              </div>
            </div>
            <div className="border-x border-botanical-200">
              <div className="text-[10px] font-bold uppercase text-botanical-700">Commission</div>
              <div className="font-mono text-base font-extrabold text-emerald-700">₹0</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase text-botanical-700">Net to Growers</div>
              <div className="font-mono text-base font-extrabold text-botanical-900 tabular-nums">
                {formatINR(totalNet)}
              </div>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="overflow-x-auto clean-scroll">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-jasmine-300 bg-jasmine-100 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="rounded-tl-lg px-3 py-2.5">Grower &amp; Village</th>
                  <th className="px-3 py-2.5">Volume</th>
                  <th className="px-3 py-2.5 text-right">Gross</th>
                  <th className="px-3 py-2.5 text-right">Fee</th>
                  <th className="px-3 py-2.5 text-right">Net Payout</th>
                  <th className="rounded-tr-lg px-3 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-jasmine-200">
                {filteredSettlements.map((row) => {
                  const fl = FLOWERS[row.flowerType];
                  const isSettled = row.status === 'Settled';
                  return (
                    <tr key={row.id} className="hover:bg-botanical-50/40">
                      <td className="px-3 py-3">
                        <div className="font-bold text-botanical-950">{row.growerName}</div>
                        <div className="text-[11px] text-ink-muted">
                          {row.village} &bull; {row.paymentMode}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-mono font-bold text-ink">
                          {formatQty(row.totalBaseQuantity)} {row.unit}
                        </div>
                        <div className="text-[11px] text-ink-muted">{fl.nameEn.split(' ')[0]}</div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold text-ink tabular-nums">
                        {formatINR(row.grossAmount)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-bold text-emerald-700">
                        ₹0
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-extrabold text-botanical-900 tabular-nums">
                        {formatINR(row.netPayout)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => onToggleSettlementStatus(row.id)}
                          className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${isSettled
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-marigold-100 text-marigold-800 hover:bg-marigold-200'
                            }`}
                        >
                          {isSettled && <CheckCircle2 className="h-3 w-3" />}
                          {row.status}
                        </motion.button>
                      </td>
                    </tr>
                  );
                })}
                {filteredSettlements.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-ink-muted">
                      No settlement records match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
