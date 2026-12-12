import { useState, useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { FAQItem, SiteSettings } from '../types';
import { SEOHead } from '../components/SEOHead';

interface FAQsPageProps {
  faqs: FAQItem[];
  siteSettings: SiteSettings;
  onNavigate?: (path: string) => void;
}

export function FAQsPage({ faqs, siteSettings }: FAQsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const cats = new Set<string>();
    faqs.forEach(f => cats.add(f.category));
    return ['All', ...Array.from(cats).sort()];
  }, [faqs]);

  const filteredFaqs = selectedCategory === 'All'
    ? faqs
    : faqs.filter((f) => f.category === selectedCategory);

  const bgColor = siteSettings.themeColors.background;
  const textColor = siteSettings.themeColors.text;
  const accentColor = siteSettings.themeColors.primary;
  const cardBg = siteSettings.themeColors.cardBg;
  const textMuted = siteSettings.themeColors.textMuted;
  const borderCol = siteSettings.themeColors.border;
  const radius = siteSettings.themeBorderRadius === 'none' ? '0' : siteSettings.themeBorderRadius === 'sm' ? '0.125rem' : siteSettings.themeBorderRadius === 'md' ? '0.375rem' : siteSettings.themeBorderRadius === 'lg' ? '0.5rem' : siteSettings.themeBorderRadius === 'xl' ? '0.75rem' : '1rem';

  return (
    <div style={{ backgroundColor: bgColor, minHeight: '100vh', paddingBottom: '6rem' }}>
      <SEOHead
        title={`Frequently Asked Questions | ${siteSettings.businessName}`}
        description={`Find answers to common questions about ${siteSettings.businessName}.`}
      />

      <div style={{ backgroundColor: cardBg, color: textColor, borderBottom: `1px solid ${borderCol}` }} className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <span style={{ color: accentColor }} className="text-xs font-bold uppercase tracking-widest block mb-2">
            Support & Information
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold">
            Frequently Asked Questions
          </h1>
          <p style={{ color: textMuted }} className="text-sm sm:text-base max-w-2xl mx-auto mt-3">
            Everything you need to know before you arrive.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                backgroundColor: selectedCategory === cat ? cardBg : bgColor,
                color: selectedCategory === cat ? textColor : textMuted,
                borderColor: selectedCategory === cat ? accentColor : borderCol,
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${selectedCategory === cat ? 'shadow-md' : 'hover:opacity-80'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => (
              <details key={faq.id} style={{ backgroundColor: cardBg, borderColor: borderCol, borderRadius: radius }} className="group p-5 sm:p-6 border shadow-sm">
                <summary style={{ color: textColor }} className="font-bold text-sm sm:text-base cursor-pointer flex items-center justify-between list-none">
                  <span>{faq.question}</span>
                  <ChevronRight style={{ color: accentColor }} className="w-5 h-5 group-open:rotate-90 transition-transform" />
                </summary>
                <p style={{ color: textMuted, borderTopColor: borderCol }} className="text-sm mt-3 leading-relaxed pt-3 border-t whitespace-pre-line">
                  {faq.answer}
                </p>
              </details>
            ))
          ) : (
            <div style={{ backgroundColor: cardBg, borderColor: borderCol, borderRadius: radius }} className="p-12 text-center border shadow-sm">
              <p style={{ color: textMuted }} className="text-sm">No FAQs found for this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
