import React from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Flower2,
  Languages,
  Minus,
  Plus,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {
  CHENDU_PER_ATTE,
  FLOWERS,
  FLOWER_LIST,
  MANGALORE_AREAS,
  PICKUP_SLOTS,
  UDUPI_VILLAGES,
  VILLAGE_LABELS_KN,
  convertToBaseUnit,
  formatINR,
  formatQty,
  formatUnitLabel,
  getRateDifferencePercent,
  getRegionMeta,
  getVillagesForRegion,
  isJasmineFlower,
} from '../data/catalog';
import { GROWER_TEXT } from '../data/translations';
import { InlineConfirmDelete } from '../components/InlineConfirmDelete';
import { NewPledgeInput, filterByRegion, getEffectiveRate } from '../services/dataService';
import {
  FloriHubState,
  FlowerTypeId,
  Language,
  PickupSlot,
  UnitType,
  Village,
} from '../types/florihub';

interface GrowerPortalPageProps {
  state: FloriHubState;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onAddPledge: (input: NewPledgeInput) => Promise<void>;
  onDeletePledge: (pledgeId: string, orderId?: string | null) => Promise<void>;
}

/**
 * Returns remaining HH:MM:SS until the next 6:00 AM morning dispatch cutoff
 * so the countdown is always live and meaningful at any hour of the day.
 */
function getCountdownToNextSixAM(now: Date): { hrs: string; mins: string; secs: string; isUrgent: boolean } {
  const target = new Date(now);
  target.setHours(6, 0, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  return {
    hrs: String(hrs).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
    isUrgent: hrs < 2,
  };
}

export const GrowerPortalPage: React.FC<GrowerPortalPageProps> = ({
  state,
  language,
  onLanguageChange,
  onAddPledge,
  onDeletePledge,
}) => {
  const t = GROWER_TEXT[language];
  const isKn = language === 'kn';
  const region = state.selectedRegion;
  const regionMeta = getRegionMeta(region);
  const availableVillages = getVillagesForRegion(region);
  const regionPledges = filterByRegion(state.pledges, region);

  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const countdown = getCountdownToNextSixAM(now);

  // Form state
  const [flowerType, setFlowerType] = React.useState<FlowerTypeId>('mallige');
  const [unit, setUnit] = React.useState<UnitType>('Atte');
  const [quantity, setQuantity] = React.useState<number>(4);
  const [village, setVillage] = React.useState<Village>(availableVillages[0]);
  const [pickupSlot, setPickupSlot] = React.useState<PickupSlot>('4:30 AM – 5:00 AM');
  const [growerName, setGrowerName] = React.useState<string>('');
  const [phone, setPhone] = React.useState<string>('');
  const [loggedByVolunteer, setLoggedByVolunteer] = React.useState<boolean>(false);
  const [volunteerName, setVolunteerName] = React.useState<string>('');
  const [linkedOrderId, setLinkedOrderId] = React.useState<string>('');
  const [submitting, setSubmitting] = React.useState<boolean>(false);
  const [justSubmittedId, setJustSubmittedId] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  // Filter candidate buyback orders matching selected flower & village region
  const matchingOrders = filterByRegion(state.preOrders, region).filter(
    (o) => o.flowerType === flowerType
  );
  React.useEffect(() => {
    if (linkedOrderId && !matchingOrders.some((o) => o.id === linkedOrderId)) {
      setLinkedOrderId('');
    }
  }, [matchingOrders, linkedOrderId]);

  // Keep selected village aligned when user switches regions
  React.useEffect(() => {
    const valid = getVillagesForRegion(region);
    if (!valid.includes(village)) {
      setVillage(valid[0]);
    }
  }, [region, village]);

  const selectedFlower = FLOWERS[flowerType];
  const selectedRate = getEffectiveRate(state, region, flowerType);

  const handleFlowerChange = (next: FlowerTypeId) => {
    setFlowerType(next);
    const allowed = FLOWERS[next].allowedUnits;
    if (!allowed.includes(unit)) {
      setUnit(allowed[0]);
    }
    setQuantity(next === 'marigold' ? 15 : next === 'garlands' ? 8 : 4);
  };

  const baseQty = convertToBaseUnit(flowerType, quantity, unit);
  const estimatedPayout = Math.round(baseQty * selectedRate.floriHubRate);
  const katteEstimate = Math.round(baseQty * selectedRate.katteRate);
  const extraEarnings = estimatedPayout - katteEstimate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!growerName.trim()) {
      setFormError(
        isKn ? 'ದಯವಿಟ್ಟು ಬೆಳೆಗಾರರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.' : 'Please enter the grower name.'
      );
      return;
    }
    if (quantity <= 0) {
      setFormError(
        isKn ? 'ಪ್ರಮಾಣವು 0 ಗಿಂತ ಹೆಚ್ಚಿರಬೇಕು.' : 'Quantity must be greater than 0.'
      );
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await onAddPledge({
        growerName: growerName.trim(),
        phone: phone.trim() || undefined,
        village,
        flowerType,
        quantity,
        unit,
        pickupSlot,
        loggedByVolunteer,
        volunteerName: loggedByVolunteer ? volunteerName.trim() || 'SHG Volunteer' : undefined,
        orderId: linkedOrderId || null,
      });
      setJustSubmittedId(`${Date.now()}`);
      setGrowerName('');
      setPhone('');
      setLinkedOrderId('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save pledge to Supabase.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stepAmount = unit === 'Chendu' ? 2 : unit === 'kg' && flowerType === 'marigold' ? 5 : 1;

  return (
    <div className={`space-y-6 ${isKn ? 'lang-kn' : ''}`}>
      {/* Header + Kannada Toggle */}
      <div className="flex flex-col gap-4 rounded-2xl border border-jasmine-300 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-botanical-50 px-3 py-1 text-xs font-bold text-botanical-800">
            <Flower2 className="h-3.5 w-3.5 shrink-0" />
            {t.badge}
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-botanical-900 sm:text-3xl">
            {t.title}
          </h1>
          <p className="text-xs text-ink-muted sm:text-sm">{t.subtitle}</p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onLanguageChange(isKn ? 'en' : 'kn')}
          className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-botanical-700 bg-botanical-800 px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-botanical-700"
          aria-label="Toggle English and Kannada language"
        >
          <Languages className="h-5 w-5 text-marigold-300" />
          <span>{t.langToggleLabel}</span>
        </motion.button>
      </div>

      {/* Live Countdown Timer */}
      <section className="overflow-hidden rounded-2xl border border-marigold-300/80 bg-gradient-to-r from-marigold-50 via-jasmine-50 to-botanical-50 p-5 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-marigold-500 text-white shadow-sm">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-botanical-950 sm:text-lg">
                {t.countdownTitle}
              </h2>
              <p className="text-xs text-ink-muted sm:text-sm">{t.countdownSub}</p>
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 self-start sm:gap-2 sm:self-center"
            aria-live="polite"
            aria-label="Morning perishability countdown timer"
          >
            {[
              { value: countdown.hrs, label: t.hours },
              { value: countdown.mins, label: t.mins },
              { value: countdown.secs, label: t.secs },
            ].map((slot, i) => (
              <React.Fragment key={slot.label}>
                <div className="min-w-[56px] rounded-xl border border-botanical-800/15 bg-botanical-900 px-2.5 py-2 text-center text-white shadow-sm sm:min-w-[64px] sm:px-3">
                  <div className="font-mono text-xl font-bold leading-none text-marigold-300 tabular-nums sm:text-2xl">
                    {slot.value}
                  </div>
                  <div className="mt-1 text-[10px] font-bold tracking-wider text-botanical-200">
                    {slot.label}
                  </div>
                </div>
                {i < 2 && <span className="font-mono text-xl font-bold text-botanical-800 sm:text-2xl">:</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Rate Comparison Strip */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-botanical-900 sm:text-lg">{t.rateTitle}</h2>
          <span className="rounded-full bg-botanical-100 px-2.5 py-0.5 text-xs font-bold text-botanical-800">
            {regionMeta.shortLabel}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {FLOWER_LIST.map((fl) => {
            const rate = getEffectiveRate(state, region, fl.id);
            const pct = getRateDifferencePercent(rate.floriHubRate, rate.katteRate);
            const active = fl.id === flowerType;
            return (
              <button
                key={fl.id}
                type="button"
                onClick={() => handleFlowerChange(fl.id)}
                className={`rounded-2xl border-2 p-4 text-left transition-all ${
                  active
                    ? 'border-botanical-700 bg-botanical-50/70 shadow-sm'
                    : 'border-jasmine-300 bg-white hover:border-botanical-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-botanical-900 sm:text-base">
                      {isKn ? fl.nameKn : fl.nameEn}
                    </div>
                    <div className="text-xs text-ink-muted">
                      {isKn ? fl.subtitleKn : fl.subtitleEn}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    +{pct}% {t.advantageLabel}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-jasmine-200 pt-2.5">
                  <div>
                    <span className="block text-[11px] font-semibold text-botanical-700">
                      {t.fixedRateLabel}
                    </span>
                    <span className="font-mono text-xl font-bold text-botanical-900 tabular-nums">
                      {formatINR(rate.floriHubRate)}
                    </span>
                    <span className="text-xs text-ink-muted">
                      {' '}
                      / {formatUnitLabel(fl.baseUnit, 1, language)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-ink-subtle">{t.katteRateLabel}</span>
                    <span className="font-mono text-sm font-semibold text-ink-muted line-through tabular-nums">
                      {formatINR(rate.katteRate)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Grid: Pledge Form + Live Today's Pledges */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pledge Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card sm:p-6 lg:col-span-7"
        >
          <div className="border-b border-jasmine-200 pb-3">
            <h2 className="text-xl font-extrabold text-botanical-900">{t.formTitle}</h2>
            <p className="text-xs text-ink-muted">{t.formSub}</p>
          </div>

          {/* Volunteer Toggle */}
          <div
            className={`rounded-xl border-2 p-4 transition-colors ${
              loggedByVolunteer
                ? 'border-marigold-400 bg-marigold-50'
                : 'border-jasmine-300 bg-jasmine-100/70'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <UserPlus className="mt-0.5 h-5 w-5 shrink-0 text-marigold-700" />
                <div>
                  <div className="text-sm font-bold text-botanical-950">
                    {t.volunteerToggleTitle}
                  </div>
                  <p className="text-xs text-ink-muted">{t.volunteerToggleDesc}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={loggedByVolunteer}
                onClick={() => setLoggedByVolunteer((v) => !v)}
                className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${
                  loggedByVolunteer ? 'bg-marigold-600' : 'bg-jasmine-400'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                    loggedByVolunteer ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {loggedByVolunteer && (
              <div className="mt-3 pt-3 border-t border-marigold-200">
                <label className="mb-1.5 block text-xs font-bold text-marigold-800">
                  {t.volunteerNameLabel}
                </label>
                <input
                  type="text"
                  value={volunteerName}
                  onChange={(e) => setVolunteerName(e.target.value)}
                  placeholder={t.volunteerNamePlaceholder}
                  className="min-h-[48px] w-full rounded-xl border border-marigold-300 bg-white px-3.5 text-sm font-medium text-ink"
                />
              </div>
            )}
          </div>

          {/* 1. Flower Type */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-botanical-900">{t.flowerLabel}</label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {FLOWER_LIST.map((fl) => {
                const flRate = getEffectiveRate(state, region, fl.id);
                const active = fl.id === flowerType;
                return (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => handleFlowerChange(fl.id)}
                    className={`min-h-[56px] rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-botanical-800 bg-botanical-800 text-white'
                        : 'border-jasmine-300 bg-jasmine-50 text-ink hover:border-botanical-400'
                    }`}
                  >
                    <div className="text-sm font-bold leading-snug">
                      {isKn ? fl.nameKn : fl.nameEn}
                    </div>
                    <div
                      className={`text-[11px] font-medium ${
                        active ? 'text-marigold-300' : 'text-ink-muted'
                      }`}
                    >
                      {formatINR(flRate.floriHubRate)} / {formatUnitLabel(fl.baseUnit, 1, language)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Unit */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-botanical-900">{t.unitLabel}</label>
            <div className="flex flex-wrap gap-2.5">
              {selectedFlower.allowedUnits.map((u) => {
                const active = unit === u;
                return (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`min-h-[48px] min-w-[100px] flex-1 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-colors ${
                      active
                        ? 'border-botanical-800 bg-botanical-100 text-botanical-900'
                        : 'border-jasmine-300 bg-white text-ink-muted hover:border-botanical-400'
                    }`}
                  >
                    {formatUnitLabel(u, 2, language)}
                  </button>
                );
              })}
            </div>
            {isJasmineFlower(flowerType) && (
              <p className="rounded-lg bg-botanical-50 px-3 py-2 text-xs font-semibold text-botanical-800">
                {t.conversionHint}
              </p>
            )}
          </div>

          {/* 3. Quantity Stepper */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-botanical-900">
              {t.qtyLabel} ({formatUnitLabel(unit, quantity, language)})
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(stepAmount, q - stepAmount))}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-botanical-300 bg-botanical-50 text-botanical-900 active:scale-95"
                aria-label="Decrease quantity"
              >
                <Minus className="h-6 w-6" />
              </button>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))}
                className="h-14 w-full rounded-xl border-2 border-jasmine-400 bg-white text-center font-mono text-2xl font-bold text-botanical-900 tabular-nums"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => q + stepAmount)}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-botanical-700 bg-botanical-800 text-white active:scale-95"
                aria-label="Increase quantity"
              >
                <Plus className="h-6 w-6" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {(unit === 'Chendu' ? [4, 8, 12, 16] : flowerType === 'marigold' ? [10, 20, 30, 50] : [2, 4, 6, 10]).map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className="min-h-[44px] rounded-lg border border-jasmine-300 bg-jasmine-100 px-3 py-1.5 font-mono text-xs font-bold text-botanical-900 hover:bg-botanical-100"
                  >
                    {preset} {formatUnitLabel(unit, preset, language)}
                  </button>
                )
              )}
              {isJasmineFlower(flowerType) && (
                <span className="ml-auto text-xs font-semibold text-botanical-800">
                  = <strong className="font-mono">{formatQty(baseQty)}</strong> Atte (
                  <strong className="font-mono">{Math.round(baseQty * CHENDU_PER_ATTE)}</strong> Chendu)
                </span>
              )}
            </div>
          </div>

          {/* 4. Village (Dynamically filtered by Region) */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-botanical-900">
              {t.villageLabel} ({regionMeta.shortLabel})
            </label>
            <select
              value={village}
              onChange={(e) => setVillage(e.target.value as Village)}
              className="min-h-[52px] w-full rounded-xl border-2 border-jasmine-300 bg-white px-3.5 text-base font-bold text-botanical-900 focus:border-botanical-600"
            >
              {region === 'all' ? (
                <>
                  <optgroup label="Mangalore (Dakshina Kannada)">
                    {MANGALORE_AREAS.map((v) => (
                      <option key={v} value={v}>
                        {isKn ? `${VILLAGE_LABELS_KN[v]} (${v})` : v}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Udupi (Coastal Belt)">
                    {UDUPI_VILLAGES.map((v) => (
                      <option key={v} value={v}>
                        {isKn ? `${VILLAGE_LABELS_KN[v]} (${v})` : v}
                      </option>
                    ))}
                  </optgroup>
                </>
              ) : (
                availableVillages.map((v) => (
                  <option key={v} value={v}>
                    {isKn ? `${VILLAGE_LABELS_KN[v]} (${v})` : v}
                  </option>
                ))
              )}
            </select>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {availableVillages.map((v) => {
                const active = village === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVillage(v)}
                    className={`min-h-[44px] rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-botanical-800 bg-botanical-800 text-white'
                        : 'border-jasmine-300 bg-jasmine-50 text-ink hover:border-botanical-400'
                    }`}
                  >
                    {isKn ? VILLAGE_LABELS_KN[v] : v}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Pickup Slot */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-botanical-900">{t.slotLabel}</label>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {PICKUP_SLOTS.map((s) => {
                const active = pickupSlot === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPickupSlot(s)}
                    className={`min-h-[50px] rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold transition-colors sm:text-sm ${
                      active
                        ? 'border-marigold-500 bg-marigold-100 text-botanical-950'
                        : 'border-jasmine-300 bg-white text-ink-muted hover:border-marigold-300'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Grower Name & Phone */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-botanical-900">
                {t.growerNameLabel}
              </label>
              <input
                type="text"
                value={growerName}
                onChange={(e) => setGrowerName(e.target.value)}
                placeholder={t.growerNamePlaceholder}
                className="min-h-[50px] w-full rounded-xl border-2 border-jasmine-300 bg-white px-3.5 text-base font-medium text-ink focus:border-botanical-600"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-botanical-900">
                {t.phoneLabel}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 XXXXX"
                className="min-h-[50px] w-full rounded-xl border-2 border-jasmine-300 bg-white px-3.5 font-mono text-base text-ink focus:border-botanical-600"
              />
            </div>
          </div>

          {/* Optional Link to Buyback Order */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-botanical-900">
              {isKn
                ? 'ಖರೀದಿ ಆರ್ಡರ್‌ಗೆ ಲಿಂಕ್ ಮಾಡಿ (ಐಚ್ಛಿಕ)'
                : 'Link to Assured Buyback Order (Optional)'}
            </label>
            <select
              value={linkedOrderId}
              onChange={(e) => setLinkedOrderId(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border-2 border-jasmine-300 bg-white px-3.5 text-sm font-semibold text-ink focus:border-botanical-600"
            >
              <option value="">
                {isKn ? 'ಸಾಮಾನ್ಯ ಪೂಲ್ (ಯಾವುದೇ ನಿರ್ದಿಷ್ಟ ಆರ್ಡರ್ ಇಲ್ಲ)' : 'General pool (not linked to a specific order)'}
              </option>
              {matchingOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.buyerName} — {formatQty(o.qtyPledged)}/{formatQty(o.quantity)} {o.unit} pledged
                </option>
              ))}
            </select>
            <p className="text-[11px] text-ink-muted">
              Linking updates that order’s <span className="font-mono font-semibold">qty_pledged</span> live in Supabase (4 Chendu = 1 Atte auto-converted).
            </p>
          </div>

          {/* Payout Summary Box */}
          <div className="rounded-2xl border border-botanical-200 bg-botanical-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-botanical-700">
                  {t.estimatedPayout}
                </div>
                <div className="font-mono text-3xl font-extrabold text-botanical-900 tabular-nums">
                  {formatINR(estimatedPayout)}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-100 px-3 py-2 text-right">
                <div className="font-mono text-sm font-bold text-emerald-900 tabular-nums">
                  +{formatINR(extraEarnings)}
                </div>
                <div className="text-[11px] font-semibold text-emerald-800">{t.extraLabel}</div>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-botanical-800">
              <ShieldCheck className="h-4 w-4 shrink-0 text-botanical-700" />
              {t.zeroCommissionNote}
            </div>
          </div>

          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
              {formError}
            </div>
          )}

          {justSubmittedId && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <div className="text-sm font-extrabold">{t.successTitle}</div>
                <p className="text-xs">{t.successBody}</p>
              </div>
            </div>
          )}

          <motion.button
            type="submit"
            disabled={submitting}
            whileTap={{ scale: 0.98 }}
            className="min-h-[58px] w-full rounded-xl bg-botanical-800 px-6 py-3.5 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-botanical-700 disabled:opacity-60"
          >
            {submitting ? (isKn ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…' : 'Saving to Supabase…') : t.submitBtn}
          </motion.button>
        </form>

        {/* Live Today's Pledges */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-jasmine-300 bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between border-b border-jasmine-200 pb-3">
              <h3 className="text-lg font-extrabold text-botanical-900">{t.recentTitle}</h3>
              <span className="rounded-full bg-botanical-100 px-2.5 py-0.5 font-mono text-xs font-bold text-botanical-800">
                {regionPledges.length}
              </span>
            </div>

            {regionPledges.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-muted">{t.recentEmpty}</p>
            ) : (
              <div className="max-h-[720px] space-y-2.5 overflow-y-auto pr-1 clean-scroll">
                {regionPledges.map((plg) => {
                  const fl = FLOWERS[plg.flowerType];
                  return (
                    <div
                      key={plg.id}
                      className="rounded-xl border border-jasmine-200 bg-jasmine-50/80 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-botanical-950">
                            {plg.growerName}
                          </div>
                          <div className="text-xs text-ink-muted">
                            {isKn ? VILLAGE_LABELS_KN[plg.village] : plg.village} &bull;{' '}
                            <span className="font-mono">{plg.pickupSlot}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-sm font-extrabold text-botanical-900 tabular-nums">
                            {formatINR(plg.estimatedValue)}
                          </div>
                          <div className="font-mono text-[11px] font-semibold text-ink-muted">
                            {formatQty(plg.quantity)} {formatUnitLabel(plg.unit, plg.quantity, language)}
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-botanical-100 px-2 py-0.5 text-[11px] font-bold text-botanical-800">
                            {isKn ? fl.nameKn : fl.nameEn.split(' ')[0]}
                          </span>
                          <span className="rounded bg-jasmine-200 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
                            {plg.batchCode}
                          </span>
                          {plg.orderId && (
                            <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              Linked Order
                            </span>
                          )}
                          {plg.loggedByVolunteer && (
                            <span className="rounded bg-marigold-100 px-2 py-0.5 text-[10px] font-bold text-marigold-800">
                              {t.loggedByBadge}
                              {plg.volunteerName ? ` (${plg.volunteerName})` : ''}
                            </span>
                          )}
                        </div>
                        <InlineConfirmDelete
                          label="Remove"
                          confirmLabel="Confirm"
                          onConfirm={() => onDeletePledge(plg.id, plg.orderId)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
