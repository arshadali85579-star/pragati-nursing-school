import { Info } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { GallerySection } from '../components/GallerySection';
import { usePageMeta } from '../utils/usePageMeta';

export function GalleryPage() {
  usePageMeta(
    'Gallery',
    'Nursing laboratory, classroom, and clinical training visuals for Pragati Nursing School (Institute Code: 0733), Patoda.'
  );

  return (
    <div>
      <PageHeader
        eyebrow="Visual Gallery · Code 0733"
        title="Campus & Training Gallery"
        description="Browse nursing laboratory, clinical training, and educational environment visuals. Click any image to open the full-screen lightbox."
        breadcrumbLabel="Gallery"
      />

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 text-xs sm:text-sm text-slate-700">
            <Info className="w-4 h-4 text-[#3159A5] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Illustrative nursing education visuals are shown below until actual campus, classroom, and student event photographs are supplied by Pragati Nursing School.
            </p>
          </div>

          <GallerySection />
        </div>
      </section>
    </div>
  );
}
