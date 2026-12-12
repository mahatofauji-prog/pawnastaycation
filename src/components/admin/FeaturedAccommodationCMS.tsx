import React, { useState, useEffect } from 'react';
import {
  Save,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  Star,
  CheckCircle,
  HelpCircle,
  Sliders,
  Sparkles,
  Link,
  ChevronUp,
  ChevronDown,
  RefreshCw,
  Layout,
  StarOff,
  AlertCircle,
  X,
} from 'lucide-react';
import { Stay, SiteSettings } from '../../types';
import { api } from '../../lib/api';

interface FeaturedAccommodationCMSProps {
  stays: Stay[];
  siteSettings: SiteSettings;
  onRefreshData: () => void;
}

interface CoverUploadState {
  status: 'idle' | 'uploading' | 'success' | 'failed';
  progress: number;
  error?: string;
  file?: File;
}

export function FeaturedAccommodationCMS({
  stays,
  siteSettings,
  onRefreshData,
}: FeaturedAccommodationCMSProps) {
  const [settings, setSettings] = useState<SiteSettings>(siteSettings);
  const [localStays, setLocalStays] = useState<Stay[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [coverUploads, setCoverUploads] = useState<Record<string, CoverUploadState>>({});

  useEffect(() => {
    setSettings(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    // Sort stays by current display order
    const sorted = [...stays].sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
    setLocalStays(sorted);
  }, [stays]);

  const handleUpdateSetting = (updates: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await api.updateSiteSettings(settings);
      onRefreshData();
      alert('Featured Accommodation section settings saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleFeatured = async (stay: Stay) => {
    try {
      const nextFeatured = !stay.isFeatured;
      const updated = await api.updateStay(stay.id, { isFeatured: nextFeatured });
      setLocalStays((prev) => prev.map((s) => (s.id === stay.id ? updated : s)));
      onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Failed to update feature status');
    }
  };

  const handleToggleStatus = async (stay: Stay) => {
    try {
      const nextStatus = stay.status === 'Inactive' ? 'Active' : 'Inactive';
      const updated = await api.updateStay(stay.id, { status: nextStatus });
      setLocalStays((prev) => prev.map((s) => (s.id === stay.id ? updated : s)));
      onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const handleImageUpload = async (stayId: string, file: File) => {
    // 1. Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setCoverUploads((prev) => ({
        ...prev,
        [stayId]: {
          status: 'failed',
          progress: 0,
          error: `Unsupported file type "${file.name}". Please select a JPG, JPEG, PNG, or WEBP image.`,
          file,
        },
      }));
      return;
    }

    // 2. Validate file size (10 MB limit)
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setCoverUploads((prev) => ({
        ...prev,
        [stayId]: {
          status: 'failed',
          progress: 0,
          error: `Image is too large (${sizeMb} MB). Maximum allowed size is 10 MB.`,
          file,
        },
      }));
      return;
    }

    // Set uploading state with 0% progress
    setCoverUploads((prev) => ({
      ...prev,
      [stayId]: { status: 'uploading', progress: 0, file },
    }));

    try {
      // 3. Upload to persistent cloud storage
      const imageUrl = await api.uploadImage(file, {
        folder: 'featured-accommodation',
        entityId: stayId,
        filename: file.name,
        onProgress: (pct) => {
          setCoverUploads((prev) => ({
            ...prev,
            [stayId]: { ...prev[stayId], status: 'uploading', progress: pct, file },
          }));
        },
      });

      // 4. Validate image URL
      if (!imageUrl || typeof imageUrl !== 'string' || !imageUrl.trim()) {
        throw new Error('Upload failed — storage response did not contain a valid image URL.');
      }

      // 5. Update database once storage succeeds
      const updated = await api.updateStay(stayId, { featuredImage: imageUrl });

      // 6. Safely update local state without replacing or destroying the stay object
      setLocalStays((prev) =>
        prev.map((s) => {
          if (s.id === stayId || s.slug === stayId) {
            return {
              ...s,
              ...(typeof updated === 'object' && updated ? updated : {}),
              featuredImage: imageUrl,
            };
          }
          return s;
        })
      );

      // 7. Set completed status
      setCoverUploads((prev) => ({
        ...prev,
        [stayId]: { status: 'success', progress: 100 },
      }));

      onRefreshData();

      // Auto-clear success notification after 4s
      setTimeout(() => {
        setCoverUploads((prev) => {
          if (prev[stayId]?.status === 'success') {
            const copy = { ...prev };
            delete copy[stayId];
            return copy;
          }
          return prev;
        });
      }, 4000);
    } catch (err) {
      console.error('[CMS Cover Upload] Error:', err);
      const safeMsg = (err as Error).message || 'Image upload failed. Please check network and try again.';
      setCoverUploads((prev) => ({
        ...prev,
        [stayId]: {
          status: 'failed',
          progress: 0,
          error: safeMsg,
          file,
        },
      }));
    }
  };

  const handleCustomImageUrlChange = async (stayId: string, url: string) => {
    try {
      const updated = await api.updateStay(stayId, { featuredImage: url });
      setLocalStays((prev) =>
        prev.map((s) => {
          if (s.id === stayId || s.slug === stayId) {
            return {
              ...s,
              ...(typeof updated === 'object' && updated ? updated : {}),
              featuredImage: url,
            };
          }
          return s;
        })
      );
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveStay = async (index: number, direction: 'up' | 'down') => {
    const list = [...localStays];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    // Set updated state
    setLocalStays(list);

    try {
      const ids = list.map((item) => item.id);
      await api.updateStaysOrder(ids);
      onRefreshData();
    } catch (err) {
      console.error(err);
      alert('Failed to update stays display order');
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
              Featured Accommodation Section CMS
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
          <div className="md:col-span-1">
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Section Status
            </label>
            <button
              type="button"
              onClick={() => handleUpdateSetting({ featuredAccommodationEnabled: !settings.featuredAccommodationEnabled })}
              className={`w-full p-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer border transition-all ${
                settings.featuredAccommodationEnabled !== false
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-stone-100 border-stone-300 text-stone-600'
              }`}
            >
              {settings.featuredAccommodationEnabled !== false ? (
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

          <div className="md:col-span-1">
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Max Cards Displayed
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={settings.featuredAccommodationMaxCards ?? 6}
              onChange={(e) => handleUpdateSetting({ featuredAccommodationMaxCards: Number(e.target.value) })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Section Background Style
            </label>
            <select
              value={settings.featuredAccommodationBgStyle || 'default'}
              onChange={(e) => handleUpdateSetting({ featuredAccommodationBgStyle: e.target.value as any })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            >
              <option value="default">Default Theme Canvas Background</option>
              <option value="card">Neutral Card Background Theme</option>
              <option value="dark">Luxury Dark Forest (#051C12)</option>
              <option value="transparent">Fully Transparent</option>
            </select>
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
              value={settings.featuredAccommodationTitle || ''}
              placeholder="Featured Accommodation"
              onChange={(e) => handleUpdateSetting({ featuredAccommodationTitle: e.target.value })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              Section Subtitle / Description
            </label>
            <input
              type="text"
              value={settings.featuredAccommodationSubtitle || ''}
              placeholder="Handpicked premium lakeside tents and cottages..."
              onChange={(e) => handleUpdateSetting({ featuredAccommodationSubtitle: e.target.value })}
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
              value={settings.featuredAccommodationCTA || ''}
              placeholder="View All Options"
              onChange={(e) => handleUpdateSetting({ featuredAccommodationCTA: e.target.value })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
              CTA Link Destination URL
            </label>
            <input
              type="text"
              value={settings.featuredAccommodationCTALink || ''}
              placeholder="/stays"
              onChange={(e) => handleUpdateSetting({ featuredAccommodationCTALink: e.target.value })}
              className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: ACCOMMODATIONS GRID AND REORDERING */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#14291D]">
            Manage Stays, Ordering, & Cover Photos
          </h3>
          <p className="text-xs text-stone-500 mt-1">
            Choose which accommodations appear in the homepage featured section, change their display sequence, and optionally upload high-resolution cover photos tailored for the homepage.
          </p>
        </div>

        <div className="space-y-4">
          {localStays.map((stay, idx) => {
            const isFeatured = !!stay.isFeatured;
            const isActive = stay.status !== 'Inactive';

            return (
              <div
                key={stay.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 ${
                  isFeatured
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
                      onClick={() => handleMoveStay(idx, 'up')}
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
                      onClick={() => handleMoveStay(idx, 'down')}
                      disabled={idx === localStays.length - 1}
                      className="p-1 rounded bg-stone-200 hover:bg-[#14291D] hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Thumbnail */}
                  <div className="w-20 h-14 rounded-lg overflow-hidden border border-stone-200 relative shrink-0 bg-stone-100">
                    <img
                      src={stay.featuredImage || stay.mainImage}
                      alt={stay.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {stay.featuredImage && (
                      <div className="absolute top-0 right-0 bg-[#C5A059] text-[#14291D] px-1 text-[8px] font-bold uppercase rounded-bl">
                        CMS
                      </div>
                    )}
                  </div>

                  {/* Stay details */}
                  <div>
                    <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                      <span>{stay.name}</span>
                      <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-stone-200 text-stone-700">
                        {stay.type}
                      </span>
                    </h4>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Price: {stay.price.currency}{stay.price.amount} {stay.price.period}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {isFeatured ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          Featured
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
                {(() => {
                  const uploadState = coverUploads[stay.id];
                  return (
                    <div className="flex-1 w-full lg:max-w-md bg-white p-3.5 rounded-xl border border-stone-200 shadow-inner flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-600 block">
                          Homepage Custom Cover Image:
                        </span>
                        {uploadState?.status === 'uploading' && (
                          <span className="text-[10px] font-bold text-[#C5A059] flex items-center gap-1 animate-pulse">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Uploading... {uploadState.progress}%
                          </span>
                        )}
                        {uploadState?.status === 'success' && (
                          <span className="text-[10px] font-bold text-green-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Uploaded successfully
                          </span>
                        )}
                      </div>

                      {/* Upload and input bar */}
                      <div className="flex items-center gap-2">
                        <input
                          type="url"
                          value={stay.featuredImage || ''}
                          placeholder="Use default cover picture..."
                          onChange={(e) => handleCustomImageUrlChange(stay.id, e.target.value)}
                          className="flex-1 bg-stone-50 border border-stone-200 p-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                        />

                        <label
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all border shadow-sm ${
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
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload from Device</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(stay.id, file);
                              e.target.value = '';
                            }}
                            className="hidden"
                            disabled={uploadState?.status === 'uploading'}
                          />
                        </label>
                      </div>

                      {/* Uploading progress bar */}
                      {uploadState?.status === 'uploading' && (
                        <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-[#C5A059] h-full transition-all duration-300 rounded-full"
                            style={{ width: `${Math.max(5, uploadState.progress)}%` }}
                          />
                        </div>
                      )}

                      {/* Error Notification with Safe Message & Retry */}
                      {uploadState?.status === 'failed' && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-start justify-between gap-2 text-xs">
                          <div className="flex items-start gap-1.5 text-red-700 min-w-0">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                            <span className="font-semibold text-[11px] leading-tight break-words">
                              {uploadState.error || 'Upload failed. Please try again.'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {uploadState.file && (
                              <button
                                type="button"
                                onClick={() => handleImageUpload(stay.id, uploadState.file!)}
                                className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-[10px] font-bold transition-colors cursor-pointer"
                              >
                                Retry
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setCoverUploads((prev) => {
                                  const copy = { ...prev };
                                  delete copy[stay.id];
                                  return copy;
                                });
                              }}
                              className="p-1 text-red-400 hover:text-red-700"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Status & Preview Indicator */}
                      <div className="flex items-center justify-between pt-0.5">
                        {stay.featuredImage ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={stay.featuredImage}
                              alt="Cover preview"
                              className="w-7 h-7 rounded-md object-cover border border-amber-300 shadow-sm"
                            />
                            <button
                              type="button"
                              onClick={() => handleCustomImageUrlChange(stay.id, '')}
                              className="text-[10px] text-red-600 hover:underline font-bold"
                            >
                              Reset to default product image
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-400 italic">
                            Currently using: Default product image
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* 3. Actions / Toggles */}
                <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(stay)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all border ${
                      isFeatured
                        ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900 shadow-sm'
                        : 'bg-white hover:bg-stone-50 border-stone-200 text-stone-700'
                    }`}
                  >
                    {isFeatured ? (
                      <>
                        <Star className="w-4 h-4 text-[#C5A059] fill-current" />
                        <span>Featured ON</span>
                      </>
                    ) : (
                      <>
                        <StarOff className="w-4 h-4 text-stone-400" />
                        <span>Feature ON</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(stay)}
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
