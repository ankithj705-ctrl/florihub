import React from 'react';
import type { NewDispatchInput } from '../services/dataService';
import { motion } from 'motion/react';
import {
  Droplets,
  Layers,
  MessageCircle,
  Recycle,
  TrendingUp,
  Truck,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FLOWERS, FLOWER_LIST, formatINR, formatQty, getRegionMeta } from '../data/catalog';
import {
  buildDriverWhatsAppMessage,
  computeDriverCrateLoad,
  computeMicroLotPools,
  filterByRegion,
  getEffectivePriceHistory,
  getEffectiveRate,
} from '../services/dataService';
import {
  AutoDispatch,
  DataRegion,
  FloriHubState,
  FlowerTypeId,
  SurplusRescueLog,
} from '../types/florihub';
import { WhatsAppModal } from '../components/WhatsAppModal';

interface DispatchBoardPageProps {
  onDeleteDispatch: (dispatchId: string) => Promise<void> | void;
  onDeleteRescue: (rescueId: string) => Promise<void> | void;
  onAddDispatch: (input: NewDispatchInput) => Promise<void>;
  state: FloriHubState;
  onCycleDispatchStatus: (dispatchId: string) => void;
  onRecordDriverAlert?: (dispatchId: string) => void;
  onTriggerRescue: (
    region: DataRegion,
    flowerType: FlowerTypeId,
    quantity: number,
    route: SurplusRescueLog['route']
  ) => void;
}

export const DispatchBoardPage: React.FC<DispatchBoardPageProps> = ({
  state,
  onCycleDispatchStatus,
  onRecordDriverAlert,
  onTriggerRescue,
}) => {
  const region = state.selectedRegion;
  const regionMeta = getRegionMeta(region);
  const pools = computeMicroLotPools(state, region);
  const regionDispatches = filterByRegion(state.dispatches, region);
  const regionRescues = filterByRegion(state.rescues, region);

  const [chartFlower, setChartFlower] = React.useState<FlowerTypeId>('mallige');
  const [rescueFlower, setRescueFlower] = React.useState<FlowerTypeId>('mallige');
  const [rescueQty, setRescueQty] = React.useState<number>(3);
  const [rescueRegion, setRescueRegion] = React.useState<DataRegion>(
    region === 'all' ? 'mangalore' : region
  );
  React.useEffect(() => {
    if (region !== 'all') setRescueRegion(region);
  }, [region]);

  const [modalDispatch, setModalDispatch] = React.useState<AutoDispatch | null>(null);

  const selectedPool = pools.find((p) => p.flowerType === rescueFlower)!;

  // Keep default rescue qty sensibly aligned with surplus when switching flowers
  React.useEffect(() => {
    const p = pools.find((x) => x.flowerType === rescueFlower);
    if (p && p.netSurplusQty > 0) {
      setRescueQty(p.netSurplusQty);
    } else {
      setRescueQty(rescueFlower === 'marigold' ? 8 : rescueFlower === 'garlands' ? 4 : 2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rescueFlower, region]);

  const trendData = getEffectivePriceHistory(state, region, chartFlower);
  const chartFl = FLOWERS[chartFlower];
  const chartRate = getEffectiveRate(state, region, chartFlower);
  const katteVals = trendData.map((d) => d.katte);
  const minKatte = Math.min(...katteVals);
  const maxKatte = Math.max(...katteVals);

  const modalLoad = modalDispatch ? computeDriverCrateLoad(state, modalDispatch) : null;
  const modalMessage =
    modalDispatch && modalLoad ? buildDriverWhatsAppMessage(modalDispatch, modalLoad) : '';

  const handleOpenWhatsApp = (dispatch: AutoDispatch) => {
    onRecordDriverAlert?.(dispatch.id);
    setModalDispatch(dispatch);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-botanical-50 px-3 py-1 text-xs font-bold text-botanical-800">
              <Truck className="h-3.5 w-3.5" />
              Auto-Dispatch &amp; Association Board
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-botanical-900 sm:text-3xl">
              Micro-Lot Pooling &amp; Market Stabilization ({regionMeta.shortLabel})
            </h1>
            <p className="text-sm text-ink-muted">
              Combines small grower pledges into full auto-rickshaw crates, monitors katte volatility, and rescues surplus blooms.
            </p>
          </div>
        </div>
      </div>

      {/* Automatic Micro-Lot Pooling Summary */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-botanical-800" />
          <h2 className="text-xl font-extrabold text-botanical-900">
            Automatic Micro-Lot Pooling Summary
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {pools.map((pool) => {
            const fl = FLOWERS[pool.flowerType];
            return (
              <div
                key={pool.flowerType}
                className="rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-botanical-900">{fl.nameEn}</h3>
                    <p className="text-xs text-ink-muted">
                      {pool.pledgeCount} grower pledge(s) pooled
                    </p>
                  </div>
                  <span className="rounded-lg bg-botanical-800 px-2.5 py-1 font-mono text-xs font-bold text-marigold-300">
                    {pool.crateCount} Crate{pool.crateCount === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline justify-between rounded-xl bg-jasmine-100 px-3.5 py-3">
                  <div>
                    <div className="text-[11px] font-semibold text-ink-subtle">Pooled Volume</div>
                    <div className="font-mono text-2xl font-extrabold text-botanical-900 tabular-nums">
                      {formatQty(pool.totalBaseQuantity)}{' '}
                      <span className="text-sm font-semibold">{pool.unit}</span>
                    </div>
                    {pool.chenduEquivalent !== undefined && (
                      <div className="font-mono text-[11px] font-semibold text-botanical-700">
                        = {pool.chenduEquivalent} Chendu
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold text-ink-subtle">Batch Value</div>
                    <div className="font-mono text-lg font-bold text-botanical-800 tabular-nums">
                      {formatINR(pool.estimatedValue)}
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Villages Combined</span>
                    <span className="font-semibold text-ink">
                      {pool.villages.length > 0 ? pool.villages.join(', ') : 'None yet'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Pre-Order Demand</span>
                    <span className="font-mono font-semibold text-ink">
                      {formatQty(pool.preOrderedQty)} {pool.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-muted">Net Excess / Surplus</span>
                    <span
                      className={`font-mono font-bold ${pool.netSurplusQty > 0 ? 'text-marigold-700' : 'text-emerald-700'
                        }`}
                    >
                      {pool.netSurplusQty > 0
                        ? `${formatQty(pool.netSurplusQty)} ${pool.unit} surplus`
                        : 'Balanced (0 surplus)'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Auto-Rickshaw Pickup Board */}
      <section className="min-w-0 rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-botanical-900">
              Auto-Rickshaw Pickup Board
            </h2>
            <p className="text-xs text-ink-muted">
              Local drivers assigned by village cluster. Crate counts dynamically update with new pledges.
            </p>
          </div>
          <span className="rounded-full bg-marigold-100 px-3 py-1 text-xs font-bold text-marigold-800">
            Click status pill to advance
          </span>
        </div>

        <div className="overflow-x-auto clean-scroll">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-jasmine-300 bg-jasmine-100 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                <th className="rounded-tl-lg px-4 py-3">Driver &amp; Auto</th>
                <th className="px-4 py-3">Village Cluster &amp; Slot</th>
                <th className="px-4 py-3">Live Load</th>
                <th className="px-4 py-3">Status</th>
                <th className="rounded-tr-lg px-4 py-3 text-right">WhatsApp Dispatch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-jasmine-200">
              {regionDispatches.map((dsp) => {
                const load = computeDriverCrateLoad(state, dsp);
                return (
                  <tr key={dsp.id} className="hover:bg-botanical-50/40">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-botanical-950">{dsp.driverName}</div>
                      <div className="font-mono text-xs text-ink-muted">
                        {dsp.autoNumber} &bull; {dsp.phone}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-ink">
                        {dsp.villageCluster.join(', ')}
                      </div>
                      <div className="font-mono text-xs text-ink-muted">{dsp.pickupSlot}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-mono text-sm font-extrabold text-botanical-900">
                        {load.crates} crate{load.crates === 1 ? '' : 's'}
                      </div>
                      <div className="max-w-[200px] truncate text-xs text-ink-muted" title={load.summary}>
                        {load.summary}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onCycleDispatchStatus(dsp.id)}
                        className={`min-h-[44px] rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${dsp.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : dsp.status === 'En Route'
                            ? 'bg-marigold-100 text-marigold-800 hover:bg-marigold-200'
                            : 'bg-botanical-100 text-botanical-800 hover:bg-botanical-200'
                          }`}
                      >
                        {dsp.status}
                      </motion.button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleOpenWhatsApp(dsp)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-botanical-800 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-botanical-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-marigold-300" />
                          Send WhatsApp Alert
                        </motion.button>
                        {dsp.alertCount > 0 && (
                          <span className="font-mono text-[10px] font-semibold text-botanical-700">
                            Alerted {dsp.alertCount}&times; ({dsp.lastAlertSentAt})
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Split: 7-Day Price Trend + Surplus-Glut Rescue */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* 7-Day Price Trend Chart */}
        <section className="min-w-0 rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card sm:p-5 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 shrink-0 text-botanical-800" />
                <h2 className="text-base font-extrabold text-botanical-900 sm:text-lg">
                  7-Day Price Trend (Katte vs. FloriHub)
                </h2>
              </div>
              <p className="text-xs text-ink-muted">
                {regionMeta.label} &bull; 25 Dec – 31 Dec 2026 &bull; INR per {chartFl.baseUnit}
              </p>
            </div>
            <div className="flex w-full gap-1 overflow-x-auto rounded-lg bg-jasmine-200 p-1 sm:w-auto clean-scroll">
              {FLOWER_LIST.map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => setChartFlower(fl.id)}
                  className={`relative min-h-[44px] flex-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[36px] sm:flex-none ${chartFlower === fl.id
                    ? 'text-white'
                    : 'text-ink-muted hover:text-botanical-900'
                    }`}
                >
                  {chartFlower === fl.id && (
                    <motion.span
                      layoutId="dispatch-chart-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-botanical-800"
                    />
                  )}
                  <span className="relative z-10">{fl.nameEn.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto clean-scroll">
            <div className="h-[270px] min-w-[300px] w-full sm:h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE6D6" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#42564D', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#DDD4BE' }}
                  />
                  <YAxis
                    tick={{ fill: '#42564D', fontSize: 12, fontWeight: 600 }}
                    axisLine={{ stroke: '#DDD4BE' }}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #DDD4BE',
                      backgroundColor: '#FCFBF7',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                    formatter={(value: number, name: string) => [
                      `₹${value} / ${chartFl.baseUnit}`,
                      name === 'florihub' ? 'FloriHub Fixed' : 'Local Katte',
                    ]}
                  />
                  <Legend
                    formatter={(value) =>
                      value === 'florihub' ? 'FloriHub Fixed Rate' : 'Volatile Katte Rate'
                    }
                    wrapperStyle={{ fontSize: 12, fontWeight: 600 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="katte"
                    stroke="#D97706"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={{ r: 4, fill: '#D97706', strokeWidth: 0 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="florihub"
                    stroke="#185740"
                    strokeWidth={3.5}
                    dot={{ r: 4, fill: '#185740', strokeWidth: 0 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-jasmine-100 p-3 text-center text-xs">
            <div>
              <div className="text-ink-subtle">Katte Low</div>
              <div className="font-mono text-sm font-bold text-amber-800">{formatINR(minKatte)}</div>
            </div>
            <div className="border-x border-jasmine-300">
              <div className="text-ink-subtle">Katte High</div>
              <div className="font-mono text-sm font-bold text-amber-800">{formatINR(maxKatte)}</div>
            </div>
            <div>
              <div className="text-ink-subtle">FloriHub Fixed</div>
              <div className="font-mono text-sm font-extrabold text-botanical-900">
                {formatINR(chartRate.floriHubRate)}
              </div>
            </div>
          </div>
        </section>

        {/* Surplus-Glut Rescue Panel */}
        <section className="flex min-w-0 flex-col justify-between rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card sm:p-5 lg:col-span-5">
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <Recycle className="h-5 w-5 text-marigold-700" />
                <h2 className="text-lg font-extrabold text-botanical-900">
                  Surplus-Glut Rescue
                </h2>
              </div>
              <p className="text-xs text-ink-muted">
                Prevent dumping &amp; wilting by routing excess blooms directly to extraction or composting.
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-marigold-200 bg-marigold-50/70 p-4">
              {region === 'all' && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">
                    Dispatch Region
                  </label>
                  <select
                    value={rescueRegion}
                    onChange={(e) => setRescueRegion(e.target.value as DataRegion)}
                    className="min-h-[44px] w-full rounded-lg border border-marigold-300 bg-white px-2.5 text-xs font-bold"
                  >
                    <option value="mangalore">Mangalore (Dakshina Kannada)</option>
                    <option value="udupi">Udupi (Coastal Belt)</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">
                    Flower Lot
                  </label>
                  <select
                    value={rescueFlower}
                    onChange={(e) => setRescueFlower(e.target.value as FlowerTypeId)}
                    className="min-h-[44px] w-full rounded-lg border border-marigold-300 bg-white px-2.5 text-xs font-bold"
                  >
                    {FLOWER_LIST.map((fl) => (
                      <option key={fl.id} value={fl.id}>
                        {fl.nameEn.split(' ')[0]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-botanical-900">
                    Rescue Qty ({selectedPool.unit})
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={rescueQty}
                    onChange={(e) => setRescueQty(Math.max(0.5, Number(e.target.value)))}
                    className="min-h-[44px] w-full rounded-lg border border-marigold-300 bg-white px-2.5 font-mono text-sm font-bold"
                  />
                </div>
              </div>

              <div className="text-xs font-medium text-ink-muted">
                Current pool excess:{' '}
                <strong className="font-mono text-botanical-900">
                  {formatQty(selectedPool.netSurplusQty)} {selectedPool.unit}
                </strong>{' '}
                (already rescued: {formatQty(selectedPool.rescuedQty)} {selectedPool.unit})
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    onTriggerRescue(rescueRegion, rescueFlower, rescueQty, 'Essential-Oil Extraction')
                  }
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-botanical-800 px-3 py-2 text-xs font-bold text-white hover:bg-botanical-700"
                >
                  <Droplets className="h-4 w-4 text-marigold-300" />
                  Oil Extraction
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onTriggerRescue(rescueRegion, rescueFlower, rescueQty, 'Organic Composting')
                  }
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-marigold-600 px-3 py-2 text-xs font-bold text-white hover:bg-marigold-700"
                >
                  <Recycle className="h-4 w-4" />
                  Composting
                </button>
              </div>
            </div>

            {/* Rescue Ledger */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-subtle">
                <span>Recent Rescue Log</span>
                <span className="font-mono">{regionRescues.length} entries</span>
              </div>
              <div className="max-h-[210px] space-y-2 overflow-y-auto pr-1 clean-scroll">
                {regionRescues.map((r) => {
                  const fl = FLOWERS[r.flowerType];
                  return (
                    <div
                      key={r.id}
                      className="rounded-xl border border-jasmine-200 bg-jasmine-50 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-botanical-900">
                        <span>
                          {formatQty(r.quantity)} {r.unit} {fl.nameEn.split(' ')[0]} &rarr;{' '}
                          {r.route === 'Essential-Oil Extraction' ? 'Oil Unit' : 'Compost'}
                        </span>
                        <span className="font-mono text-emerald-700">
                          {formatINR(r.estimatedLossPreventedInr)} saved
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-muted">{r.partnerFacility}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* WhatsApp Dispatch Preview Modal */}
      <WhatsAppModal
        open={Boolean(modalDispatch)}
        title="Auto-Rickshaw Dispatch Alert"
        recipientLabel={
          modalDispatch ? `${modalDispatch.driverName} (${modalDispatch.phone})` : ''
        }
        message={modalMessage}
        onClose={() => setModalDispatch(null)}
      />
    </div>
  );
};
