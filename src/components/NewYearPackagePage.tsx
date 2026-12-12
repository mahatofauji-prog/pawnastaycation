import React, { useState } from 'react';
import { 
  Phone, Calendar, MapPin, Sparkles, Music, Flame, Utensils, 
  CheckCircle2, Camera, Star, ArrowLeft, ShieldAlert, Coffee, Wine, Cake 
} from 'lucide-react';
import { SiteSettings, StayPackage } from '../types';
import { SEOHead } from './SEOHead';

interface NewYearPackagePageProps {
  pkg: StayPackage;
  siteSettings: SiteSettings;
  onNavigate: (path: string) => void;
}

export function NewYearPackagePage({ pkg, siteSettings, onNavigate }: NewYearPackagePageProps) {
  const phoneNum = siteSettings.phone || '09322597694';
  const phoneClean = phoneNum.replace(/[^0-9+]/g, '');

  // Editable notice state for food menu
  const [menuNotice, setMenuNotice] = useState("Food menu is proposed and subject to final confirmation by the resort.");
  const [isEditingNotice, setIsEditingNotice] = useState(false);

  const stayOptions = [
    {
      id: 'ny-stay-1',
      name: 'Camping Tent',
      price: '₹1,999/- Per Person',
      image: '/glamping.webp',
      description: 'Cozy lakeside camping tent with mattress, pillows, blankets, warm lighting, and complete access to all New Year celebration events, DJ party, BBQ, and meals.',
    },
    {
      id: 'ny-stay-2',
      name: 'Triangle Tent',
      price: '₹2,999/- Per Person',
      image: '/bambu-triangle.webp',
      description: 'A-frame wooden triangle tent offering stunning lake views, cozy wooden interior, private ambiance, and full access to New Year party, BBQ, and celebrations.',
    },
    {
      id: 'ny-stay-3',
      name: 'Glass Cottage',
      price: '₹3,499/- Per Person',
      image: '/glass-cottage.webp',
      description: 'Premium glass cottage featuring glass facade, attached private washroom, hot water, luxury bedding, and exclusive front-row views of the lake and midnight fireworks.',
    },
  ];

  const highlights = [
    { icon: '⛺', title: 'Beautiful Lakeside Camping Experience', desc: 'Prime location right on Pawna Lake shore with panoramic water and mountain views.' },
    { icon: '🎧', title: 'Grand DJ Night', desc: 'Energetic sound system, live DJ spinning high-energy dance and party anthems.' },
    { icon: '🔥', title: 'Bonfire Under the Stars', desc: 'Warm open-air campfire sessions for cozy winter evening conversations.' },
    { icon: '🍢', title: 'BBQ Experience', desc: 'Live charcoal grill counter serving piping hot veg and non-veg starters.' },
    { icon: '🎆', title: 'Fireworks Celebration', desc: 'Spectacular midnight fireworks lighting up the Pawna Lake sky.' },
    { icon: '⏰', title: 'New Year Countdown', desc: 'Thrilling group countdown as the clock strikes midnight into 2027.' },
    { icon: '🎂', title: 'Special New Year Cake Cutting', desc: 'Celebrate the arrival of 2027 with a grand celebratory cake.' },
    { icon: '🍹', title: 'Welcome Drink', desc: 'Refreshing welcome beverages served upon arrival at the campsite.' },
    { icon: '🍲', title: 'Unlimited Food', desc: 'Extensive multi-course buffet dinner and breakfast.' },
    { icon: '🎯', title: 'Games & Fun Activities', desc: 'Engaging group activities, sports, and icebreaker games.' },
    { icon: '📸', title: 'Beautiful Lake View & Photography Spots', desc: 'Scenic golden hour and sunset photo backdrops.' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0F0E] text-[#F5F2ED] pb-28">
      <SEOHead
        title="New Year 2027 Celebration at Pawna Staycation | Grand Lakeside Party"
        description="Celebrate 31st December 2026 & welcome 2027 at Pawna Lake with camping, DJ night, fireworks, BBQ, and unlimited food. Enquire now via phone call."
      />

      {/* Top Breadcrumb Bar */}
      <div className="bg-[#14291D] border-b border-[#C5A059]/20 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs uppercase tracking-widest text-stone-400 font-medium">
            ✨ Exclusive New Year Event
          </span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden border-b border-[#C5A059]/30">
        <div className="absolute inset-0 z-0">
          <img
            src={pkg.coverImage || '/IMG-20261210-WA0000.jpg'}
            alt="New Year 2027 Celebration at Pawna Lake"
            className="w-full h-full object-cover brightness-[0.35]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F0E] via-[#0A0F0E]/60 to-transparent" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/60 text-[#C5A059] text-xs font-extrabold uppercase tracking-[0.25em] shadow-lg animate-pulse">
            <Sparkles className="w-4 h-4" />
            <span>New Year 2027 Special Event</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-tight">
            New Year 2027 Celebration
          </h1>

          <p className="text-lg sm:text-2xl text-[#C5A059] font-serif font-medium">
            Grand Lakeside Camping Party | Welcome 2027
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-stone-300 font-medium py-2">
            <span className="flex items-center gap-1.5 bg-[#14291D] px-3.5 py-2 rounded-xl border border-white/10">
              <Calendar className="w-4 h-4 text-[#C5A059]" />
              <span>31 December 2026 – 1 January 2027</span>
            </span>
            <span className="flex items-center gap-1.5 bg-[#14291D] px-3.5 py-2 rounded-xl border border-white/10">
              <MapPin className="w-4 h-4 text-[#C5A059]" />
              <span>Pawna Staycation – By Pawna Lake, Maval, Pune</span>
            </span>
          </div>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-300 font-light leading-relaxed">
            Ring in 2027 under a canopy of stars by the serene Pawna Lake. Experience live DJ beats, crackling bonfires, unlimited food, BBQ grills, and breathtaking midnight fireworks.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={`tel:${phoneClean}`}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#C5A059] hover:brightness-110 text-[#0A0F0E] font-black text-xs uppercase tracking-widest shadow-2xl flex items-center justify-center gap-2.5 transition-transform active:scale-95"
            >
              <Phone className="w-4 h-4 fill-current" />
              <span>CALL NOW FOR ENQUIRY ({phoneNum})</span>
            </a>
            <a
              href="#stay-packages"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl border border-white/20 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-widest shadow-lg transition-all"
            >
              View Stay Packages ↓
            </a>
          </div>
        </div>
      </section>

      {/* Celebration Highlights Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#C5A059]">
            MAGICAL EXPERIENCES
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-white">
            Celebration Highlights
          </h2>
          <p className="text-sm sm:text-base text-stone-400">
            Everything planned to make your transition into 2027 unforgettable.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#14291D] border border-[#C5A059]/20 hover:border-[#C5A059]/60 transition-all shadow-xl group flex flex-col justify-between"
            >
              <div>
                <span className="text-3xl mb-3 block group-hover:scale-110 transition-transform">{item.icon}</span>
                <h3 className="font-serif text-lg font-bold text-[#F5F2ED] mb-2">{item.title}</h3>
                <p className="text-xs text-stone-300 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Celebration Video Section */}
      <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#C5A059]">
            WATCH THE EXPERIENCE
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-light text-white">
            New Year Celebration Glimpse
          </h2>
          <p className="text-sm text-stone-400">
            Take a quick look at the lakeside atmosphere, music, and celebrations awaiting you at Pawna Lake.
          </p>
        </div>
        <div className="relative rounded-3xl overflow-hidden border-2 border-[#C5A059]/40 shadow-2xl bg-black aspect-[16/9]">
          <video
            src="/VID-20261209-WA0004.mp4"
            controls
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Stay Packages & Pricing Section */}
      <section id="stay-packages" className="py-20 bg-[#122019] border-y border-[#C5A059]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#C5A059]">
              ACCOMMODATION OPTIONS
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-light text-white">
              Stay Packages & Pricing
            </h2>
            <p className="text-sm sm:text-base text-stone-300">
              Select your preferred accommodation for New Year 2027. All options include entry to the grand party, DJ, BBQ, and meals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stayOptions.map((opt) => (
              <div
                key={opt.id}
                className="bg-[#1A2421] rounded-3xl overflow-hidden border border-[#C5A059]/30 shadow-2xl flex flex-col justify-between group hover:border-[#C5A059] transition-all"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-900">
                    <img
                      src={opt.image}
                      alt={opt.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A2421] via-transparent to-black/30" />
                    <div className="absolute top-3 left-3 bg-[#0A0F0E]/90 text-[#C5A059] text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border border-[#C5A059]/30">
                      New Year Special
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3 className="font-serif text-2xl font-bold text-white">{opt.name}</h3>
                    <div className="text-xl font-black text-[#C5A059]">
                      {opt.price}
                    </div>
                    <p className="text-xs text-stone-300 leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <a
                    href={`tel:${phoneClean}`}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#C5A059] hover:brightness-110 text-[#0A0F0E] font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
                  >
                    <Phone className="w-4 h-4 fill-current" />
                    <span>CALL NOW FOR ENQUIRY</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special New Year Food Menu Section */}
      <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#C5A059]">
            CULINARY DELIGHTS
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-light text-white">
            Special New Year Food Menu
          </h2>
          <p className="text-sm text-stone-400">
            Enjoy unlimited delicious dining crafted by expert local chefs for the grand night.
          </p>

          {/* Editable Notice */}
          <div className="mt-4 p-4 rounded-2xl bg-[#C5A059]/15 border border-[#C5A059]/40 text-xs text-[#EADBC8] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#C5A059] shrink-0" />
              {isEditingNotice ? (
                <input
                  type="text"
                  value={menuNotice}
                  onChange={(e) => setMenuNotice(e.target.value)}
                  className="bg-black/50 border border-[#C5A059] rounded px-2 py-1 text-xs text-white w-full sm:w-96 focus:outline-none"
                />
              ) : (
                <span className="italic">"{menuNotice}"</span>
              )}
            </div>
            <button
              onClick={() => setIsEditingNotice(!isEditingNotice)}
              className="px-3 py-1 bg-[#C5A059] text-black font-bold text-[10px] rounded uppercase tracking-wider shrink-0 hover:brightness-110"
            >
              {isEditingNotice ? 'Save Notice' : 'Edit Notice'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Welcome Drink & Snacks */}
          <div className="p-6 rounded-2xl bg-[#14291D] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Wine className="w-6 h-6 text-[#C5A059]" />
              <h3 className="font-serif text-xl font-bold text-white">Welcome Drink & Evening Snacks</h3>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-stone-300">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                <strong>Welcome Drink:</strong> Special Welcome Drink
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                <strong>Evening Snacks:</strong> Veg Snacks – Pav Bhaji
              </li>
            </ul>
          </div>

          {/* BBQ Counter */}
          <div className="p-6 rounded-2xl bg-[#14291D] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Flame className="w-6 h-6 text-[#C5A059]" />
              <h3 className="font-serif text-xl font-bold text-white">Live BBQ Counter</h3>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-stone-300">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                Paneer Chilli
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                Chicken Chilli
              </li>
            </ul>
          </div>

          {/* Unlimited Dinner */}
          <div className="p-6 rounded-2xl bg-[#14291D] border border-white/10 space-y-4 shadow-xl md:col-span-2">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Utensils className="w-6 h-6 text-[#C5A059]" />
              <h3 className="font-serif text-xl font-bold text-white">Unlimited Dinner Buffet</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#C5A059]">Veg Menu</h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-stone-300">
                  <li>• Paneer Masala</li>
                  <li>• Mix Veg</li>
                  <li>• Dal Tadka</li>
                  <li>• Jeera Rice</li>
                  <li>• Chapati</li>
                  <li>• Salad</li>
                  <li>• Papad</li>
                  <li>• Sweet Dish</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#C5A059]">Non-Veg Menu</h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-stone-300">
                  <li>• Chicken Curry</li>
                  <li>• Jeera Rice</li>
                  <li>• Chapati</li>
                  <li>• Salad</li>
                  <li>• Papad</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Midnight Celebration & Breakfast */}
          <div className="p-6 rounded-2xl bg-[#14291D] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Cake className="w-6 h-6 text-[#C5A059]" />
              <h3 className="font-serif text-xl font-bold text-white">Midnight Celebration</h3>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-stone-300">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                New Year Cake Cutting
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                Special Celebration
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-[#14291D] border border-white/10 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <Coffee className="w-6 h-6 text-[#C5A059]" />
              <h3 className="font-serif text-xl font-bold text-white">Next Day Breakfast</h3>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-stone-300">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                Misal Pav
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C5A059]" />
                Tea
              </li>
            </ul>
          </div>
        </div>

        {/* Call Now button after food menu */}
        <div className="mt-10 text-center">
          <a
            href={`tel:${phoneClean}`}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#C5A059] hover:brightness-110 text-[#0A0F0E] font-black text-xs uppercase tracking-widest shadow-2xl transition-transform active:scale-95"
          >
            <Phone className="w-4 h-4 fill-current" />
            <span>CALL NOW FOR ENQUIRY</span>
          </a>
        </div>
      </section>

      {/* Next Morning Experience Section */}
      <section className="py-20 bg-[#122019] border-y border-[#C5A059]/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#C5A059]">
              FIRST MORNING OF 2027
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-white">
              Next Morning Experience at Pawna Lake
            </h2>
            <p className="text-base text-stone-300 leading-relaxed italic">
              "Wake up to a beautiful Pawna Lake view, enjoy fresh morning air and start your New Year with a delicious breakfast."
            </p>
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A2421] border border-white/10 text-xs font-bold text-white">
                <span>🥣 Hot Misal Pav</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A2421] border border-white/10 text-xs font-bold text-white">
                <span>☕ Steaming Tea</span>
              </div>
            </div>
          </div>
          <div className="relative rounded-3xl overflow-hidden border border-[#C5A059]/30 shadow-2xl aspect-[16/10]">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
              alt="Pawna Lake Morning View"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-[#14291D] border border-[#C5A059]/30 shadow-2xl text-center space-y-6">
          <MapPin className="w-12 h-12 text-[#C5A059] mx-auto" />
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white">
            Pawna Staycation – By Pawna Lake
          </h2>
          <p className="text-stone-300 text-sm sm:text-base max-w-xl mx-auto">
            {siteSettings.locationAddress || 'Near Pawna Lake, Maval, Pune, Maharashtra.'}
          </p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteSettings.locationAddress || 'Pawna Lake Maharashtra')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white font-bold text-xs uppercase tracking-wider border border-white/20 hover:bg-black transition-all"
          >
            <span>Get Directions on Google Maps</span>
          </a>
        </div>
      </section>

      {/* Final Call To Action Section */}
      <section className="py-24 bg-gradient-to-b from-[#0A0F0E] to-[#122019] border-t border-[#C5A059]/30 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
          <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#C5A059]">
            LIMITED STAY OPTIONS AVAILABLE
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
            Celebrate the Arrival of 2027 with an Unforgettable Lakeside Experience!
          </h2>
          <p className="text-base sm:text-lg text-stone-300 max-w-2xl mx-auto leading-relaxed">
            Contact Pawna Staycation today and enquire about your preferred stay package.
          </p>
          <div className="pt-4">
            <a
              href={`tel:${phoneClean}`}
              className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-[#C5A059] hover:brightness-110 text-[#0A0F0E] font-black text-sm uppercase tracking-widest shadow-2xl transition-transform hover:scale-105 active:scale-95"
            >
              <Phone className="w-5 h-5 fill-current" />
              <span>CALL NOW FOR ENQUIRY ({phoneNum})</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
