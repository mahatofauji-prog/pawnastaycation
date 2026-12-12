import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Search,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  X,
  Star,
  Tag,
  Eye,
  EyeOff,
  Settings,
  RefreshCw,
  ExternalLink,
  MessageCircle,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { ServiceItem, SiteSettings, PricingType, PriceUnit, ServiceSectionSettings } from '../../types';
import { api } from '../../lib/api';

interface ServicesManagementCMSProps {
  services: ServiceItem[];
  siteSettings: SiteSettings;
  onRefreshData: () => void;
}

const EMOJI_PRESETS = [
  { label: 'Meals & Food', emoji: '🍲' },
  { label: 'Barbecue', emoji: '🍢' },
  { label: 'Water Sports', emoji: '🛶' },
  { label: 'DJ Night', emoji: '🎧' },
  { label: 'Live Music', emoji: '🎸' },
  { label: 'Bonfire', emoji: '🔥' },
  { label: 'Lake View', emoji: '🌅' },
  { label: 'Camping', emoji: '⛺' },
  { label: 'Washroom', emoji: '🚿' },
  { label: 'Starters', emoji: '🍟' },
  { label: 'Swimming', emoji: '🏊' },
  { label: 'Games', emoji: '🏏' },
  { label: 'Archery', emoji: '🎯' },
  { label: 'Breakfast', emoji: '☕' },
  { label: 'Air Conditioned', emoji: '❄️' },
  { label: 'Star / Luxury', emoji: '✨' },
];

const PRICE_UNIT_OPTIONS: PriceUnit[] = [
  'Per Person',
  'Per Night',
  'Per Stay',
  'Per Hour',
  'Per Session',
  'Per Plate',
  'Per Group',
  'Per Vehicle',
  'Per Ride',
];

export const ServicesManagementCMS: React.FC<ServicesManagementCMSProps> = ({
  services,
  siteSettings,
  onRefreshData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Included' | 'Paid' | 'Price on Request' | 'Active' | 'Inactive'>('All');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isDeletingService, setIsDeletingService] = useState<ServiceItem | null>(null);

  // Form states
  const [formData, setFormData] = useState<Partial<ServiceItem>>({
    name: '',
    slug: '',
    pricingType: 'Included',
    price: null,
    priceUnit: 'Per Person',
    shortDescription: '',
    fullDescription: '',
    mainImage: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
    galleryImages: [],
    icon: '✨',
    featured: false,
    displayOrder: 1,
    status: 'Active',
  });

  // Section Settings Form state
  const [sectionSettingsForm, setSectionSettingsForm] = useState<ServiceSectionSettings>(
    siteSettings.serviceSectionSettings || {
      eyebrow: 'EXPERIENCES & FACILITIES',
      heading: 'Everything You Need for a Perfect Pawna Escape',
      subtitle: 'From delicious food and BBQ evenings to lakeside views, bonfires and unforgettable experiences.',
      description: 'Immerse yourself in nature without compromising on modern conveniences. We provide all the amenities, activities, and dining arrangements to make your stay effortless and memorable.',
      enabled: true,
      gridLayout: '3-cols',
      maxVisible: 0,
      ctaText: 'ENQUIRE ON WHATSAPP',
    }
  );

  const [isUploadingMain, setIsUploadingMain] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Filtered and sorted services list
  const filteredServices = [...services]
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))
    .filter((service) => {
      if (filterType === 'Included') return service.pricingType === 'Included';
      if (filterType === 'Paid') return service.pricingType === 'Paid';
      if (filterType === 'Price on Request') return service.pricingType === 'Price on Request';
      if (filterType === 'Active') return service.status === 'Active';
      if (filterType === 'Inactive') return service.status === 'Inactive';
      return true;
    })
    .filter((service) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        service.name.toLowerCase().includes(q) ||
        service.shortDescription.toLowerCase().includes(q) ||
        (service.fullDescription && service.fullDescription.toLowerCase().includes(q))
      );
    });

  // Open Add Service
  const handleOpenAdd = () => {
    setEditingService(null);
    const nextOrder = services.length > 0 ? Math.max(...services.map((s) => s.displayOrder || 0)) + 1 : 1;
    setFormData({
      name: '',
      slug: '',
      pricingType: 'Included',
      price: null,
      priceUnit: 'Per Person',
      shortDescription: '',
      fullDescription: '',
      mainImage: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
      galleryImages: [],
      icon: '✨',
      featured: false,
      displayOrder: nextOrder,
      status: 'Active',
    });
    setIsModalOpen(true);
  };

  // Open Edit Service
  const handleOpenEdit = (service: ServiceItem) => {
    setEditingService(service);
    setFormData({
      ...service,
      galleryImages: service.galleryImages || (service.mainImage ? [service.mainImage] : []),
    });
    setIsModalOpen(true);
  };

  // Upload Main Image
  const handleUploadMainImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingMain(true);
    try {
      const imageUrl = await api.uploadImage(file);
      if (imageUrl) {
        setFormData((prev) => ({
          ...prev,
          mainImage: imageUrl,
          galleryImages: prev.galleryImages?.length ? prev.galleryImages : [imageUrl],
        }));
      }
    } catch (err) {
      console.error('Failed to upload image', err);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploadingMain(false);
      e.target.value = '';
    }
  };

  // Upload Gallery Images
  const handleUploadGalleryImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingGallery(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const imageUrl = await api.uploadImage(files[i]);
        if (imageUrl) {
          uploadedUrls.push(imageUrl);
        }
      }

      setFormData((prev) => ({
        ...prev,
        galleryImages: [...(prev.galleryImages || []), ...uploadedUrls],
      }));
    } catch (err) {
      console.error('Failed to upload gallery images', err);
      alert('Failed to upload gallery images.');
    } finally {
      setIsUploadingGallery(false);
      e.target.value = '';
    }
  };

  // Save Service
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('Please enter a service name.');
      return;
    }

    if (formData.pricingType === 'Paid' && (formData.price === null || formData.price === undefined || formData.price < 0)) {
      alert('Please specify a valid price for the paid service.');
      return;
    }

    setIsSaving(true);
    try {
      const generatedSlug =
        formData.slug?.trim() ||
        formData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      const payload: Partial<ServiceItem> = {
        name: formData.name.trim(),
        slug: generatedSlug,
        pricingType: formData.pricingType || 'Included',
        price: formData.pricingType === 'Paid' ? Number(formData.price) : null,
        priceUnit: formData.priceUnit || 'Per Person',
        shortDescription: formData.shortDescription?.trim() || '',
        fullDescription: formData.fullDescription?.trim() || formData.shortDescription?.trim() || '',
        mainImage: formData.mainImage || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
        galleryImages: formData.galleryImages && formData.galleryImages.length > 0 ? formData.galleryImages : [formData.mainImage || ''],
        icon: formData.icon || '✨',
        featured: !!formData.featured,
        displayOrder: Number(formData.displayOrder) || 1,
        status: formData.status || 'Active',
      };

      if (editingService) {
        await api.updateService(editingService.id, payload);
      } else {
        await api.createService(payload);
      }

      onRefreshData();
      setIsModalOpen(false);
      setEditingService(null);
    } catch (err) {
      console.error('Failed to save service', err);
      alert('Error saving service. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Service
  const handleConfirmDelete = async () => {
    if (!isDeletingService) return;
    try {
      await api.deleteService(isDeletingService.id);
      onRefreshData();
      setIsDeletingService(null);
    } catch (err) {
      console.error('Failed to delete service', err);
      alert('Failed to delete service');
    }
  };

  // Toggle Status
  const handleToggleStatus = async (service: ServiceItem) => {
    const nextStatus = service.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await api.updateService(service.id, { status: nextStatus });
      onRefreshData();
    } catch (err) {
      console.error('Failed to toggle status', err);
    }
  };

  // Toggle Featured
  const handleToggleFeatured = async (service: ServiceItem) => {
    try {
      await api.updateService(service.id, { featured: !service.featured });
      onRefreshData();
    } catch (err) {
      console.error('Failed to toggle featured', err);
    }
  };

  // Move Display Order
  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const sorted = [...services].sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;

    const currentItem = sorted[index];
    const targetItem = sorted[targetIndex];

    const currentOrder = currentItem.displayOrder ?? index + 1;
    const targetOrder = targetItem.displayOrder ?? targetIndex + 1;

    try {
      await Promise.all([
        api.updateService(currentItem.id, { displayOrder: targetOrder }),
        api.updateService(targetItem.id, { displayOrder: currentOrder }),
      ]);
      onRefreshData();
    } catch (err) {
      console.error('Failed to reorder services', err);
    }
  };

  // Save Section Settings
  const handleSaveSectionSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updatedSiteSettings = {
        ...siteSettings,
        serviceSectionSettings: sectionSettingsForm,
      };
      await api.updateSiteSettings(updatedSiteSettings);
      onRefreshData();
      setIsSettingsModalOpen(false);
      alert('Section settings updated successfully!');
    } catch (err) {
      console.error('Failed to save section settings', err);
      alert('Failed to update section settings');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner & Action Controls */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-stone-200 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Real-Time Services CMS</span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-stone-900">
              Services & Facilities Management
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-2xl font-light">
              Manage activities, delicious dining, live music, bonfires, and campsite facilities. Changes are instantly saved to the database and live on the public website.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 text-stone-600" />
              <span>Section Settings</span>
            </button>

            <button
              onClick={handleOpenAdd}
              className="px-5 py-2.5 rounded-xl bg-[#14291D] hover:bg-[#1a3526] text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C5A059]" />
              <span>+ ADD NEW SERVICE</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="mt-8 pt-6 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search by name, food, BBQ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs border border-stone-200 rounded-xl bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C5A059]/50"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 no-scrollbar">
            {(['All', 'Included', 'Paid', 'Price on Request', 'Active', 'Inactive'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer ${
                  filterType === type
                    ? 'bg-[#14291D] text-white font-bold'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Services Table / Cards List */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-5 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-700">
            <Layers className="w-4 h-4 text-[#C5A059]" />
            <span>
              Showing {filteredServices.length} of {services.length} Services
            </span>
          </div>
          <span className="text-[11px] text-stone-400">
            Drag / use arrows to adjust display order
          </span>
        </div>

        {filteredServices.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Sparkles className="w-10 h-10 mx-auto text-stone-300" />
            <p className="text-sm font-medium text-stone-600">No services found</p>
            <p className="text-xs text-stone-400">
              Try changing your search query or filter, or click "+ ADD NEW SERVICE".
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-200">
            {filteredServices.map((service, index) => {
              const isIncluded = service.pricingType === 'Included';
              const isPaid = service.pricingType === 'Paid';
              const isRequest = service.pricingType === 'Price on Request';
              const isActive = service.status === 'Active';

              return (
                <div
                  key={service.id}
                  className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-stone-50/80 transition-colors"
                >
                  {/* Left: Reorder controls + Thumbnail + Info */}
                  <div className="flex items-start sm:items-center gap-4 flex-1">
                    {/* Reorder Buttons */}
                    <div className="flex flex-col items-center gap-1 shrink-0 bg-stone-100 p-1 rounded-lg border border-stone-200">
                      <button
                        onClick={() => handleMoveOrder(index, 'up')}
                        disabled={index === 0}
                        title="Move Up"
                        className="p-1 text-stone-500 hover:text-black disabled:opacity-20 transition-opacity cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-mono font-bold text-stone-600">
                        {service.displayOrder ?? index + 1}
                      </span>
                      <button
                        onClick={() => handleMoveOrder(index, 'down')}
                        disabled={index === filteredServices.length - 1}
                        title="Move Down"
                        className="p-1 text-stone-500 hover:text-black disabled:opacity-20 transition-opacity cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Image Thumbnail */}
                    <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-stone-200 shrink-0 border border-stone-300 shadow-sm">
                      <img
                        src={service.mainImage}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                      {service.galleryImages && service.galleryImages.length > 1 && (
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
                          +{service.galleryImages.length - 1}
                        </span>
                      )}
                    </div>

                    {/* Name, Icon, Description */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xl">{service.icon || '✨'}</span>
                        <h4 className="text-sm font-bold font-serif text-stone-900">
                          {service.name}
                        </h4>

                        {/* Featured Star toggle */}
                        <button
                          onClick={() => handleToggleFeatured(service)}
                          title={service.featured ? 'Featured on Homepage (Click to disable)' : 'Mark as Featured'}
                          className={`p-1 rounded-md transition-colors cursor-pointer ${
                            service.featured
                              ? 'text-amber-500 bg-amber-50 border border-amber-200'
                              : 'text-stone-300 hover:text-stone-500'
                          }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${service.featured ? 'fill-amber-500' : ''}`} />
                        </button>
                      </div>

                      <p className="text-xs text-stone-500 line-clamp-1 max-w-xl font-light">
                        {service.shortDescription}
                      </p>
                    </div>
                  </div>

                  {/* Right: Pricing Badge + Status + Action Buttons */}
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0">
                    {/* Price Badge */}
                    <div className="shrink-0 text-right">
                      {isIncluded && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Included in Stay</span>
                        </span>
                      )}
                      {isPaid && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                          <Tag className="w-3 h-3" />
                          <span>
                            ₹{service.price?.toLocaleString('en-IN')}{' '}
                            <span className="text-[10px] opacity-70">
                              / {service.priceUnit || 'Per Person'}
                            </span>
                          </span>
                        </span>
                      )}
                      {isRequest && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
                          <span>Price on Request</span>
                        </span>
                      )}
                    </div>

                    {/* Active/Inactive Status Toggle */}
                    <button
                      onClick={() => handleToggleStatus(service)}
                      className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-stone-100 text-stone-500 border border-stone-200 hover:bg-stone-200'
                      }`}
                    >
                      {isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{service.status}</span>
                    </button>

                    {/* Edit & Delete Action Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEdit(service)}
                        className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                        title="Edit Service"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setIsDeletingService(service)}
                        className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                        title="Delete Service"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-stone-200 my-8 overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 bg-[#14291D] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{formData.icon || '✨'}</span>
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold">
                    {editingService ? `Edit Service: ${editingService.name}` : 'Add New Service & Facility'}
                  </h3>
                  <p className="text-xs text-stone-300 font-light">
                    Saves permanently to database and displays on public website
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveService} className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Row 1: Name & Icon Preset Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Unlimited BBQ Starters (Veg/Non-Veg)"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Icon / Emoji
                  </label>
                  <input
                    type="text"
                    placeholder="✨"
                    value={formData.icon || ''}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none text-center"
                  />
                </div>
              </div>

              {/* Quick Emoji Presets */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                  Quick Icon Presets:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset.emoji}
                      onClick={() => setFormData({ ...formData, icon: preset.emoji })}
                      className={`px-2.5 py-1 rounded-lg text-xs border flex items-center gap-1 transition-all ${
                        formData.icon === preset.emoji
                          ? 'bg-[#14291D] text-white border-[#14291D] font-bold'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <span>{preset.emoji}</span>
                      <span className="text-[10px]">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 2: Pricing Type Segmented Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Pricing Model *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, pricingType: 'Included', price: null })}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      formData.pricingType === 'Included'
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 text-emerald-950'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 mt-0.5 ${formData.pricingType === 'Included' ? 'text-emerald-600' : 'text-stone-400'}`} />
                    <div>
                      <div className="text-xs font-bold">Included in Stay</div>
                      <div className="text-[10px] opacity-70">Free standard amenity with booking</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, pricingType: 'Paid', price: formData.price || 500 })}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      formData.pricingType === 'Paid'
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-500/20 text-amber-950'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                    }`}
                  >
                    <Tag className={`w-4 h-4 mt-0.5 ${formData.pricingType === 'Paid' ? 'text-amber-600' : 'text-stone-400'}`} />
                    <div>
                      <div className="text-xs font-bold">Paid Add-On</div>
                      <div className="text-[10px] opacity-70">Chargeable service with custom price</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, pricingType: 'Price on Request', price: null })}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      formData.pricingType === 'Price on Request'
                        ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-500/20 text-sky-950'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                    }`}
                  >
                    <HelpCircle className={`w-4 h-4 mt-0.5 ${formData.pricingType === 'Price on Request' ? 'text-sky-600' : 'text-stone-400'}`} />
                    <div>
                      <div className="text-xs font-bold">Price on Request</div>
                      <div className="text-[10px] opacity-70">Custom quote or on-site payment</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Conditional Price Details if Paid */}
              {formData.pricingType === 'Paid' && (
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider">
                      Price Amount (₹) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-900">
                        ₹
                      </span>
                      <input
                        type="number"
                        min={0}
                        required
                        placeholder="500"
                        value={formData.price !== null && formData.price !== undefined ? formData.price : ''}
                        onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                        className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm border border-amber-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider">
                      Price Unit / Frequency *
                    </label>
                    <select
                      value={formData.priceUnit || 'Per Person'}
                      onChange={(e) => setFormData({ ...formData, priceUnit: e.target.value as PriceUnit })}
                      className="w-full px-3 py-2 text-xs sm:text-sm border border-amber-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      {PRICE_UNIT_OPTIONS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Descriptions */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                      Short Description (Card Summary) *
                    </label>
                    <span className="text-[10px] text-stone-400">
                      {formData.shortDescription?.length || 0} / 200 chars
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="e.g. Savor freshly marinated chicken & paneer barbecue skewers grilled live around the evening bonfire."
                    value={formData.shortDescription || ''}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Full Description & Inclusions (Details Modal)
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Enter comprehensive details, inclusions, schedule, menu items, or requirements..."
                    value={formData.fullDescription || ''}
                    onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-stone-300 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none"
                  />
                </div>
              </div>

              {/* Main Image Upload & Preview */}
              <div className="space-y-3 pt-2 border-t border-stone-200">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Main Service Image *
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div className="sm:col-span-2 space-y-2">
                    <div className="flex items-center gap-3">
                      <label className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm">
                        <Upload className="w-4 h-4 text-[#C5A059]" />
                        <span>{isUploadingMain ? 'Uploading...' : 'Upload from Device'}</span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={handleUploadMainImage}
                          className="hidden"
                          disabled={isUploadingMain}
                        />
                      </label>
                      <span className="text-xs text-stone-400">or paste URL below</span>
                    </div>

                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={formData.mainImage || ''}
                      onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    />
                  </div>

                  {/* Preview Thumbnail */}
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-stone-100 border border-stone-300 shadow-sm">
                    {formData.mainImage ? (
                      <img
                        src={formData.mainImage}
                        alt="Service Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-stone-400">
                        <ImageIcon className="w-6 h-6 mb-1" />
                        <span className="text-[10px]">No image selected</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Gallery Photos */}
              <div className="space-y-3 pt-2 border-t border-stone-200">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Additional Gallery Photos (Optional)
                  </label>
                  <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>{isUploadingGallery ? 'Uploading...' : '+ Add Photos'}</span>
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleUploadGalleryImages}
                      className="hidden"
                      disabled={isUploadingGallery}
                    />
                  </label>
                </div>

                {formData.galleryImages && formData.galleryImages.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {formData.galleryImages.map((imgUrl, i) => (
                      <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-stone-300 group">
                        <img src={imgUrl} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = formData.galleryImages?.filter((_, idx) => idx !== i);
                            setFormData({ ...formData, galleryImages: updated });
                          }}
                          className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {formData.mainImage !== imgUrl && (
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, mainImage: imgUrl })}
                            className="absolute bottom-1 left-1 right-1 text-[8px] font-bold bg-[#14291D]/90 text-white py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity text-center"
                          >
                            Set Cover
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Status, Featured & Display Order Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-stone-200">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Status
                  </label>
                  <select
                    value={formData.status || 'Active'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  >
                    <option value="Active">Active (Visible)</option>
                    <option value="Inactive">Inactive (Hidden)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Featured on Homepage
                  </label>
                  <select
                    value={formData.featured ? 'Yes' : 'No'}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.value === 'Yes' })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  >
                    <option value="Yes">⭐ Yes (Featured)</option>
                    <option value="No">No (Standard)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Display Order Index
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.displayOrder || 1}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  />
                </div>
              </div>

              {/* Modal Action Buttons */}
              <div className="pt-6 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-[#14291D] hover:bg-[#1a3526] text-white text-xs font-bold shadow-lg flex items-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#C5A059]" />
                  <span>{isSaving ? 'Saving to Database...' : editingService ? 'Save Changes' : 'Create Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeletingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-stone-200 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-serif font-bold text-stone-900">
              Delete Service?
            </h3>
            <p className="text-xs text-stone-500">
              Are you sure you want to permanently delete <strong>{isDeletingService.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setIsDeletingService(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-stone-200 shadow-2xl overflow-hidden">
            <div className="p-6 bg-[#14291D] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#C5A059]" />
                <h3 className="font-serif text-lg font-bold">Services & Facilities Section Settings</h3>
              </div>
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSectionSettings} className="p-6 sm:p-8 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Section Eyebrow Badge
                </label>
                <input
                  type="text"
                  value={sectionSettingsForm.eyebrow}
                  onChange={(e) => setSectionSettingsForm({ ...sectionSettingsForm, eyebrow: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Section Main Heading
                </label>
                <input
                  type="text"
                  value={sectionSettingsForm.heading}
                  onChange={(e) => setSectionSettingsForm({ ...sectionSettingsForm, heading: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Section Subtitle
                </label>
                <textarea
                  rows={2}
                  value={sectionSettingsForm.subtitle}
                  onChange={(e) => setSectionSettingsForm({ ...sectionSettingsForm, subtitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Detailed Paragraph (Optional)
                </label>
                <textarea
                  rows={3}
                  value={sectionSettingsForm.description || ''}
                  onChange={(e) => setSectionSettingsForm({ ...sectionSettingsForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Grid Columns
                  </label>
                  <select
                    value={sectionSettingsForm.gridLayout || '3-cols'}
                    onChange={(e) => setSectionSettingsForm({ ...sectionSettingsForm, gridLayout: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  >
                    <option value="2-cols">2 Columns</option>
                    <option value="3-cols">3 Columns (Standard)</option>
                    <option value="4-cols">4 Columns (Compact)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Max Visible on Home
                  </label>
                  <select
                    value={sectionSettingsForm.maxVisible ?? 0}
                    onChange={(e) => setSectionSettingsForm({ ...sectionSettingsForm, maxVisible: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  >
                    <option value={0}>All Active Services</option>
                    <option value={3}>Top 3</option>
                    <option value={6}>Top 6</option>
                    <option value={8}>Top 8</option>
                    <option value={12}>Top 12</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                    Section Visibility
                  </label>
                  <select
                    value={sectionSettingsForm.enabled ? 'Enabled' : 'Disabled'}
                    onChange={(e) => setSectionSettingsForm({ ...sectionSettingsForm, enabled: e.target.value === 'Enabled' })}
                    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                  >
                    <option value="Enabled">Enabled (Visible)</option>
                    <option value="Disabled">Disabled (Hidden)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2 rounded-xl bg-[#14291D] hover:bg-[#1a3526] text-white text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#C5A059]" />
                  <span>{savingSettings ? 'Saving...' : 'Save Section Settings'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
