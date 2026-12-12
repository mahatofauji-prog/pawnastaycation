import { useState, useEffect } from 'react';
import { X, Phone, MessageCircle, Sparkles, ArrowRight } from 'lucide-react';
import { SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../lib/whatsapp';

interface NewYearPopupModalProps {
  siteSettings: SiteSettings;
  onNavigate: (path: string) => void;
}

export function NewYearPopupModal({ siteSettings, onNavigate }: NewYearPopupModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Show popup after a short delay on initial site load
    const timer = setTimeout(() => {
      const hasShown = sessionStorage.getItem('ny_popup_shown');
      if (!hasShown) {
        setIsOpen(true);
        sessionStorage.setItem('ny_popup_shown', 'true');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  if (!isOpen) return null;

  const phoneNum = siteSettings.phone || '09322597694';
  const phoneClean = phoneNum.replace(/[^0-9+]/g, '');
  const whatsappUrl = buildWhatsAppUrl(
    siteSettings.whatsappNumber,
    "Hello Pawna Staycation! I am interested in the New Year 2027 Celebration package. Please share availability and details."
  );

  const handleViewDetails = () => {
    setIsOpen(false);
    onNavigate('/packages/new-year-2027');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg bg-[#14291D] rounded-3xl overflow-hidden border-2 border-[#C5A059] shadow-2xl flex flex-col text-white">
        
        {/* Top Right Cross Button */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-3 right-3 z-30 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center border border-[#C5A059]/60 shadow-xl transition-all cursor-pointer"
          aria-label="Close modal"
          id="ny-popup-close-btn"
        >
          <X className="w-5 h-5 text-[#C5A059]" />
        </button>

        {/* Poster Image Container */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-black overflow-hidden">
          <img
            src="/IMG-20261210-WA0000.jpg"
            alt="New Year 2027 Celebration at Pawna Staycation"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14291D] via-transparent to-black/40" />

          {/* Floating Badge */}
          <div className="absolute top-3 left-3 px-3 py-1 bg-[#14291D]/90 backdrop-blur-md rounded-full border border-[#C5A059] text-[#C5A059] text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1 shadow-lg">
            <Sparkles className="w-3 h-3" />
            <span>New Year 2027 Special</span>
          </div>
        </div>

        {/* Content & Action Buttons */}
        <div className="p-6 space-y-4 text-center bg-gradient-to-b from-[#14291D] to-[#0A0F0E]">
          <div>
            <h3 className="font-serif text-2xl font-bold text-white">
              New Year 2027 Celebration
            </h3>
            <p className="text-xs text-[#C5A059] font-medium mt-1">
              Grand Lakeside Camping Party | Welcome 2027 at Pawna Lake
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <a
              href={`tel:${phoneClean}`}
              className="py-3 px-3 rounded-xl bg-[#C5A059] hover:brightness-110 text-[#0A0F0E] font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 transition-transform active:scale-95"
              id="ny-popup-call-btn"
            >
              <Phone className="w-4 h-4 fill-current" />
              <span>Call Now</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 transition-transform active:scale-95"
              id="ny-popup-whatsapp-btn"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>WhatsApp Now</span>
            </a>
          </div>

          <button
            onClick={handleViewDetails}
            className="w-full py-3.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-[#FAF8F5] border border-white/20 font-bold text-xs uppercase tracking-widest shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            id="ny-popup-view-details-btn"
          >
            <span>View Package Details</span>
            <ArrowRight className="w-4 h-4 text-[#C5A059]" />
          </button>
        </div>

      </div>
    </div>
  );
}
