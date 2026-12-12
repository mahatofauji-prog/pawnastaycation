import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Tent,
  Package,
  Compass,
  MessageSquare,
  Settings,
  Plus,
  Trash2,
  Edit,
  Save,
  CheckCircle,
  Clock,
  Phone,
  RefreshCw,
  Search,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Sparkles,
  Layout,
  Menu,
  BookOpen,
  Upload,
  Image as ImageIcon,
  HeartHandshake,
  Check,
  FileText,
} from 'lucide-react';
import { Stay, StayPackage, Experience, BookingEnquiry, BlogPost, SiteSettings, WhyChooseUsConfig, WhyChooseUsStoryHighlight, ServiceItem } from '../types';
import { api } from '../lib/api';
import { SEOHead } from '../components/SEOHead';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import { DEMO_BUSINESS_PROFILES, DEFAULT_WHY_CHOOSE_US_STORY } from '../data/mockData';
import { ServicesManagementCMS } from '../components/admin/ServicesManagementCMS';
import { FeaturedAccommodationCMS } from '../components/admin/FeaturedAccommodationCMS';
import { PopularPackagesCMS } from '../components/admin/PopularPackagesCMS';
import { AccommodationEditModal } from '../components/admin/AccommodationEditModal';
import { PackageEditModal } from '../components/admin/PackageEditModal';
import { AdminErrorBoundary } from '../components/admin/AdminErrorBoundary';

interface AdminPageProps {
  stays: Stay[];
  packages: StayPackage[];
  experiences: Experience[];
  services?: ServiceItem[];
  blogs?: BlogPost[];
  siteSettings: SiteSettings;
  onRefreshData: () => void;
}

export function AdminPage({
  stays,
  packages,
  experiences,
  services = [],
  blogs = [],
  siteSettings,
  onRefreshData,
}: AdminPageProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    sessionStorage.getItem('pawnastay_admin_logged') === 'true'
  );
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPassword === 'Mumbai@2025') {
      setIsAuthenticated(true);
      sessionStorage.setItem('pawnastay_admin_logged', 'true');
      setLoginError('');
    } else {
      setLoginError('Incorrect password. Please enter Mumbai@2025');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('pawnastay_admin_logged');
    setLoginPassword('');
  };

  const [activeTab, setActiveTab] = useState<
    'enquiries' | 'stays' | 'packages' | 'services' | 'blogs' | 'whyChooseUs' | 'sections' | 'settings'
  >('enquiries');

  const [staysSubTab, setStaysSubTab] = useState<'inventory' | 'featured'>('inventory');
  const [packagesSubTab, setPackagesSubTab] = useState<'inventory' | 'featured'>('inventory');

  const [enquiries, setEnquiries] = useState<BookingEnquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | 'New' | 'Contacted' | 'Confirmed' | 'Cancelled'>('all');

  // Why Choose Us CMS state helpers
  const [uploadingWhyChooseUsImg, setUploadingWhyChooseUsImg] = useState(false);

  // Site Settings Form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Sync settings when prop updates
  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  // Blog Management State
  const [isAddingBlog, setIsAddingBlog] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [blogForm, setBlogForm] = useState<Partial<BlogPost>>({
    title: '',
    slug: '',
    category: 'Travel Guide',
    featuredImage: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
    excerpt: '',
    content: '',
    author: 'Pawna Travel Desk',
    readTime: '4 min read',
    publishedDate: new Date().toISOString().split('T')[0],
    status: 'Published',
    displayOrder: 1,
  });
  const [savingBlog, setSavingBlog] = useState(false);

  // New Stay Modal state
  const [isAddingStay, setIsAddingStay] = useState(false);
  const [newStay, setNewStay] = useState<Partial<Stay>>({
    name: '',
    slug: '',
    type: 'Glamping Tent',
    tagline: '',
    description: '',
    price: { amount: 2500, currency: '₹', period: 'per person / night', isPriceOnRequest: false },
    capacity: { minGuests: 2, maxGuests: 4, idealFor: 'Couples & Families' },
    mainImage: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1000&q=80',
    location: 'Pawna Lake Shore',
    amenities: ['Lake View', 'Air Conditioning', 'Private Bathroom', 'Unlimited BBQ'],
    whatsIncluded: ['Welcome Drink', 'BBQ Starters', 'Dinner & Breakfast', 'Bonfire Night'],
    houseRules: ['Check-in: 4:00 PM', 'Loud music cutoff at 10 PM'],
    isFeatured: true,
  });

  const [editingStay, setEditingStay] = useState<Stay | null>(null);
  const [editingPackage, setEditingPackage] = useState<StayPackage | null>(null);

  const [isAddingPackage, setIsAddingPackage] = useState(false);
  const [newPackage, setNewPackage] = useState<Partial<StayPackage>>({
    name: '',
    accommodationType: 'AC Cottage',
    category: 'Couple Getaway',
    price: { amount: 3000, currency: '₹', unit: 'per person / night', isPriceOnRequest: false },
    duration: '2 Days / 1 Night',
    shortDescription: 'Unforgettable experience',
    coverImage: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1000&q=80',
    inclusions: [
      { title: 'Welcome Drink', description: 'Refreshing tea/beverage' },
      { title: 'Meals Included', description: 'Evening snacks, BBQ, Buffet Dinner, Breakfast' }
    ],
    mealsIncluded: ['BBQ Starters', 'Dinner & Breakfast'],
    activities: ['Lake Boating', 'Live Acoustic Music'],
  });

  useEffect(() => {
    loadEnquiries();
  }, []);

  const loadEnquiries = async () => {
    setLoadingEnquiries(true);
    try {
      const data = await api.getEnquiries();
      setEnquiries(data);
    } catch (err) {
      console.error('Failed to load enquiries', err);
    } finally {
      setLoadingEnquiries(false);
    }
  };

  const handleUpdateEnquiryStatus = async (id: string, status: 'New' | 'Contacted' | 'Confirmed' | 'Cancelled') => {
    try {
      await api.updateEnquiryStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleApplyPreset = async (presetKey: string) => {
    const profile = DEMO_BUSINESS_PROFILES[presetKey];
    if (!profile) return;

    if (confirm(`Apply profile preset "${profile.businessName}"? This will update site branding, hero titles, and contact information.`)) {
      const updated = {
        ...settingsForm,
        businessName: profile.businessName,
        businessType: profile.businessType,
        tagline: profile.tagline,
        heroHeading: profile.heroHeading,
        heroSubheading: profile.heroSubheading,
        locationAddress: profile.locationAddress,
        phone: profile.phone,
        whatsappNumber: profile.whatsappNumber,
        whatsappDisplayPhone: profile.phone,
        email: profile.email,
        shortDescription: profile.shortDescription,
        heroImages: profile.heroImages,
      };

      setSettingsForm(updated);
      setSavingSettings(true);
      try {
        await api.updateSiteSettings(updated);
        onRefreshData();
        alert(`Preset "${profile.businessName}" applied successfully!`);
      } catch (err) {
        console.error(err);
      } finally {
        setSavingSettings(false);
      }
    }
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSavingSettings(true);
    try {
      await api.updateSiteSettings(settingsForm);
      onRefreshData();
      alert('Site settings updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleSection = (sectionId: string) => {
    const currentSections = settingsForm.homepageSections || [];
    const updated = currentSections.map((sec) =>
      sec.id === sectionId ? { ...sec, enabled: !sec.enabled } : sec
    );
    setSettingsForm({ ...settingsForm, homepageSections: updated });
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const sections = [...(settingsForm.homepageSections || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const temp = sections[index];
    sections[index] = sections[targetIndex];
    sections[targetIndex] = temp;

    // re-assign orders
    const reordered = sections.map((s, i) => ({ ...s, order: i + 1 }));
    setSettingsForm({ ...settingsForm, homepageSections: reordered });
  };

  const handleCreateStay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStay.name) return;

    const created: Stay = {
      id: `stay-${Date.now()}`,
      slug: newStay.name.toLowerCase().replace(/\s+/g, '-'),
      name: newStay.name,
      type: newStay.type as any,
      tagline: newStay.tagline || 'Lakeside retreat',
      description: newStay.description || 'Peaceful getaway',
      price: newStay.price || { amount: 2500, currency: '₹', period: 'per person', isPriceOnRequest: false },
      capacity: newStay.capacity || { minGuests: 2, maxGuests: 4, idealFor: 'Couples & Families' },
      mainImage: newStay.mainImage || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75',
      galleryImages: [newStay.mainImage!],
      location: settingsForm.locationAddress,
      checkInTime: '4:00 PM',
      checkOutTime: '11:00 AM',
      amenities: newStay.amenities || [],
      whatsIncluded: newStay.whatsIncluded || [],
      houseRules: newStay.houseRules || [],
      cancellationPolicy: 'Standard cancellation policy applies.',
      isFeatured: !!newStay.isFeatured,
      isLakeView: true,
      isPrivate: true,
      isFamilyFriendly: true,
      isCoupleFriendly: true,
    };

    try {
      await api.createStay(created);
      onRefreshData();
      setIsAddingStay(false);
      alert('New accommodation added successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStay = async (id: string) => {
    if (confirm('Are you sure you want to delete this stay?')) {
      try {
        await api.deleteStay(id);
        onRefreshData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPackage.name) return;

    const created: StayPackage = {
      id: `package-${Date.now()}`,
      slug: newPackage.name.toLowerCase().replace(/\s+/g, '-'),
      name: newPackage.name,
      accommodationType: newPackage.accommodationType || 'AC Cottage',
      category: newPackage.category as any || 'Couple Getaway',
      coverImage: newPackage.coverImage || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75',
      galleryImages: [newPackage.coverImage || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75'],
      shortDescription: newPackage.shortDescription || 'Curated escape package',
      fullDescription: newPackage.shortDescription || 'Curated escape package with amazing lakeside view and meals.',
      duration: newPackage.duration || '2 Days / 1 Night',
      price: newPackage.price || { amount: 3000, currency: '₹', unit: 'per person / night', isPriceOnRequest: false },
      inclusions: newPackage.inclusions || [],
      mealsIncluded: newPackage.mealsIncluded || [],
      activities: newPackage.activities || [],
      itinerary: [],
      thingsToCarry: ['Warm clothes', 'Comfortable shoes', 'Personal toiletries'],
      importantInfo: ['No loud music after 10:00 PM', 'Swimming pool timing: 8 AM to 6 PM'],
      cancellationPolicy: 'Non-refundable if cancelled less than 48 hours before check-in.',
      isPopular: false,
      status: 'Active',
      displayOrder: (packages.length + 1),
    };

    try {
      await api.createPackage(created);
      onRefreshData();
      setIsAddingPackage(false);
      alert('New package created successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to create package. Please try again.');
    }
  };

  const handleDeletePackage = async (id: string) => {
    if (confirm('Are you sure you want to delete this stay package?')) {
      try {
        await api.deletePackage(id);
        onRefreshData();
      } catch (err) {
        console.error(err);
        alert('Failed to delete package.');
      }
    }
  };

  const handleOpenAddBlog = () => {
    setEditingBlog(null);
    setBlogForm({
      title: '',
      slug: '',
      category: 'Travel Guide',
      featuredImage: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
      excerpt: '',
      content: '',
      author: 'Pawna Travel Desk',
      readTime: '4 min read',
      publishedDate: new Date().toISOString().split('T')[0],
      status: 'Published',
      displayOrder: (blogs.length + 1),
    });
    setIsAddingBlog(true);
  };

  const handleOpenEditBlog = (b: BlogPost) => {
    setEditingBlog(b);
    setBlogForm({ ...b });
    setIsAddingBlog(true);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title || !blogForm.excerpt) {
      alert('Please provide at least a title and short excerpt for the story.');
      return;
    }

    setSavingBlog(true);
    try {
      const generatedSlug = (blogForm.slug || blogForm.title || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      if (editingBlog) {
        await api.updateBlog(editingBlog.id, {
          ...blogForm,
          slug: generatedSlug,
        });
      } else {
        const newPost: BlogPost = {
          id: `blog-${Date.now()}`,
          title: blogForm.title || 'Untitled Story',
          slug: generatedSlug,
          category: blogForm.category || 'Travel Guide',
          featuredImage: blogForm.featuredImage || 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
          excerpt: blogForm.excerpt || '',
          content: blogForm.content || '',
          author: blogForm.author || 'Pawna Staycation Editorial',
          readTime: blogForm.readTime || '4 min read',
          publishedDate: blogForm.publishedDate || new Date().toISOString().split('T')[0],
          status: blogForm.status || 'Published',
          displayOrder: blogForm.displayOrder || (blogs.length + 1),
        };
        await api.createBlog(newPost);
      }

      onRefreshData();
      setIsAddingBlog(false);
      setEditingBlog(null);
      alert(editingBlog ? 'Blog story updated successfully!' : 'New blog story published successfully!');
    } catch (err) {
      console.error('Failed to save blog:', err);
      alert('Error saving blog post. Please try again.');
    } finally {
      setSavingBlog(false);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (confirm('Are you sure you want to delete this blog story?')) {
      try {
        await api.deleteBlog(id);
        onRefreshData();
      } catch (err) {
        console.error('Failed to delete blog:', err);
      }
    }
  };

  const handleToggleBlogStatus = async (blog: BlogPost) => {
    const nextStatus = blog.status === 'Published' ? 'Draft' : 'Published';
    try {
      await api.updateBlog(blog.id, { status: nextStatus });
      onRefreshData();
    } catch (err) {
      console.error('Failed to update blog status:', err);
    }
  };

  const filteredEnquiries = enquiries.filter((e) =>
    enquiryFilter === 'all' ? true : e.status === enquiryFilter
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-stone-100">
        <SEOHead
          title={`Admin Login | ${siteSettings.businessName}`}
          description="Secure Admin Portal Login."
        />
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xl max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#14291D] rounded-2xl mx-auto flex items-center justify-center mb-4 text-[#C5A059] shadow-md">
              <Sliders className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#14291D]">Admin Portal Login</h2>
            <p className="text-xs text-stone-500 mt-1">Enter password to manage {siteSettings.businessName}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs font-bold uppercase text-[#14291D] block mb-2">Admin Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full bg-stone-50 border border-stone-300 p-3.5 rounded-xl text-sm font-semibold text-stone-900 focus:outline-none focus:border-[#C5A059]"
                autoFocus
              />
              {loginError && <p className="text-xs text-red-600 font-semibold mt-1.5">{loginError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] font-extrabold text-xs uppercase tracking-wider shadow-lg transition-colors cursor-pointer"
            >
              Login to CMS
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 pb-24">
      <SEOHead
        title={`Admin CMS Suite | ${siteSettings.businessName}`}
        description="White-Label CMS & Business Management System."
      />

      {/* Admin Top Header */}
      <div className="bg-[#14291D] text-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8 border-b border-[#C5A059]/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#C5A059]" />
              <h1 className="font-serif text-2xl font-bold">{settingsForm.businessName} CMS Suite</h1>
            </div>
            <p className="text-xs text-stone-300 mt-1">
              Universal hospitality template CMS. Configure brand details, homepage sections, and booking enquiries.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                loadEnquiries();
                onRefreshData();
              }}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Refresh Data</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-xs font-bold text-red-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Demo Business Profile Loader Bar */}
        <div className="max-w-7xl mx-auto mt-6 pt-4 border-t border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#C5A059] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>1-Click Business Profile Switcher:</span>
            </span>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => handleApplyPreset('pawnastaycation')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#C5A059] hover:text-[#14291D] text-xs font-bold text-white transition-colors shrink-0 cursor-pointer"
              >
                ⛺ Pawna Camping
              </button>
              <button
                onClick={() => handleApplyPreset('pinevalley')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#C5A059] hover:text-[#14291D] text-xs font-bold text-white transition-colors shrink-0 cursor-pointer"
              >
                🌲 Mountain Resort
              </button>
              <button
                onClick={() => handleApplyPreset('azurehaven')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#C5A059] hover:text-[#14291D] text-xs font-bold text-white transition-colors shrink-0 cursor-pointer"
              >
                🏖️ Coastal Villa
              </button>
              <button
                onClick={() => handleApplyPreset('wildriver')}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#C5A059] hover:text-[#14291D] text-xs font-bold text-white transition-colors shrink-0 cursor-pointer"
              >
                🌊 River Adventure
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
          <button
            onClick={() => setActiveTab('enquiries')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'enquiries'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-[#C5A059]" />
            <span>Enquiries ({enquiries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('stays')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'stays'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <Tent className="w-4 h-4 text-[#C5A059]" />
            <span>Accommodations ({stays.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('packages')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'packages'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <Package className="w-4 h-4 text-[#C5A059]" />
            <span>Packages ({packages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('services')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'services'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <span>Services & Facilities ({services.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('blogs')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'blogs'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#C5A059]" />
            <span>Stories & Blogs ({blogs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('sections')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'sections'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <Layout className="w-4 h-4 text-[#C5A059]" />
            <span>Homepage Builder</span>
          </button>

          <button
            onClick={() => setActiveTab('whyChooseUs')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'whyChooseUs'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <span>Why Choose Us (Story)</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#14291D] text-[#FAF8F5] shadow-md border border-[#C5A059]/40'
                : 'bg-white text-stone-700 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <Settings className="w-4 h-4 text-[#C5A059]" />
            <span>Brand & Settings</span>
          </button>
        </div>

        {/* TAB 1: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-[#14291D]">Booking Enquiries Log</h3>

              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-500 font-semibold">Filter:</span>
                <select
                  value={enquiryFilter}
                  onChange={(e) => setEnquiryFilter(e.target.value as any)}
                  className="bg-stone-50 border border-stone-200 rounded-xl py-1.5 px-3 text-xs font-bold text-[#14291D]"
                >
                  <option value="all">All Enquiries</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              {filteredEnquiries.length > 0 ? (
                filteredEnquiries.map((enq) => {
                  const waUrl = buildWhatsAppUrl(
                    enq.phone,
                    `Hello ${enq.customerName}, following up on your enquiry (${enq.id}) for ${enq.stayTypeOrName} at ${settingsForm.businessName}.`
                  );

                  return (
                    <div
                      key={enq.id}
                      className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-xs bg-[#14291D] text-[#C5A059] px-2.5 py-1 rounded-md">
                            {enq.id}
                          </span>
                          <span className="text-sm font-bold text-[#14291D]">{enq.customerName}</span>
                          <span className="text-xs text-stone-500">📱 {enq.phone}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                              enq.status === 'New'
                                ? 'bg-amber-100 text-amber-800'
                                : enq.status === 'Confirmed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            Status: {enq.status}
                          </span>

                          <select
                            value={enq.status}
                            onChange={(e) =>
                              handleUpdateEnquiryStatus(enq.id, e.target.value as any)
                            }
                            className="bg-stone-50 border border-stone-200 rounded-lg text-xs p-1 font-semibold"
                          >
                            <option value="New">Set New</option>
                            <option value="Contacted">Set Contacted</option>
                            <option value="Confirmed">Set Confirmed</option>
                            <option value="Cancelled">Set Cancelled</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-stone-400 font-bold uppercase block">Property / Package</span>
                          <span className="font-bold text-[#14291D]">{enq.stayTypeOrName}</span>
                        </div>
                        <div>
                          <span className="text-stone-400 font-bold uppercase block">Check-in</span>
                          <span className="font-bold text-stone-800">{enq.checkIn}</span>
                        </div>
                        <div>
                          <span className="text-stone-400 font-bold uppercase block">Guests</span>
                          <span className="font-bold text-stone-800">{enq.guests} Guests</span>
                        </div>
                        <div>
                          <span className="text-stone-400 font-bold uppercase block">Received</span>
                          <span className="text-stone-600">{new Date(enq.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {enq.message && (
                        <div className="p-3 bg-stone-50 rounded-xl text-xs text-stone-700">
                          <strong>Note:</strong> {enq.message}
                        </div>
                      )}

                      <div className="pt-2 flex justify-end">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>WhatsApp Guest</span>
                        </a>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white p-12 text-center rounded-2xl text-stone-500 text-xs">
                  No enquiries logged under this filter.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: STAYS */}
        {activeTab === 'stays' && (
          <div className="space-y-6">
            {/* Sub Tabs */}
            <div className="flex border-b border-stone-200 gap-6 mb-2">
              <button
                onClick={() => setStaysSubTab('inventory')}
                className={`pb-3 font-serif text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  staysSubTab === 'inventory'
                    ? 'border-[#14291D] text-[#14291D]'
                    : 'border-transparent text-stone-400 hover:text-stone-600'
                }`}
              >
                Accommodations Inventory ({stays.length})
              </button>
              <button
                onClick={() => setStaysSubTab('featured')}
                className={`pb-3 font-serif text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  staysSubTab === 'featured'
                    ? 'border-[#14291D] text-[#14291D]'
                    : 'border-transparent text-stone-400 hover:text-stone-600'
                }`}
              >
                ★ Featured Accommodation CMS
              </button>
            </div>

            {staysSubTab === 'featured' ? (
              <AdminErrorBoundary sectionName="Featured Accommodation CMS">
                <FeaturedAccommodationCMS
                  stays={stays}
                  siteSettings={settingsForm}
                  onRefreshData={onRefreshData}
                />
              </AdminErrorBoundary>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-stone-200">
                  <h3 className="font-serif text-lg font-bold text-[#14291D]">Accommodations Inventory</h3>
                  <button
                    onClick={() => setIsAddingStay(!isAddingStay)}
                    className="px-4 py-2 rounded-xl bg-[#14291D] text-[#FAF8F5] text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#C5A059]" />
                    <span>Add Accommodation</span>
                  </button>
                </div>

                {/* Add Stay Form */}
                {isAddingStay && (
                  <form onSubmit={handleCreateStay} className="bg-white p-6 rounded-3xl border-2 border-[#C5A059]/40 space-y-4">
                    <h4 className="font-serif text-xl font-bold text-[#14291D]">Create New Accommodation</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Stay Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Luxury AC Glamping Suite"
                          value={newStay.name}
                          onChange={(e) => setNewStay({ ...newStay, name: e.target.value })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Type</label>
                        <select
                          value={newStay.type}
                          onChange={(e) => setNewStay({ ...newStay, type: e.target.value as any })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        >
                          <option value="Glamping Tent">Glamping Tent</option>
                          <option value="Cottage">Cottage</option>
                          <option value="Camping">Camping</option>
                          <option value="Villa / Suite">Villa / Suite</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Starting Price (₹)</label>
                        <input
                          type="number"
                          value={newStay.price?.amount || 2500}
                          onChange={(e) =>
                            setNewStay({
                              ...newStay,
                              price: { amount: Number(e.target.value), currency: '₹', period: 'per person / night', isPriceOnRequest: false },
                            })
                          }
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Cover Image URL</label>
                        <input
                          type="url"
                          value={newStay.mainImage}
                          onChange={(e) => setNewStay({ ...newStay, mainImage: e.target.value })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-stone-600 block mb-1">Short Description</label>
                      <textarea
                        rows={2}
                        value={newStay.description}
                        onChange={(e) => setNewStay({ ...newStay, description: e.target.value })}
                        className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsAddingStay(false)}
                        className="px-4 py-2 border rounded-xl text-xs font-bold text-stone-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 bg-[#14291D] text-[#FAF8F5] text-xs font-bold rounded-xl shadow"
                      >
                        Save Accommodation
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {[...stays].sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999)).map((s, idx) => (
                    <div key={s.id} className="bg-white rounded-2xl overflow-hidden border border-stone-200 p-4 space-y-3 relative">
                      <div className="relative">
                        <img src={s.mainImage} alt={s.name} className="w-full h-36 object-cover rounded-xl" />
                        <span className="absolute top-2 left-2 px-2.5 py-1 bg-[#14291D] text-[#FAF8F5] text-[10px] font-bold rounded-lg shadow border border-[#C5A059]/40">
                          Order #{s.displayOrder ?? idx + 1}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#C5A059]">{s.type}</span>
                        <h4 className="font-bold text-sm text-[#14291D]">{s.name}</h4>
                        <p className="text-xs font-bold text-stone-800 mt-0.5">
                          {s.price.isPriceOnRequest ? 'Price on Request' : `₹${s.price.amount} ${s.price.period}`}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-stone-100 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-stone-400">ID: {s.id}</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingStay(s)}
                            className="p-1.5 text-[#C5A059] hover:bg-stone-50 rounded-lg transition-all cursor-pointer"
                            title="Edit Accommodation Details"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStay(s.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Stay"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}


        {/* TAB 3: PACKAGES */}
        {activeTab === 'packages' && (
          <div className="space-y-6">
            {/* Sub Tabs */}
            <div className="flex border-b border-stone-200 gap-6 mb-2">
              <button
                onClick={() => setPackagesSubTab('inventory')}
                className={`pb-3 font-serif text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  packagesSubTab === 'inventory'
                    ? 'border-[#14291D] text-[#14291D]'
                    : 'border-transparent text-stone-400 hover:text-stone-600'
                }`}
              >
                Packages Inventory ({packages.length})
              </button>
              <button
                onClick={() => setPackagesSubTab('featured')}
                className={`pb-3 font-serif text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  packagesSubTab === 'featured'
                    ? 'border-[#14291D] text-[#14291D]'
                    : 'border-transparent text-stone-400 hover:text-stone-600'
                }`}
              >
                ★ Popular Packages CMS
              </button>
            </div>

            {packagesSubTab === 'featured' ? (
              <AdminErrorBoundary sectionName="Popular Packages CMS">
                <PopularPackagesCMS
                  packages={packages}
                  siteSettings={settingsForm}
                  onRefreshData={onRefreshData}
                />
              </AdminErrorBoundary>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-stone-200">
                  <h3 className="font-serif text-lg font-bold text-[#14291D]">Packages Inventory</h3>
                  <button
                    onClick={() => setIsAddingPackage(!isAddingPackage)}
                    className="px-4 py-2 rounded-xl bg-[#14291D] text-[#FAF8F5] text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#C5A059]" />
                    <span>Add Package</span>
                  </button>
                </div>

                {/* Add Package Form */}
                {isAddingPackage && (
                  <form onSubmit={handleCreatePackage} className="bg-white p-6 rounded-3xl border-2 border-[#C5A059]/40 space-y-4">
                    <h4 className="font-serif text-xl font-bold text-[#14291D]">Create New Package</h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Package Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Romantic Sunset Couple Getaway"
                          value={newPackage.name}
                          onChange={(e) => setNewPackage({ ...newPackage, name: e.target.value })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Accommodation Type Tag</label>
                        <select
                          value={newPackage.accommodationType}
                          onChange={(e) => setNewPackage({ ...newPackage, accommodationType: e.target.value })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        >
                          <option value="AC Cottage">AC Cottage</option>
                          <option value="Luxury Cottage">Luxury Cottage</option>
                          <option value="Swiss Cottage">Swiss Cottage</option>
                          <option value="Glass Cottage">Glass Cottage</option>
                          <option value="Camping Tent">Camping Tent</option>
                          <option value="Glamping Tent">Glamping Tent</option>
                          <option value="Bambu Triangle">Bambu Triangle</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Starting Price (₹)</label>
                        <input
                          type="number"
                          value={newPackage.price?.amount || 3000}
                          onChange={(e) =>
                            setNewPackage({
                              ...newPackage,
                              price: { amount: Number(e.target.value), currency: '₹', unit: 'per person / night', isPriceOnRequest: false },
                            })
                          }
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Cover Image URL</label>
                        <input
                          type="url"
                          value={newPackage.coverImage}
                          onChange={(e) => setNewPackage({ ...newPackage, coverImage: e.target.value })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Duration</label>
                        <input
                          type="text"
                          value={newPackage.duration}
                          onChange={(e) => setNewPackage({ ...newPackage, duration: e.target.value })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-stone-600 block mb-1">Category</label>
                        <select
                          value={newPackage.category}
                          onChange={(e) => setNewPackage({ ...newPackage, category: e.target.value as any })}
                          className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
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

                    <div>
                      <label className="text-xs font-bold text-stone-600 block mb-1">Short Description</label>
                      <textarea
                        rows={2}
                        value={newPackage.shortDescription}
                        onChange={(e) => setNewPackage({ ...newPackage, shortDescription: e.target.value })}
                        className="w-full bg-stone-50 border p-2.5 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsAddingPackage(false)}
                        className="px-4 py-2 border rounded-xl text-xs font-bold text-stone-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 bg-[#14291D] text-[#FAF8F5] text-xs font-bold rounded-xl shadow"
                      >
                        Save Package
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {packages.map((pkg) => (
                    <div key={pkg.id} className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="relative">
                          <img src={pkg.coverImage} alt={pkg.name} className="w-full h-36 object-cover rounded-xl" />
                          {pkg.accommodationType && (
                            <span className="absolute bottom-2 left-2 px-2.5 py-1 bg-amber-500 text-white text-[9px] font-bold uppercase rounded-lg shadow-sm border border-amber-300 flex items-center gap-1">
                              🏡 {pkg.accommodationType}
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-[#C5A059]">{pkg.category}</span>
                          <h4 className="font-bold text-sm text-[#14291D] line-clamp-1">{pkg.name}</h4>
                          <p className="text-xs text-stone-500 font-bold">
                            {pkg.price?.isPriceOnRequest ? 'Price on Request' : `₹${pkg.price?.amount} ${pkg.price?.unit}`}
                          </p>
                          <p className="text-[11px] text-stone-500 mt-1 line-clamp-2">{pkg.shortDescription}</p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-100 flex justify-between items-center">
                        <span className="text-[10px] font-bold text-stone-400">ID: {pkg.id}</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingPackage(pkg)}
                            className="p-1.5 text-[#C5A059] hover:bg-stone-50 rounded-lg transition-all cursor-pointer"
                            title="Edit Package CMS"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePackage(pkg.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Package"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: SERVICES & FACILITIES MANAGEMENT */}
        {activeTab === 'services' && (
          <AdminErrorBoundary sectionName="Services Management CMS">
            <ServicesManagementCMS
              services={services}
              siteSettings={siteSettings}
              onRefreshData={onRefreshData}
            />
          </AdminErrorBoundary>
        )}

        {/* TAB: BLOGS & STORIES */}
        {activeTab === 'blogs' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#14291D]">Stories from Pawna — Blog CMS</h3>
                <p className="text-xs text-stone-500 mt-1">
                  Create, edit, publish editorial travel guides, itineraries, and lakeside stories for visitors.
                </p>
              </div>

              <button
                onClick={handleOpenAddBlog}
                className="px-5 py-3 rounded-2xl bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C5A059]" />
                <span>New Blog Story</span>
              </button>
            </div>

            {/* Blogs List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <div key={blog.id} className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden bg-stone-100">
                      <img
                        src={blog.featuredImage}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                      <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        blog.status === 'Published' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
                      }`}>
                        {blog.status}
                      </span>
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/60 text-white backdrop-blur-xs">
                        {blog.category}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-2 text-[11px] text-stone-500 mb-2">
                        <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>{blog.readTime}</span>
                        <span>•</span>
                        <span>{blog.publishedDate}</span>
                      </div>
                      <h4 className="font-serif text-lg font-bold text-[#14291D] leading-snug line-clamp-2 mb-2">
                        {blog.title}
                      </h4>
                      <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                        {blog.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleToggleBlogStatus(blog)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 cursor-pointer flex items-center gap-1"
                    >
                      {blog.status === 'Published' ? <EyeOff className="w-3.5 h-3.5 text-amber-600" /> : <Eye className="w-3.5 h-3.5 text-emerald-600" />}
                      <span>{blog.status === 'Published' ? 'Unpublish' : 'Publish'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditBlog(blog)}
                        className="p-2 rounded-lg bg-stone-200 hover:bg-[#C5A059] hover:text-[#14291D] text-stone-700 transition-colors cursor-pointer"
                        title="Edit Story"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBlog(blog.id)}
                        className="p-2 rounded-lg bg-red-100 hover:bg-red-500 hover:text-white text-red-600 transition-colors cursor-pointer"
                        title="Delete Story"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal for Add / Edit Blog */}
            {isAddingBlog && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full border border-stone-200 shadow-2xl my-8">
                  <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-6">
                    <h3 className="font-serif text-2xl font-bold text-[#14291D]">
                      {editingBlog ? 'Edit Blog Story' : 'Create New Blog Story'}
                    </h3>
                    <button
                      onClick={() => setIsAddingBlog(false)}
                      className="text-stone-400 hover:text-stone-800 font-bold text-xl cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleSaveBlog} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Story Title</label>
                      <input
                        type="text"
                        required
                        value={blogForm.title || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                        placeholder="e.g. Complete Guide to Pawna Lake Camping (2025 Edition)"
                        className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Category</label>
                        <select
                          value={blogForm.category || 'Travel Guide'}
                          onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                          className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                        >
                          <option value="Travel Guide">Travel Guide</option>
                          <option value="Camping Guide">Camping Guide</option>
                          <option value="Romantic Getaways">Romantic Getaways</option>
                          <option value="Monsoon Pawna">Monsoon Pawna</option>
                          <option value="Itineraries">Itineraries</option>
                          <option value="Local Food & Culture">Local Food & Culture</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Read Time</label>
                        <input
                          type="text"
                          value={blogForm.readTime || '4 min read'}
                          onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                          placeholder="e.g. 5 min read"
                          className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Featured Image URL</label>
                      <input
                        type="url"
                        value={blogForm.featuredImage || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, featuredImage: e.target.value })}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Short Excerpt / Summary</label>
                      <textarea
                        rows={2}
                        required
                        value={blogForm.excerpt || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                        placeholder="A captivating summary displayed on the card..."
                        className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Full Article Content (Markdown supported)</label>
                      <textarea
                        rows={8}
                        value={blogForm.content || ''}
                        onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                        placeholder="Write your story content here. Use ## for headings, - for bullet points, **text** for bold..."
                        className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-mono font-medium text-stone-800"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Author</label>
                        <input
                          type="text"
                          value={blogForm.author || 'Pawna Staycation Editorial'}
                          onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                          className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Publication Status</label>
                        <select
                          value={blogForm.status || 'Published'}
                          onChange={(e) => setBlogForm({ ...blogForm, status: e.target.value as any })}
                          className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                        >
                          <option value="Published">Published (Live on Website)</option>
                          <option value="Draft">Draft (Hidden)</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsAddingBlog(false)}
                        className="px-5 py-3 rounded-xl border border-stone-300 font-bold text-xs text-stone-600 hover:bg-stone-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingBlog}
                        className="px-6 py-3 rounded-xl bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow cursor-pointer"
                      >
                        <Save className="w-4 h-4 text-[#C5A059]" />
                        <span>{savingBlog ? 'Saving...' : editingBlog ? 'Update Story' : 'Publish Story'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: HOMEPAGE BUILDER */}
        {activeTab === 'sections' && (
          <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6 max-w-3xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#14291D]">Homepage Section Builder</h3>
                <p className="text-xs text-stone-500 mt-1">Enable, disable, and reorder sections on the homepage.</p>
              </div>

              <button
                onClick={() => handleSaveSettings()}
                className="px-5 py-2.5 bg-[#14291D] text-[#FAF8F5] text-xs font-bold rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#C5A059]" />
                <span>Save Layout</span>
              </button>
            </div>

            <div className="space-y-3">
              {(settingsForm.homepageSections || []).map((sec, index) => (
                <div
                  key={sec.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                    sec.enabled !== false
                      ? 'bg-stone-50 border-stone-200 text-[#14291D]'
                      : 'bg-stone-100/50 border-dashed border-stone-300 text-stone-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#14291D] text-[#C5A059] font-mono text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm">{sec.title}</h4>
                      <p className="text-[10px] opacity-70">ID: {sec.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Move Up */}
                    <button
                      onClick={() => handleMoveSection(index, 'up')}
                      disabled={index === 0}
                      className="p-1.5 rounded-lg border bg-white hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>

                    {/* Move Down */}
                    <button
                      onClick={() => handleMoveSection(index, 'down')}
                      disabled={index === (settingsForm.homepageSections || []).length - 1}
                      className="p-1.5 rounded-lg border bg-white hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>

                    {/* Toggle Enable/Disable */}
                    <button
                      onClick={() => handleToggleSection(sec.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer ${
                        sec.enabled !== false
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {sec.enabled !== false ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    {/* Quick Edit for Why Choose Us Story */}
                    {sec.id === 'whyChooseUs' && (
                      <button
                        onClick={() => setActiveTab('whyChooseUs')}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#C5A059]/15 text-[#8c6b24] hover:bg-[#C5A059]/25 flex items-center gap-1 cursor-pointer transition-colors"
                        title="Edit Brand Story & Content"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit Story</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: WHY CHOOSE US (BRAND STORY CMS) */}
        {activeTab === 'whyChooseUs' && (() => {
          const config: WhyChooseUsConfig = settingsForm.whyChooseUs || DEFAULT_WHY_CHOOSE_US_STORY;

          const updateConfig = (updates: Partial<WhyChooseUsConfig>) => {
            setSettingsForm({
              ...settingsForm,
              whyChooseUs: {
                ...config,
                ...updates,
              },
            });
          };

          const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            setUploadingWhyChooseUsImg(true);
            try {
              const url = await api.uploadImage(file);
              updateConfig({ image: url });
              alert('Image uploaded successfully! Remember to click "Save Brand Story" below.');
            } catch (err) {
              console.error('Failed to upload image:', err);
              alert('Failed to upload image. Please try again.');
            } finally {
              setUploadingWhyChooseUsImg(false);
            }
          };

          const handleUpdateHighlight = (index: number, field: 'icon' | 'title', value: string) => {
            const list = [...(config.highlights || DEFAULT_WHY_CHOOSE_US_STORY.highlights)];
            list[index] = { ...list[index], [field]: value };
            updateConfig({ highlights: list });
          };

          const handleAddHighlight = () => {
            const list = [...(config.highlights || DEFAULT_WHY_CHOOSE_US_STORY.highlights)];
            list.push({
              id: `hl-${Date.now()}`,
              icon: '✨',
              title: 'New Feature Highlight',
            });
            updateConfig({ highlights: list });
          };

          const handleRemoveHighlight = (index: number) => {
            const list = [...(config.highlights || DEFAULT_WHY_CHOOSE_US_STORY.highlights)];
            list.splice(index, 1);
            updateConfig({ highlights: list });
          };

          return (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm space-y-8 max-w-4xl">
              {/* Header with Save Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#14291D]/5 text-[#14291D] text-xs font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Editorial Brand Narrative</span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#14291D]">
                    Why Choose Us — Brand Story CMS
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    Manage the rich brand story, campsite photograph, 4 editorial paragraphs, highlights, and trust modules.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSaveSettings()}
                  disabled={savingSettings}
                  className="px-6 py-3 rounded-2xl bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] font-extrabold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <Save className="w-4 h-4 text-[#C5A059]" />
                  <span>{savingSettings ? 'Saving...' : 'Save Brand Story'}</span>
                </button>
              </div>

              {/* 1. VISIBILITY & HEADINGS */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#14291D] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                  <span>1. Section Visibility & Titles</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Section Visibility
                    </label>
                    <button
                      type="button"
                      onClick={() => updateConfig({ enabled: config.enabled === false ? true : false })}
                      className={`w-full p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer border ${
                        config.enabled !== false
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-stone-100 border-stone-300 text-stone-600'
                      }`}
                    >
                      {config.enabled !== false ? (
                        <>
                          <Eye className="w-4 h-4" />
                          <span>Visible on Homepage</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-4 h-4" />
                          <span>Hidden from Homepage</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="sm:col-span-1">
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={config.eyebrow}
                      onChange={(e) => updateConfig({ eyebrow: e.target.value })}
                      placeholder="e.g. WHY CHOOSE US"
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Main Heading Title
                    </label>
                    <input
                      type="text"
                      value={config.heading}
                      onChange={(e) => updateConfig({ heading: e.target.value })}
                      placeholder="e.g. Your Perfect Pawna Lake Camping Experience"
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* 2. CAMPSITE PHOTOGRAPHY & UPLOAD */}
              <div className="space-y-4 pt-4 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#14291D] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                  <span>2. Campsite Photograph & Image Upload</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Image Preview */}
                  <div className="md:col-span-5">
                    <div className="relative rounded-2xl overflow-hidden border border-stone-200 shadow-md bg-stone-100 h-52 sm:h-60 group">
                      <img
                        src={config.image || DEFAULT_WHY_CHOOSE_US_STORY.image}
                        alt="Campsite Story Preview"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-2 left-2 right-2 px-3 py-1.5 bg-black/70 backdrop-blur-sm rounded-lg text-white text-[10px] truncate">
                        {config.image}
                      </div>
                    </div>
                  </div>

                  {/* Upload Controls */}
                  <div className="md:col-span-7 space-y-4">
                    <div>
                      <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                        Direct Image Upload (Stored permanently in database)
                      </label>
                      <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-stone-300 hover:border-[#14291D] rounded-xl cursor-pointer bg-stone-50 hover:bg-stone-100 transition-colors">
                        <Upload className="w-4 h-4 text-[#C5A059]" />
                        <span className="text-xs font-bold text-[#14291D]">
                          {uploadingWhyChooseUsImg ? 'Uploading...' : 'Upload from Device'}
                        </span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={handleImageUpload}
                          disabled={uploadingWhyChooseUsImg}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                        Or Paste Custom Image URL
                      </label>
                      <input
                        type="url"
                        value={config.image}
                        onChange={(e) => updateConfig({ image: e.target.value })}
                        placeholder="https://..."
                        className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateConfig({ image: DEFAULT_WHY_CHOOSE_US_STORY.image })}
                        className="px-3 py-1 rounded-lg text-[11px] font-bold bg-stone-100 text-stone-700 hover:bg-stone-200 border cursor-pointer"
                      >
                        Reset to Default Campsite Photo
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateConfig({
                            image:
                              'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
                          })
                        }
                        className="px-3 py-1 rounded-lg text-[11px] font-bold bg-stone-100 text-stone-700 hover:bg-stone-200 border cursor-pointer"
                      >
                        Sunset Over Lake Preset
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. FOUR EDITORIAL PARAGRAPHS & CLOSING QUOTE */}
              <div className="space-y-4 pt-4 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#14291D] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                  <span>3. Editorial Narrative (4 Story Paragraphs + Closing Quote)</span>
                </h4>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Paragraph 1 (Location, Lake Views & Hygiene)
                    </label>
                    <textarea
                      rows={3}
                      value={config.paragraph1}
                      onChange={(e) => updateConfig({ paragraph1: e.target.value })}
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-medium leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Paragraph 2 (Campground Segregation, Privacy & Safety)
                    </label>
                    <textarea
                      rows={2}
                      value={config.paragraph2}
                      onChange={(e) => updateConfig({ paragraph2: e.target.value })}
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-medium leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Paragraph 3 (Fresh Food & Produce Quality)
                    </label>
                    <textarea
                      rows={2}
                      value={config.paragraph3}
                      onChange={(e) => updateConfig({ paragraph3: e.target.value })}
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-medium leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Paragraph 4 (Campground Heritage & Establishment: Sept 25, 2020)
                    </label>
                    <textarea
                      rows={2}
                      value={config.paragraph4}
                      onChange={(e) => updateConfig({ paragraph4: e.target.value })}
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-medium leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Closing Statement / Invitation Quote
                    </label>
                    <input
                      type="text"
                      value={config.closingStatement}
                      onChange={(e) => updateConfig({ closingStatement: e.target.value })}
                      placeholder="e.g. Join us at the campsite and let's make lots of memories together."
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold italic"
                    />
                  </div>
                </div>
              </div>

              {/* 4. SUPPORTING HIGHLIGHTS LIST */}
              <div className="space-y-4 pt-4 border-t border-stone-200">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-[#14291D] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                    <span>4. Supporting Feature Highlights (Icons & Text)</span>
                  </h4>

                  <button
                    type="button"
                    onClick={handleAddHighlight}
                    className="px-3 py-1.5 bg-[#14291D] text-[#FAF8F5] text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Add Highlight</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(config.highlights || DEFAULT_WHY_CHOOSE_US_STORY.highlights).map((hl, index) => (
                    <div
                      key={hl.id || index}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 bg-stone-50"
                    >
                      <input
                        type="text"
                        value={hl.icon}
                        onChange={(e) => handleUpdateHighlight(index, 'icon', e.target.value)}
                        className="w-12 text-center bg-white border p-2 rounded-lg text-sm font-bold shrink-0"
                        title="Emoji / Icon"
                      />
                      <input
                        type="text"
                        value={hl.title}
                        onChange={(e) => handleUpdateHighlight(index, 'title', e.target.value)}
                        className="flex-1 bg-white border p-2 rounded-lg text-xs font-semibold"
                        placeholder="Highlight title..."
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveHighlight(index)}
                        className="p-2 text-stone-400 hover:text-red-600 rounded-lg cursor-pointer"
                        title="Remove highlight"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. TRUST & GOOGLE REVIEWS SECTION */}
              <div className="space-y-4 pt-4 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#14291D] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                  <span>5. Camper Trust & Google Maps Link</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Trust Eyebrow / Title
                    </label>
                    <input
                      type="text"
                      value={config.trustTitle}
                      onChange={(e) => updateConfig({ trustTitle: e.target.value })}
                      placeholder="e.g. Trusted by Campers"
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Trust Description Note
                    </label>
                    <input
                      type="text"
                      value={config.trustDescription}
                      onChange={(e) => updateConfig({ trustDescription: e.target.value })}
                      placeholder="e.g. Rated and reviewed by our guests on Google"
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Google Maps URL (Opens on "View on Google Maps →" click)
                    </label>
                    <input
                      type="url"
                      value={config.googleMapsUrl}
                      onChange={(e) => updateConfig({ googleMapsUrl: e.target.value })}
                      placeholder="https://maps.google.com/..."
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* 6. CALL TO ACTION BLOCK */}
              <div className="space-y-4 pt-4 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#14291D] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                  <span>6. Bottom Call to Action</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      CTA Heading
                    </label>
                    <input
                      type="text"
                      value={config.ctaHeading}
                      onChange={(e) => updateConfig({ ctaHeading: e.target.value })}
                      placeholder="e.g. Ready for Your Pawna Escape?"
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      CTA Subtitle
                    </label>
                    <input
                      type="text"
                      value={config.ctaSubtitle}
                      onChange={(e) => updateConfig({ ctaSubtitle: e.target.value })}
                      placeholder="e.g. Come experience the lake, mountains..."
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      Explore Button Label
                    </label>
                    <input
                      type="text"
                      value={config.ctaExploreText}
                      onChange={(e) => updateConfig({ ctaExploreText: e.target.value })}
                      placeholder="e.g. EXPLORE OUR STAYS"
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase text-stone-700 block mb-1">
                      WhatsApp Button Label
                    </label>
                    <input
                      type="text"
                      value={config.ctaWhatsappText}
                      onChange={(e) => updateConfig({ ctaWhatsappText: e.target.value })}
                      placeholder="e.g. CHAT ON WHATSAPP"
                      className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="pt-6 border-t border-stone-200 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => handleSaveSettings()}
                  disabled={savingSettings}
                  className="px-8 py-4 rounded-2xl bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] font-extrabold text-xs uppercase tracking-wider shadow-xl flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4 text-[#C5A059]" />
                  <span>{savingSettings ? 'Saving All Settings...' : 'Save Brand Story Changes'}</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* TAB 6: BRAND & SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6 max-w-3xl">
            <h3 className="font-serif text-2xl font-bold text-[#14291D]">Global Brand & Contact Configuration</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Business Name</label>
                <input
                  type="text"
                  value={settingsForm.businessName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, businessName: e.target.value })}
                  className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Business Type</label>
                <select
                  value={settingsForm.businessType || 'Resort / Staycation'}
                  onChange={(e) => setSettingsForm({ ...settingsForm, businessType: e.target.value as any })}
                  className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                >
                  <option value="Camping">Camping</option>
                  <option value="Resort / Staycation">Resort / Staycation</option>
                  <option value="Glamping">Glamping</option>
                  <option value="Homestay">Homestay</option>
                  <option value="Cottages">Cottages</option>
                  <option value="Hotel">Hotel</option>
                  <option value="Villa">Villa</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Hero Heading Title</label>
              <input
                type="text"
                value={settingsForm.heroHeading || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroHeading: e.target.value })}
                className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                placeholder="e.g. Escape to Pawna Lake. Stay. Relax. Experience."
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Hero Subtitle</label>
              <textarea
                rows={2}
                value={settingsForm.heroSubheading || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroSubheading: e.target.value })}
                className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                placeholder="e.g. Premium lakeside camping and glamping experiences curated for the soul."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Primary Phone Number</label>
                <input
                  type="text"
                  value={settingsForm.phone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                  className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                  className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Reservation Email</label>
              <input
                type="email"
                value={settingsForm.email}
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-[#14291D] block mb-1">Full Location Address</label>
              <textarea
                rows={2}
                value={settingsForm.locationAddress}
                onChange={(e) => setSettingsForm({ ...settingsForm, locationAddress: e.target.value })}
                className="w-full bg-stone-50 border p-3 rounded-xl text-xs font-semibold"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="w-full py-4 rounded-2xl bg-[#14291D] hover:bg-[#1E3A2B] text-[#FAF8F5] font-extrabold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#C5A059]" />
              <span>{savingSettings ? 'Saving Settings...' : 'Save Site Settings'}</span>
            </button>
          </form>
        )}
      </div>

      {editingStay && (
        <AccommodationEditModal
          stay={editingStay}
          onClose={() => setEditingStay(null)}
          onSaveSuccess={() => {
            setEditingStay(null);
            onRefreshData();
          }}
        />
      )}

      {editingPackage && (
        <PackageEditModal
          pkg={editingPackage}
          onClose={() => setEditingPackage(null)}
          onSaveSuccess={() => {
            setEditingPackage(null);
            onRefreshData();
          }}
        />
      )}
    </div>
  );
}
