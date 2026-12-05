import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Stethoscope } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useSiteData } from '../context/SiteDataContext';
import { usePageMeta } from '../utils/usePageMeta';

export function AboutPage() {
  usePageMeta(
    'About Us',
    'Learn about Pragati Nursing School (Institute Code: 0733) in Kranti Nagar, Patoda, Dist. Beed — our vision, mission, and commitment to A.N.M. and G.N.M. nursing education.'
  );
  const { content } = useSiteData();
  const { about, institution } = content;

  return (
    <div>
      <PageHeader
        eyebrow={`About Us · Institute Code ${institution.instituteCode}`}
        title="Pragati Nursing School"
        description="Preparing compassionate, disciplined, and clinically capable nursing professionals in Patoda, Dist. Beed, Maharashtra."
        breadcrumbLabel="About Us"
      />

      <section className="py-14 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#233E70]">
                Institutional Introduction
              </h2>
              <p className="text-slate-700 leading-relaxed text-base">{about.introduction}</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-bold text-[#233E70]">Nursing Education Focus</h3>
              <p className="text-slate-700 leading-relaxed">{about.educationFocus}</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-bold text-[#233E70]">Educational Philosophy</h3>
              <p className="text-slate-700 leading-relaxed">{about.philosophy}</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-bold text-[#233E70]">Commitment to Healthcare Learning</h3>
              <p className="text-slate-700 leading-relaxed">{about.commitment}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 text-xs text-slate-600">
              <strong className="text-[#233E70]">Editorial Transparency:</strong> Vision, mission, and institutional statements on this page are managed via the school&apos;s content system. Official affiliation certificates, council approvals, and historical milestones are published only upon direct verification from the institution.
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-2xl bg-[#F5F8FC] border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#233E70] text-white flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-[#233E70]">Vision</h3>
              <p className="text-slate-700 leading-relaxed text-sm sm:text-base">{about.vision}</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F5F8FC] border border-slate-200 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#F15A0A] text-white flex items-center justify-center">
                <Stethoscope className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-[#233E70]">Mission</h3>
              <p className="text-slate-700 leading-relaxed text-sm sm:text-base">{about.mission}</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#233E70] text-white space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F15A0A]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Confirmed Institutional Snapshot</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                  <span>Institute Code: {institution.instituteCode}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                  <span>A.N.M. (2 Years) · Eligibility: 12th Pass</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                  <span>G.N.M. (3 Years) · Eligibility: 12th Pass</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                  <span>Location: Kranti Nagar, Patoda, Dist. Beed</span>
                </li>
              </ul>
              <Link
                to="/admissions"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F15A0A] hover:bg-[#D94E06] text-white font-semibold text-sm transition-colors"
              >
                <span>Proceed to Admissions</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
