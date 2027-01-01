import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Link2, Loader2, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FLOWER_LIST, FLOWERS, getVillagesForRegion } from '../data/catalog';
import { getFlowerFallbackSvg, sanitizeImageUrl } from '../data/productImages';
import { createMarketListing, uploadProductImage } from '../services/marketplaceService';
import type { DataRegion, FlowerTypeId } from '../types/florihub';
import type { MarketListing } from '../types/marketplace';

interface AddListingModalProps {
  open: boolean;
  defaultRegion: DataRegion;
  onClose: () => void;
  onCreated: (listing: MarketListing) => void;
}

export const AddListingModal: React.FC<AddListingModalProps> = ({
  open,
  defaultRegion,
  onClose,
  onCreated,
}) => {
  const { user } = useAuth();
  const [flowerType, setFlowerType] = React.useState<FlowerTypeId>('mallige');
  const [region, setRegion] = React.useState<DataRegion>(defaultRegion);
  const [village, setVillage] = React.useState<string>('Shankarapura');
  const [title, setTitle] = React.useState('');
  const [sellerName, setSellerName] = React.useState('');
  const [price, setPrice] = React.useState('');
  const [kattePrice, setKattePrice] = React.useState('');
  const [unit, setUnit] = React.useState('Atte');
  const [stockQty, setStockQty] = React.useState('10');
  const [freshnessSlot, setFreshnessSlot] = React.useState('Dawn Fresh (5:00 AM)');
  const [description, setDescription] = React.useState('');
  const [imageMode, setImageMode] = React.useState<'upload' | 'url'>('upload');
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [filePreview, setFilePreview] = React.useState<string>('');
  const [imageUrlInput, setImageUrlInput] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setRegion(defaultRegion);
    const list = getVillagesForRegion(defaultRegion);
    if (list.length > 0) setVillage(list[0]);
  }, [defaultRegion]);

  React.useEffect(() => {
    if (open && user && !sellerName) {
      const name =
        (user.user_metadata?.full_name as string | undefined) ||
        user.email?.split('@')[0] ||
        '';
      setSellerName(name);
    }
  }, [open, user, sellerName]);

  React.useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    };
  }, [filePreview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (filePreview) URL.revokeObjectURL(filePreview);
    setError(null);
    if (!file) {
      setImageFile(null);
      setFilePreview('');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setImageFile(file);
    setFilePreview(URL.createObjectURL(file));
  };

  const handleRegionChange = (next: DataRegion) => {
    setRegion(next);
    const list = getVillagesForRegion(next);
    if (list.length > 0) setVillage(list[0]);
  };

  const handleFlowerChange = (next: FlowerTypeId) => {
    setFlowerType(next);
    setUnit(FLOWERS[next].baseUnit);
    if (!price) setPrice(String(FLOWERS[next].floriHubRate));
    if (!kattePrice) setKattePrice(String(FLOWERS[next].katteRate));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      setError('Please sign in with Google to publish a listing.');
      return;
    }
    const parsedPrice = Number(price);
    const parsedStock = Number(stockQty);
    if (!title.trim() || !sellerName.trim()) {
      setError('Enter both a listing title and seller name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Enter a valid price greater than 0.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock <= 0) {
      setError('Enter a valid available quantity.');
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = '';
      if (imageMode === 'upload' && imageFile) {
        finalImageUrl = await uploadProductImage(imageFile, user.id);
      } else if (imageMode === 'url' && imageUrlInput.trim()) {
        finalImageUrl = sanitizeImageUrl(imageUrlInput);
        if (!finalImageUrl) {
          throw new Error('Image URL must start with https:// or http://');
        }
      }

      const listing = await createMarketListing(
        {
          region,
          flowerType,
          title,
          sellerName,
          village,
          price: parsedPrice,
          kattePrice: kattePrice.trim() ? Number(kattePrice) : null,
          unit,
          stockQty: parsedStock,
          freshnessSlot,
          description,
          imageUrl: finalImageUrl,
        },
        user.id,
        user.email ?? ''
      );
      setTitle('');
      setDescription('');
      setImageFile(null);
      if (filePreview) URL.revokeObjectURL(filePreview);
      setFilePreview('');
      setImageUrlInput('');
      onCreated(listing);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save listing.');
    } finally {
      setSaving(false);
    }
  };

  const villages = getVillagesForRegion(region);
  const previewSrc =
    imageMode === 'upload'
      ? filePreview || getFlowerFallbackSvg(flowerType)
      : sanitizeImageUrl(imageUrlInput) || getFlowerFallbackSvg(flowerType);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onSubmit={(e) => void handleSubmit(e)}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-jasmine-300 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-botanical-900">
                  Add Flower Listing
                </h2>
                <p className="text-xs text-ink-muted">
                  Posting as {user?.email ?? 'Google User'} &bull; Visible live in the storefront
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-ink-muted hover:bg-jasmine-50"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Listing Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Fresh Dawn Shankarapura Mallige"
                  className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm outline-none focus:border-botanical-700"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Flower Category
                </label>
                <select
                  value={flowerType}
                  onChange={(e) => handleFlowerChange(e.target.value as FlowerTypeId)}
                  className="w-full rounded-xl border border-jasmine-300 bg-white px-3 py-2 text-sm"
                >
                  {FLOWER_LIST.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Seller / Grower Name *
                </label>
                <input
                  type="text"
                  required
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="Your name or farm name"
                  className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm outline-none focus:border-botanical-700"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">Region</label>
                <select
                  value={region}
                  onChange={(e) => handleRegionChange(e.target.value as DataRegion)}
                  className="w-full rounded-xl border border-jasmine-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="udupi">Udupi Belt</option>
                  <option value="mangalore">Mangalore (DK)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">Village</label>
                <select
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full rounded-xl border border-jasmine-300 bg-white px-3 py-2 text-sm"
                >
                  {villages.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Your Price (INR) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="680"
                  className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Katte Ref. Price (optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={kattePrice}
                  onChange={(e) => setKattePrice(e.target.value)}
                  placeholder="520"
                  className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full rounded-xl border border-jasmine-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Atte">Atte</option>
                  <option value="Chendu">Chendu</option>
                  <option value="kg">kg</option>
                  <option value="garland">garland</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Stock Qty *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Freshness / Pickup Slot
                </label>
                <input
                  type="text"
                  value={freshnessSlot}
                  onChange={(e) => setFreshnessSlot(e.target.value)}
                  className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-botanical-900">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Stringed with plantain fiber, tight buds ready for morning dispatch..."
                  className="w-full rounded-xl border border-jasmine-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-jasmine-300 bg-jasmine-50/60 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-botanical-900">Product Photo</span>
                  <div className="inline-flex rounded-lg border border-jasmine-300 bg-white p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setImageMode('upload')}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                        imageMode === 'upload'
                          ? 'bg-botanical-900 text-white'
                          : 'text-botanical-900'
                      }`}
                    >
                      <Upload className="h-3 w-3" />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode('url')}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                        imageMode === 'url'
                          ? 'bg-botanical-900 text-white'
                          : 'text-botanical-900'
                      }`}
                    >
                      <Link2 className="h-3 w-3" />
                      Image URL
                    </button>
                  </div>
                </div>

                {imageMode === 'upload' ? (
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="block w-full text-xs text-ink-muted file:mr-3 file:rounded-lg file:border-0 file:bg-botanical-900 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                  />
                ) : (
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="https://example.com/jasmine-buds.jpg"
                    className="w-full rounded-xl border border-jasmine-300 bg-white px-3 py-2 text-xs"
                  />
                )}

                <div className="mt-3 overflow-hidden rounded-xl border border-jasmine-300 bg-white">
                  <img
                    src={previewSrc}
                    alt="Listing preview"
                    onError={(e) => {
                      e.currentTarget.src = getFlowerFallbackSvg(flowerType);
                    }}
                    className="h-36 w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-jasmine-300 px-4 py-2.5 text-sm font-bold text-botanical-900 hover:bg-jasmine-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-botanical-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-botanical-700 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {saving ? 'Publishing…' : 'Publish Listing'}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
