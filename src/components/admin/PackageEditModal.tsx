import React, { useState } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  Save,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Check,
  AlertCircle,
  FileText,
  Settings,
  PlusCircle
} from 'lucide-react';
import { StayPackage, PackageInclusion } from '../../types';
import { api } from '../../lib/api';
import { CMSImageUploader } from './CMSImageUploader';

const ACCOMMODATION_TYPES = [
  'AC Cottage',
  'Luxury Cottage',
  'Swiss Cottage',
  'Glass Cottage',
  'Glass House Cottage',
  'Camping Tent',
  'Glamping Tent',
  'Bambu Triangle',
  'Custom'
];

interface PackageEditModalProps {
  pkg: StayPackage;
  onClose: () => void;
  onSaveSuccess: () => void;
}

export function PackageEditModal({
  pkg,
  onClose,
  onSaveSuccess,
}: PackageEditModalProps) {
  const [activeTab, setActiveTab] = useState<'basic' | 'description' | 'specs' | 'images'>('basic');

  // Form States
  const [name, setName] = useState(pkg.name);
  const [accommodationType, setAccommodationType] = useState(pkg.accommodationType || 'AC Cottage');
  const [customAccommodationType, setCustomAccommodationType] = useState(
    ACCOMMODATION_TYPES.includes(pkg.accommodationType || '') ? '' : pkg.accommodationType || ''
  );
  const [priceAmount, setPriceAmount] = useState(pkg.price?.amount || 0);
  const [priceUnit, setPriceUnit] = useState(pkg.price?.unit || 'per person');
  const [isPriceOnRequest, setIsPriceOnRequest] = useState(pkg.price?.isPriceOnRequest || false);
  const [duration, setDuration] = useState(pkg.duration || '2 Days / 1 Night');
  const [category, setCategory] = useState(pkg.category || 'Couple Getaway');
  const [displayOrder, setDisplayOrder] = useState(pkg.displayOrder || 0);
  const [isPopular, setIsPopular] = useState(!!pkg.isPopular);
  const [status, setStatus] = useState<any>(pkg.status || 'Active');
  const [ctaText, setCtaText] = useState(pkg.ctaText || 'Book Package');
  const [ctaLink, setCtaLink] = useState(pkg.ctaLink || '');

  // Descriptions & SEO
  const [shortDesc, setShortDesc] = useState(pkg.shortDescription || '');
  const [fullDesc, setFullDesc] = useState(pkg.fullDescription || '');
  const [mealInfo, setMealInfo] = useState(pkg.mealInformation || '');
  const [seoTitle, setSeoTitle] = useState(pkg.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(pkg.seoDescription || '');

  // Lists State
  const [inclusions, setInclusions] = useState<PackageInclusion[]>(pkg.inclusions || []);
  const [newIncTitle, setNewIncTitle] = useState('');
  const [newIncDesc, setNewIncDesc] = useState('');

  const [mealsIncluded, setMealsIncluded] = useState<string[]>(pkg.mealsIncluded || []);
  const [newMeal, setNewMeal] = useState('');

  const [activities, setActivities] = useState<string[]>(pkg.activities || []);
  const [newActivity, setNewActivity] = useState('');

  const [facilities, setFacilities] = useState<string[]>(pkg.facilities || []);
  const [newFacility, setNewFacility] = useState('');

  // Images State
  const [coverImage, setCoverImage] = useState(pkg.coverImage || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(pkg.galleryImages || []);

  // Status indicators
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAddInclusion = () => {
    if (newIncTitle.trim()) {
      setInclusions([...inclusions, { title: newIncTitle.trim(), description: newIncDesc.trim() }]);
      setNewIncTitle('');
      setNewIncDesc('');
    }
  };

  const handleAddMeal = () => {
    if (newMeal.trim() && !mealsIncluded.includes(newMeal.trim())) {
      setMealsIncluded([...mealsIncluded, newMeal.trim()]);
      setNewMeal('');
    }
  };

  const handleAddActivity = () => {
    if (newActivity.trim() && !activities.includes(newActivity.trim())) {
      setActivities([...activities, newActivity.trim()]);
      setNewActivity('');
    }
  };

  const handleAddFacility = () => {
    if (newFacility.trim() && !facilities.includes(newFacility.trim())) {
      setFacilities([...facilities, newFacility.trim()]);
      setNewFacility('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    const finalType = accommodationType === 'Custom' ? customAccommodationType : accommodationType;

    const payload: Partial<StayPackage> = {
      name,
      accommodationType: finalType,
      price: {
        amount: isPriceOnRequest ? null : Number(priceAmount),
        currency: '₹',
        unit: priceUnit,
        isPriceOnRequest,
      },
      duration,
      category,
      displayOrder: Number(displayOrder),
      isPopular,
      status,
      ctaText,
      ctaLink,
      shortDescription: shortDesc,
      fullDescription: fullDesc,
      mealInformation: mealInfo,
      seoTitle,
      seoDescription,
      inclusions,
      mealsIncluded,
      activities,
      facilities,
      coverImage,
      galleryImages: galleryImages.length > 0 ? galleryImages : [coverImage],
    };

    try {
      await api.updatePackage(pkg.id, payload);
      setSaveMessage({ type: 'success', text: 'Saved Successfully!' });
      setTimeout(() => {
        onSaveSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      setSaveMessage({ type: 'error', text: 'Failed to save package. Please retry.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-[#FAF8F5] rounded-3xl border border-stone-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="p-6 border-b border-stone-200 bg-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider block mb-1">
              Curated Packages CMS Editor
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#14291D] truncate max-w-xl">
              Edit: {pkg.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="bg-stone-50 border-b border-stone-200 flex px-6 gap-6 overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab('basic')}
            className={`py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'basic'
                ? 'border-[#14291D] text-[#14291D]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Basic Info</span>
          </button>
          <button
            onClick={() => setActiveTab('description')}
            className={`py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'description'
                ? 'border-[#14291D] text-[#14291D]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Description & SEO</span>
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={`py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'specs'
                ? 'border-[#14291D] text-[#14291D]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Inclusions & Activities</span>
          </button>
          <button
            onClick={() => setActiveTab('images')}
            className={`py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'images'
                ? 'border-[#14291D] text-[#14291D]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Package Images ({galleryImages.length})</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'basic' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Package Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Accommodation Type Tag
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={ACCOMMODATION_TYPES.includes(accommodationType) ? accommodationType : 'Custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAccommodationType(val);
                        if (val !== 'Custom') setCustomAccommodationType('');
                      }}
                      className="flex-1 bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                    >
                      {ACCOMMODATION_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>

                    {(accommodationType === 'Custom' || !ACCOMMODATION_TYPES.includes(accommodationType)) && (
                      <input
                        type="text"
                        required
                        placeholder="Enter Custom Type..."
                        value={customAccommodationType || accommodationType}
                        onChange={(e) => setCustomAccommodationType(e.target.value)}
                        className="flex-1 bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 2 Days / 1 Night"
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Category Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  >
                    <option value="Couple Getaway">Couple Getaway</option>
                    <option value="Family Weekend">Family Weekend</option>
                    <option value="Friends Getaway">Friends Getaway</option>
                    <option value="Camping Experience">Camping Experience</option>
                    <option value="Luxury Stay">Luxury Stay</option>
                    <option value="Adventure Package">Adventure Package</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-stone-100">
                <div className="flex flex-col justify-end">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-stone-700 uppercase cursor-pointer mb-3">
                    <input
                      type="checkbox"
                      checked={isPriceOnRequest}
                      onChange={(e) => setIsPriceOnRequest(e.target.checked)}
                      className="rounded border-stone-300 text-[#14291D] focus:ring-[#14291D] h-4 w-4"
                    />
                    <span>Price On Request Only</span>
                  </label>
                </div>

                {!isPriceOnRequest && (
                  <>
                    <div>
                      <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={priceAmount}
                        onChange={(e) => setPriceAmount(Number(e.target.value))}
                        className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                        Price Unit
                      </label>
                      <input
                        type="text"
                        required
                        value={priceUnit}
                        onChange={(e) => setPriceUnit(e.target.value)}
                        className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-stone-100">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    CTA Link Destination (leave blank to open booking dialog)
                  </label>
                  <input
                    type="text"
                    value={ctaLink}
                    onChange={(e) => setCtaLink(e.target.value)}
                    placeholder="e.g. /contact or leave blank"
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-stone-100">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Popular Tag
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPopular(true)}
                      className={`flex-1 p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isPopular
                          ? 'bg-amber-50 border-amber-300 text-amber-950'
                          : 'bg-white border-stone-200 text-stone-600'
                      }`}
                    >
                      ★ Popular Stay (Homepage)
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPopular(false)}
                      className={`flex-1 p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        !isPopular
                          ? 'bg-stone-100 border-stone-300 text-stone-800'
                          : 'bg-white border-stone-200 text-stone-600'
                      }`}
                    >
                      Standard Package
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Availability Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  >
                    <option value="Active">Active (Live)</option>
                    <option value="Inactive">Inactive (Hidden)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'description' && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                  Full Rich Description
                </label>
                <textarea
                  rows={5}
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  placeholder="Details of the package, what guests should expect..."
                  className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                  Meals / Dining Information
                </label>
                <input
                  type="text"
                  value={mealInfo}
                  placeholder="e.g. Welcome Drink, Unlimited BBQ, Breakfast"
                  onChange={(e) => setMealInfo(e.target.value)}
                  className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="p-4 bg-stone-100 rounded-2xl border border-stone-200 space-y-4">
                <span className="text-xs font-extrabold uppercase text-[#14291D] tracking-wider block">
                  🔍 SEO Settings
                </span>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-stone-600 block mb-1 uppercase">
                      SEO Title
                    </label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder="e.g. Couples Sunset Getaway Pack in Pawna Lake"
                      className="w-full bg-white border border-stone-200 p-2.5 rounded-lg text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-stone-600 block mb-1 uppercase">
                      SEO Meta Description
                    </label>
                    <textarea
                      rows={2}
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      placeholder="Enter search description snippet..."
                      className="w-full bg-white border border-stone-200 p-2.5 rounded-lg text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-6">
              {/* Complex Inclusion list */}
              <div className="p-5 bg-white border border-stone-200 rounded-2xl space-y-4">
                <span className="text-xs font-extrabold uppercase text-[#14291D] tracking-wider block">
                  🎁 Package Inclusions
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Inclusion Title (e.g., Live Music)"
                      value={newIncTitle}
                      onChange={(e) => setNewIncTitle(e.target.value)}
                      className="w-full bg-stone-50 border p-2 rounded-lg text-xs font-semibold focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Description (e.g., Acoustic session starting 7 PM)"
                      value={newIncDesc}
                      onChange={(e) => setNewIncDesc(e.target.value)}
                      className="flex-1 bg-stone-50 border p-2 rounded-lg text-xs font-semibold focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddInclusion}
                      className="p-2 rounded-lg bg-[#14291D] text-white text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {inclusions.map((inc, index) => (
                    <div key={index} className="flex justify-between items-start bg-stone-50 p-2.5 rounded-xl border">
                      <div>
                        <h4 className="text-xs font-bold text-stone-900">{inc.title}</h4>
                        {inc.description && <p className="text-[10px] text-stone-500 mt-0.5">{inc.description}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setInclusions(inclusions.filter((_, i) => i !== index))}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Other simple lists */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-stone-100">
                {/* Meals Included */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-700 block uppercase">
                    🍱 meals included
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Unlimited BBQ"
                      value={newMeal}
                      onChange={(e) => setNewMeal(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddMeal())}
                      className="flex-1 bg-white border border-stone-200 p-2.5 rounded-xl text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleAddMeal}
                      className="p-2.5 rounded-xl bg-[#14291D] text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4 text-[#C5A059]" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {mealsIncluded.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#14291D]/5 text-[#14291D] border border-stone-200 pl-2.5 pr-1.5 py-1 rounded-full"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => setMealsIncluded(mealsIncluded.filter((_, i) => i !== index))}
                          className="p-0.5 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-800"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Activities */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-700 block uppercase">
                    🏹 Activities
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Boating"
                      value={newActivity}
                      onChange={(e) => setNewActivity(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddActivity())}
                      className="flex-1 bg-white border border-stone-200 p-2.5 rounded-xl text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleAddActivity}
                      className="p-2.5 rounded-xl bg-[#14291D] text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4 text-[#C5A059]" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {activities.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-500/10 text-amber-800 border border-amber-200 pl-2.5 pr-1.5 py-1 rounded-full"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => setActivities(activities.filter((_, i) => i !== index))}
                          className="p-0.5 rounded-full hover:bg-amber-200 text-amber-800"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Facilities */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-700 block uppercase">
                    🏊 Facilities
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Free Parking"
                      value={newFacility}
                      onChange={(e) => setNewFacility(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFacility())}
                      className="flex-1 bg-white border border-stone-200 p-2.5 rounded-xl text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleAddFacility}
                      className="p-2.5 rounded-xl bg-[#14291D] text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4 text-[#C5A059]" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {facilities.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-600/10 text-emerald-800 border border-emerald-200 pl-2.5 pr-1.5 py-1 rounded-full"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => setFacilities(facilities.filter((_, i) => i !== index))}
                          className="p-0.5 rounded-full hover:bg-emerald-200 text-emerald-800"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'images' && (
            <div className="space-y-6">
              <div className="p-5 bg-white border border-stone-200 rounded-3xl space-y-6">
                <div>
                  <h3 className="font-bold text-[#14291D] text-sm mb-1">Package Main Cover Image</h3>
                  <p className="text-[11px] text-stone-400 mb-4">Upload the main cover photo representing this package on stay selection cards and hero headers.</p>
                  <CMSImageUploader
                    images={coverImage}
                    onChange={(val) => setCoverImage(val as string)}
                    multiple={false}
                    label=""
                  />
                </div>

                <div className="pt-6 border-t border-stone-100">
                  <h3 className="font-bold text-[#14291D] text-sm mb-1">Package Gallery Images</h3>
                  <p className="text-[11px] text-stone-400 mb-4">Add multiple high-resolution photos displaying the tents, itinerary points, food, and views.</p>
                  <CMSImageUploader
                    images={galleryImages}
                    onChange={(val) => setGalleryImages(val as string[])}
                    multiple={true}
                    label=""
                  />
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Footer Actions */}
        <div className="p-6 border-t border-stone-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div>
            {saveMessage && (
              <div
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold ${
                  saveMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                    : 'bg-red-50 text-red-800 border border-red-300'
                }`}
              >
                {saveMessage.type === 'success' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600" />
                )}
                <span>{saveMessage.text}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="w-full sm:w-auto px-5 py-3 border border-stone-200 hover:bg-stone-50 rounded-xl text-xs font-bold text-stone-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full sm:w-auto px-6 py-3 bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] text-xs font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4 text-[#C5A059]" />
              <span>{isSaving ? 'Saving...' : 'Save Package'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
