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
  Star,
  FileText,
  Settings,
  Sparkles,
  Check,
  AlertCircle
} from 'lucide-react';
import { Stay } from '../../types';
import { api } from '../../lib/api';
import { CMSImageUploader } from './CMSImageUploader';

const ACCOMMODATION_TYPES = [
  'Camping',
  'Glamping Tent',
  'Cottage',
  'Villa / Suite',
  'Room',
  'Homestay',
  'Treehouse',
  'Dormitory',
  'Custom'
];

interface AccommodationEditModalProps {
  stay: Stay;
  onClose: () => void;
  onSaveSuccess: () => void;
}

export function AccommodationEditModal({
  stay,
  onClose,
  onSaveSuccess,
}: AccommodationEditModalProps) {
  const [activeTab, setActiveTab] = useState<'basic' | 'description' | 'specs' | 'images'>('basic');
  
  // Form States
  const [name, setName] = useState(stay.name);
  const [type, setType] = useState(stay.type);
  const [customType, setCustomType] = useState(
    ACCOMMODATION_TYPES.includes(stay.type) ? '' : stay.type
  );
  const [tagline, setTagline] = useState(stay.tagline || '');
  const [priceAmount, setPriceAmount] = useState(stay.price.amount || 0);
  const [pricePeriod, setPricePeriod] = useState(stay.price.period || 'per person / night');
  const [isPriceOnRequest, setIsPriceOnRequest] = useState(stay.price.isPriceOnRequest || false);
  const [mealIncluded, setMealIncluded] = useState(stay.mealIncluded || 'With Meal');
  const [status, setStatus] = useState<any>(stay.status || 'Active');
  const [isFeatured, setIsFeatured] = useState(!!stay.isFeatured);
  const [displayOrder, setDisplayOrder] = useState(stay.displayOrder || 0);

  // Description & SEO
  const [shortDesc, setShortDesc] = useState(stay.description || '');
  const [fullDesc, setFullDesc] = useState(stay.fullDescription || '');
  const [seoTitle, setSeoTitle] = useState(stay.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(stay.seoDescription || '');
  const [seoKeywords, setSeoKeywords] = useState(stay.seoKeywords || '');

  // Specs & Services
  const [minGuests, setMinGuests] = useState(stay.capacity?.minGuests || 2);
  const [maxGuests, setMaxGuests] = useState(stay.capacity?.maxGuests || 4);
  const [idealFor, setIdealFor] = useState(stay.capacity?.idealFor || 'Couples & Families');
  const [ctaText, setCtaText] = useState(stay.ctaText || 'Book Stay');

  // Arrays
  const [amenities, setAmenities] = useState<string[]>(stay.amenities || []);
  const [newAmenity, setNewAmenity] = useState('');
  const [facilities, setFacilities] = useState<string[]>(stay.facilities || []);
  const [newFacility, setNewFacility] = useState('');
  const [includedServices, setIncludedServices] = useState<string[]>(stay.includedServices || []);
  const [newService, setNewService] = useState('');

  // Images State
  const [mainImage, setMainImage] = useState(stay.mainImage || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(stay.galleryImages || []);
  
  // Status states
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Helpers to add to arrays
  const addAmenity = () => {
    if (newAmenity.trim() && !amenities.includes(newAmenity.trim())) {
      setAmenities([...amenities, newAmenity.trim()]);
      setNewAmenity('');
    }
  };

  const addFacility = () => {
    if (newFacility.trim() && !facilities.includes(newFacility.trim())) {
      setFacilities([...facilities, newFacility.trim()]);
      setNewFacility('');
    }
  };

  const addService = () => {
    if (newService.trim() && !includedServices.includes(newService.trim())) {
      setIncludedServices([...includedServices, newService.trim()]);
      setNewService('');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    const finalType = (type as string) === 'Custom' ? customType : type;

    const payload: Partial<Stay> = {
      name,
      type: finalType as any,
      tagline,
      description: shortDesc,
      fullDescription: fullDesc,
      seoTitle,
      seoDescription,
      seoKeywords,
      price: {
        amount: isPriceOnRequest ? null : Number(priceAmount),
        currency: '₹',
        period: pricePeriod,
        isPriceOnRequest,
      },
      capacity: {
        minGuests: Number(minGuests),
        maxGuests: Number(maxGuests),
        idealFor,
      },
      mealIncluded,
      status,
      isFeatured,
      displayOrder: Number(displayOrder),
      amenities,
      facilities,
      includedServices,
      ctaText,
      mainImage,
      galleryImages: galleryImages.length > 0 ? galleryImages : [mainImage],
    };

    try {
      await api.updateStay(stay.id, payload);
      setSaveMessage({ type: 'success', text: 'Saved Successfully!' });
      setTimeout(() => {
        onSaveSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      setSaveMessage({ type: 'error', text: 'Failed to save accommodation. Please retry.' });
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
              Accommodation CMS Editor
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#14291D] truncate max-w-xl">
              Edit: {stay.name}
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
            <span>Specs & Amenities</span>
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
            <span>Images Gallery ({galleryImages.length})</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'basic' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Accommodation Name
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
                    Accommodation Type
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={ACCOMMODATION_TYPES.includes(type) ? type : 'Custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        setType(val as any);
                        if (val !== 'Custom') setCustomType('');
                      }}
                      className="flex-1 bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                    >
                      {ACCOMMODATION_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>

                    {((type as string) === 'Custom' || !ACCOMMODATION_TYPES.includes(type)) && (
                      <input
                        type="text"
                        required
                        placeholder="Enter Custom Type..."
                        value={customType || type}
                        onChange={(e) => setCustomType(e.target.value)}
                        className="flex-1 bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C5A059]"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Category Tagline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Luxury AC Lakeside"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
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
                    Meal Information
                  </label>
                  <input
                    type="text"
                    value={mealIncluded}
                    placeholder="e.g. With Meal"
                    onChange={(e) => setMealIncluded(e.target.value)}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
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
                        Price Unit / Period
                      </label>
                      <input
                        type="text"
                        required
                        value={pricePeriod}
                        onChange={(e) => setPricePeriod(e.target.value)}
                        className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-stone-100">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Featured Status
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsFeatured(true)}
                      className={`flex-1 p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isFeatured
                          ? 'bg-amber-50 border-amber-300 text-amber-950'
                          : 'bg-white border-stone-200 text-stone-600'
                      }`}
                    >
                      ★ Featured (Live on Home)
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFeatured(false)}
                      className={`flex-1 p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        !isFeatured
                          ? 'bg-stone-100 border-stone-300 text-stone-800'
                          : 'bg-white border-stone-200 text-stone-600'
                      }`}
                    >
                      Standard List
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
                    <option value="Active">Active (Visible)</option>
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
                  Full Rich Description (Visible on Detail Page)
                </label>
                <textarea
                  rows={6}
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  placeholder="Tell your guests everything about this accommodation, what makes it special, and include stay rules or highlights..."
                  className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="p-4 bg-stone-100 rounded-2xl border border-stone-200 space-y-4">
                <span className="text-xs font-extrabold uppercase text-[#14291D] tracking-wider block">
                  🔍 SEO Meta Tags (Recommended)
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-stone-600 block mb-1 uppercase">
                      SEO Meta Title
                    </label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder="e.g., Luxury Cottage in Pawna Lake with AC | Pawna Staycation"
                      className="w-full bg-white border border-stone-200 p-2.5 rounded-lg text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-stone-600 block mb-1 uppercase">
                      SEO Meta Keywords
                    </label>
                    <input
                      type="text"
                      value={seoKeywords}
                      onChange={(e) => setSeoKeywords(e.target.value)}
                      placeholder="e.g., Pawna cottage, luxury camping, ac stay"
                      className="w-full bg-white border border-stone-200 p-2.5 rounded-lg text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-stone-600 block mb-1 uppercase">
                    SEO Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Provide a search snippet summarizing the cottage and starting prices..."
                    className="w-full bg-white border border-stone-200 p-2.5 rounded-lg text-xs font-semibold"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Minimum Guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={minGuests}
                    onChange={(e) => setMinGuests(Number(e.target.value))}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Maximum Guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={maxGuests}
                    onChange={(e) => setMaxGuests(Number(e.target.value))}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Ideal For
                  </label>
                  <input
                    type="text"
                    value={idealFor}
                    onChange={(e) => setIdealFor(e.target.value)}
                    placeholder="e.g., Couples & Families"
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-stone-100">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1.5 uppercase">
                    Action Button / CTA Text
                  </label>
                  <input
                    type="text"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                    className="w-full bg-white border border-stone-200 p-3 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>
              </div>

              {/* Dynamic Lists */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-stone-100">
                {/* Amenities */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-700 block uppercase">
                    🏡 Key Amenities
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Queen Bed"
                      value={newAmenity}
                      onChange={(e) => setNewAmenity(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                      className="flex-1 bg-white border border-stone-200 p-2.5 rounded-xl text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={addAmenity}
                      className="p-2.5 rounded-xl bg-[#14291D] text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4 text-[#C5A059]" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {amenities.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#14291D]/5 text-[#14291D] border border-stone-200 pl-2.5 pr-1.5 py-1 rounded-full"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => setAmenities(amenities.filter((_, i) => i !== index))}
                          className="p-0.5 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-800"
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
                    🏊 Facilities Included
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Swimming Pool"
                      value={newFacility}
                      onChange={(e) => setNewFacility(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFacility())}
                      className="flex-1 bg-white border border-stone-200 p-2.5 rounded-xl text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={addFacility}
                      className="p-2.5 rounded-xl bg-[#14291D] text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4 text-[#C5A059]" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {facilities.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-500/10 text-amber-800 border border-amber-200 pl-2.5 pr-1.5 py-1 rounded-full"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => setFacilities(facilities.filter((_, i) => i !== index))}
                          className="p-0.5 rounded-full hover:bg-amber-200 text-amber-800"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Services Included */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-700 block uppercase">
                    🛎️ Included Services
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Live Music BBQ"
                      value={newService}
                      onChange={(e) => setNewService(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addService())}
                      className="flex-1 bg-white border border-stone-200 p-2.5 rounded-xl text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={addService}
                      className="p-2.5 rounded-xl bg-[#14291D] text-white text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4 text-[#C5A059]" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {includedServices.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-600/10 text-emerald-800 border border-emerald-200 pl-2.5 pr-1.5 py-1 rounded-full"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => setIncludedServices(includedServices.filter((_, i) => i !== index))}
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
                  <h3 className="font-bold text-[#14291D] text-sm mb-1">Accommodation Cover Photo</h3>
                  <p className="text-[11px] text-stone-400 mb-4">Upload the main cover image representing this stay on search listings and headers.</p>
                  <CMSImageUploader
                    images={mainImage}
                    onChange={(val) => setMainImage(val as string)}
                    multiple={false}
                    label=""
                  />
                </div>

                <div className="pt-6 border-t border-stone-100">
                  <h3 className="font-bold text-[#14291D] text-sm mb-1">Accommodation Gallery Images</h3>
                  <p className="text-[11px] text-stone-400 mb-4">Add multiple high-resolution gallery images showing different aspects of the stay.</p>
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

        {/* Footer actions */}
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
              <span>{isSaving ? 'Saving...' : 'Save Accommodation'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
