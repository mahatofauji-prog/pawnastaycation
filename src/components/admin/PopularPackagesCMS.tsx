import React, { useState, useEffect } from 'react';
import {
  Save,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  CheckCircle,
  Sliders,
  Sparkles,
  Link,
  ChevronUp,
  ChevronDown,
  RefreshCw,
  Layout,
  Heart,
  HeartOff
} from 'lucide-react';
import { StayPackage, SiteSettings } from '../../types';
import { api } from '../../lib/api';

const PREDEFINED_TYPES = [
  'AC Cottage',
  'Luxury Cottage',
  'Swiss Cottage',
  'Glass Cottage',
  'Camping Tent',
  'Glamping Tent',
  'Bambu Triangle'
];

interface PopularPackagesCMSProps {
  packages: StayPackage[];
  siteSettings: SiteSettings;
  onRefreshData: () => void;
}

export function PopularPackagesCMS({
  packages,
  siteSettings,
  onRefreshData,
}: PopularPackagesCMSProps) {
  const [settings, setSettings] = useState<SiteSettings>(siteSettings);
  const [localPackages, setLocalPackages] = useState<StayPackage[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadStates, setUploadStates] = useState<
    Record<string, { status: 'uploading' | 'success' | 'failed'; progress: number; error?: string; file?: File }>
  >({});

  useEffect(() => {
    setSettings(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    // Sort packages by displayOrder
    const sorted = [...packages].sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
    setLocalPackages(sorted);
  }, [packages]);

  const handleUpdateSetting = (updates: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await api.updateSiteSettings(settings);
      onRefreshData();
      alert('Popular Stay Packages section settings saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTogglePopular = async (pkg: StayPackage) => {
    try {
      const nextPopular = !pkg.isPopular;
      const updated = await api.updatePackage(pkg.id, { isPopular: nextPopular });
      setLocalPackages((prev) => prev.map((p) => (p.id === pkg.id ? updated : p)));
      onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Failed to update popular status');
    }
  };

  const handleToggleStatus = async (pkg: StayPackage) => {
    try {
      const nextStatus = pkg.status === 'Inactive' ? 'Active' : 'Inactive';
      const updated = await api.updatePackage(pkg.id, { status: nextStatus });
      setLocalPackages((prev) => prev.map((p) => (p.id === pkg.id ? updated : p)));
      onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const handleImageUpload = async (pkgId: string, file: File) => {
    // Validate file type
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      setUploadStates((prev) => ({
        ...prev,
        [pkgId]: {
          status: 'failed',
          progress: 0,
          error: `Unsupported file type "${file.name}". Please select JPG, JPEG, PNG, or WEBP.`,
          file,
        },
      }));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setUploadStates((prev) => ({
        ...prev,
        [pkgId]: {
          status: 'failed',
          progress: 0,
          error: `File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max limit is 15MB.`,
          file,
        },
      }));
      return;
    }

    setUploadStates((prev) => ({
      ...prev,
      [pkgId]: { status: 'uploading', progress: 0, file },
    }));

    try {
      const imageUrl = await api.uploadImage(file, {
        folder: 'packages',
        entityId: pkgId,
        filename: file.name,
        onProgress: (pct) => {
          setUploadStates((prev) => ({
            ...prev,
            [pkgId]: { ...prev[pkgId], status: 'uploading', progress: pct, file },
          }));
        },
      });

      if (!imageUrl || typeof imageUrl !== 'string' || !imageUrl.trim()) {
        throw new Error('Upload failed — storage response did not contain a valid image URL.');
      }

      const updated = await api.updatePackage(pkgId, { coverImage: imageUrl });
      setLocalPackages((prev) =>
        prev.map((p) => {
          if (p.id === pkgId || p.slug === pkgId) {
            return {
              ...p,
              ...(typeof updated === 'object' && updated ? updated : {}),
              coverImage: imageUrl,
            };
          }
          return p;
        })
      );
      onRefreshData();

      setUploadStates((prev) => ({
        ...prev,
        [pkgId]: { status: 'success', progress: 100 },
      }));

      setTimeout(() => {
        setUploadStates((prev) => {
          if (prev[pkgId]?.status === 'success') {
            const copy = { ...prev };
            delete copy[pkgId];
            return copy;
          }
          return prev;
        });
      }, 3500);
    } catch (err) {
      console.error('[PopularPackagesCMS] Upload failed:', err);
      const safeMsg = (err as Error).message || 'Image upload failed. Please try again.';
      setUploadStates((prev) => ({
        ...prev,
        [pkgId]: {
          status: 'failed',
          progress: 0,
          error: safeMsg,
          file,
        },
      }));
    }
  };

  const handleCustomImageUrlChange = async (pkgId: string, url: string) => {
    try {
      const updated = await api.updatePackage(pkgId, { coverImage: url });
      setLocalPackages((prev) => prev.map((p) => (p.id === pkgId ? updated : p)));
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAccommodationTypeChange = async (pkgId: string, value: string) => {
    try {
      const updated = await api.updatePackage(pkgId, { accommodationType: value });
      setLocalPackages((prev) => prev.map((p) => (p.id === pkgId ? updated : p)));
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMovePackage = async (index: number, direction: 'up' | 'down') => {
    const list = [...localPackages];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    // Set updated state
    setLocalPackages(list);

    try {
      const ids = list.map((item) => item.id);
      await api.updatePackagesOrder(ids);
      onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Failed to update packages display order');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* SECTION 1: SETTINGS BUILDER CARD */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14291D]/5 text-[#14291D] text-xs font-bold uppercase tracking-wider mb-2">
              <Sliders className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>HOMEPAGE BUILDER</span>
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#14291D]">
              Popular Stay Packages Section CMS
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Configure visibility, titles, CTA buttons, visual background styling, and sizing.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={savingSettings}
            className="px-6 py-3.5 rounded-2xl bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] font-extrabold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Save className="w-4 h-4 text-[#C5A059]" />
            <span>{savingSettings ? 'Saving...' : 'Save Section Settings'}</span>
          </button>
        </div>

        {/* Visibility toggle & limits */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Section Status
            </label>
            <button
              type="button"
              onClick={() => handleUpdateSetting({ popularPackagesEnabled: !settings.popularPackagesEnabled })}
              className={`w-full p-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer border transition-all ${
                settings.popularPackagesEnabled !== false
                  ? 'bg-[#14291D]/5 border-[#14291D]/30 text-[#14291D]'
                  : 'bg-stone-100 border-stone-300 text-stone-600'
              }`}
            >
              {settings.popularPackagesEnabled !== false ? (
                <>
                  <Eye className="w-4 h-4" />
                  <span>Section Active</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-4 h-4" />
                  <span>Section Inactive</span>
                </>
              )}
            </button>
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Max Packages Displayed
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={settings.popularPackagesMaxCards ?? 6}
              onChange={(e) => handleUpdateSetting({ popularPackagesMaxCards: Number(e.target.value) })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>

        {/* Content edits */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Section Main Heading
            </label>
            <input
              type="text"
              value={settings.popularPackagesTitle || ''}
              placeholder="Popular Stay Packages"
              onChange={(e) => handleUpdateSetting({ popularPackagesTitle: e.target.value })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Section Subtitle / Description
            </label>
            <input
              type="text"
              value={settings.popularPackagesSubtitle || ''}
              placeholder="All-inclusive curated weekend and corporate stay packages..."
              onChange={(e) => handleUpdateSetting({ popularPackagesSubtitle: e.target.value })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>

        {/* CTA Configuration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-100">
          <div>
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              CTA Link Button Text
            </label>
            <input
              type="text"
              value={settings.popularPackagesCTA || ''}
              placeholder="Explore All Packages"
              onChange={(e) => handleUpdateSetting({ popularPackagesCTA: e.target.value })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              CTA Link Destination URL
            </label>
            <input
              type="text"
              value={settings.popularPackagesCTALink || ''}
              placeholder="/packages"
              onChange={(e) => handleUpdateSetting({ popularPackagesCTALink: e.target.value })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: PACKAGES GRID AND REORDERING */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#14291D]">
            Manage Packages, Ordering, & Cover Photos
          </h3>
          <p className="text-xs text-stone-500 mt-1">
            Choose which curated packages appear in the homepage packages section, adjust their sequence, and upload featured images specifically tailored for homepage cards.
          </p>
        </div>

        <div className="space-y-4">
          {localPackages.map((pkg, idx) => {
            const isPopular = !!pkg.isPopular;
            const isActive = pkg.status !== 'Inactive';

            return (
              <div
                key={pkg.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${
                  isPopular
                    ? 'bg-[#14291D]/5 border-[#14291D]/25 shadow-sm'
                    : 'bg-stone-50/50 border-stone-200 opacity-80'
                }`}
              >
                {/* 1. Ordering and Image Info */}
                <div className="flex items-center gap-4 w-full lg:w-auto">
                  {/* Sorting columns */}
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMovePackage(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 rounded bg-stone-200 hover:bg-[#14291D] hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <span className="text-[10px] font-bold text-center text-stone-600 font-mono">
                      {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleMovePackage(idx, 'down')}
                      disabled={idx === localPackages.length - 1}
                      className="p-1 rounded bg-stone-200 hover:bg-[#14291D] hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Thumbnail */}
                  <div className="w-20 h-14 rounded-lg overflow-hidden border border-stone-200 relative shrink-0 bg-stone-100">
                    <img
                      src={pkg.coverImage}
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Package details */}
                  <div>
                    <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                      <span>{pkg.name}</span>
                      <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-stone-200 text-stone-700">
                        {pkg.duration}
                      </span>
                    </h4>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Price: {pkg.price.currency}{pkg.price.amount} {pkg.price.unit}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {isPopular ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase text-[#14291D] bg-[#14291D]/10 px-2 py-0.5 rounded-full">
                          <Heart className="w-2.5 h-2.5 fill-current" />
                          Popular Stay (Live on Home)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">
                          Standard list
                        </span>
                      )}
                      {!isActive && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase text-red-800 bg-red-100 px-2 py-0.5 rounded-full">
                          Inactive (Hidden)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Custom Cover Image CMS */}
                <div className="flex-1 w-full lg:max-w-md bg-white p-3.5 rounded-xl border border-stone-200 shadow-inner flex flex-col gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-stone-500 block">
                    Homepage Card Cover Image:
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={pkg.coverImage || ''}
                      placeholder="Image URL..."
                      onChange={(e) => handleCustomImageUrlChange(pkg.id, e.target.value)}
                      className="flex-1 bg-stone-50 border p-2 rounded-lg text-xs font-semibold focus:outline-none"
                    />

                    {(() => {
                      const uploadState = uploadStates[pkg.id];
                      return (
                        <label
                          className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all border shadow-sm ${
                            uploadState?.status === 'uploading'
                              ? 'bg-amber-50 border-amber-300 text-amber-900 pointer-events-none'
                              : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-300'
                          }`}
                        >
                          {uploadState?.status === 'uploading' ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#C5A059]" />
                              <span>{uploadState.progress}%</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                              <span>Upload from Device</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(pkg.id, file);
                              e.target.value = '';
                            }}
                            className="hidden"
                            disabled={uploadState?.status === 'uploading'}
                          />
                        </label>
                      );
                    })()}
                  </div>

                  {/* Uploading progress bar */}
                  {uploadStates[pkg.id]?.status === 'uploading' && (
                    <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#C5A059] h-full transition-all duration-300 rounded-full"
                        style={{ width: `${Math.max(5, uploadStates[pkg.id]?.progress || 0)}%` }}
                      />
                    </div>
                  )}

                  {/* Error Notification with Safe Message & Retry */}
                  {uploadStates[pkg.id]?.status === 'failed' && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-start justify-between gap-2 text-xs">
                      <span className="text-red-700 font-medium">
                        {uploadStates[pkg.id]?.error || 'Upload failed. Please try again.'}
                      </span>
                      {uploadStates[pkg.id]?.file && (
                        <button
                          type="button"
                          onClick={() => handleImageUpload(pkg.id, uploadStates[pkg.id]!.file!)}
                          className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] shrink-0 cursor-pointer"
                        >
                          Retry
                        </button>
                      )}
                    </div>
                  )}

                  {/* Success notification */}
                  {uploadStates[pkg.id]?.status === 'success' && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 flex items-center gap-1.5 text-xs text-emerald-800 font-bold">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Image uploaded and saved successfully!</span>
                    </div>
                  )}
                </div>

                {/* 2.5. Accommodation Type CMS */}
                <div className="w-full lg:w-56 bg-white p-3.5 rounded-xl border border-stone-200 shadow-inner flex flex-col gap-1.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-stone-500 block">
                    🏡 Accommodation Type:
                  </span>
                  <select
                    value={
                      PREDEFINED_TYPES.includes(pkg.accommodationType || '')
                        ? pkg.accommodationType
                        : pkg.accommodationType
                        ? 'Custom'
                        : ''
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'Custom') {
                        handleAccommodationTypeChange(pkg.id, 'Custom Stay');
                      } else {
                        handleAccommodationTypeChange(pkg.id, val);
                      }
                    }}
                    className="w-full bg-stone-50 border p-2 rounded-lg text-xs font-semibold focus:outline-none"
                  >
                    <option value="">-- Choose Type --</option>
                    {PREDEFINED_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                    <option value="Custom">Custom...</option>
                  </select>

                  {pkg.accommodationType && !PREDEFINED_TYPES.includes(pkg.accommodationType) && (
                    <input
                      type="text"
                      value={pkg.accommodationType}
                      placeholder="Enter custom accommodation..."
                      onChange={(e) => handleAccommodationTypeChange(pkg.id, e.target.value)}
                      className="w-full bg-stone-50 border p-2 rounded-lg text-xs font-semibold focus:outline-none"
                    />
                  )}
                </div>

                {/* 3. Actions / Toggles */}
                <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                  <button
                    type="button"
                    onClick={() => handleTogglePopular(pkg)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all border ${
                      isPopular
                        ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900 shadow-sm'
                        : 'bg-white hover:bg-stone-50 border-stone-200 text-stone-700'
                    }`}
                  >
                    {isPopular ? (
                      <>
                        <Heart className="w-4 h-4 text-[#C5A059] fill-current" />
                        <span>Homepage ON</span>
                      </>
                    ) : (
                      <>
                        <HeartOff className="w-4 h-4 text-stone-400" />
                        <span>Homepage ON</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(pkg)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all border ${
                      isActive
                        ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900 shadow-sm'
                        : 'bg-red-50 hover:bg-red-100 border-red-300 text-red-900'
                    }`}
                  >
                    <span>{isActive ? 'Active (Live)' : 'Inactive'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
