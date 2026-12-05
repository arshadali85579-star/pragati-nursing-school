import { PageHeader } from '../components/PageHeader';
import { NoticeBoardSection } from '../components/NoticeBoardSection';
import { usePageMeta } from '../utils/usePageMeta';

export function NoticesPage() {
  usePageMeta(
    'Notice Board — Latest News & Circulars',
    'Latest A.N.M. & G.N.M. admission updates, examination notifications, and nursing education circulars at Pragati Nursing School (Institute Code: 0733).'
  );

  return (
    <div>
      <PageHeader
        eyebrow="Live Notice Board · Code 0733"
        title="Latest News & Notices"
        description="Filter official institutional circulars and configured nursing education updates by A.N.M., G.N.M., Admissions, Examinations, or General notices."
        breadcrumbLabel="Notice Board"
      />

      <section className="py-14 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <NoticeBoardSection />
        </div>
      </section>
    </div>
  );
}
