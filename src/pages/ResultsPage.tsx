import { Link } from 'react-router-dom';
import { Award, ExternalLink, FileSpreadsheet, Info, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useSiteData } from '../context/SiteDataContext';
import { usePageMeta } from '../utils/usePageMeta';

export function ResultsPage() {
  usePageMeta(
    'Results & Examination Information',
    'Examination notifications, result verification desk, and official portal links for A.N.M. & G.N.M. students at Pragati Nursing School (Code: 0733).'
  );

  const { content } = useSiteData();
  const { results, institution } = content;

  return (
    <div>
      <PageHeader
        eyebrow="Examinations & Results · Code 0733"
        title="Student Results & Examination Desk"
        description="Official examination notices, internal assessment guidance, and verified result portal links."
        breadcrumbLabel="Results"
      />

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{results.statusNote}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl font-bold text-[#233E70]">Official Result Sources</h2>
              <div className="space-y-4">
                {results.officialLinks.map((item) => (
                  <div
                    key={item.id}
                    className="p-6 rounded-2xl border border-slate-200 bg-[#F5F8FC] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#233E70] text-white">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#233E70]">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F15A0A] hover:underline pt-1"
                      >
                        <span>Open Official Result Portal</span>
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="text-xs font-semibold text-slate-500 pt-1">
                        URL can be configured by institute staff in the{' '}
                        <Link to="/admin" className="text-[#3159A5] underline">
                          Content Portal
                        </Link>
                        .
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <h2 className="text-2xl font-bold text-[#233E70]">Examination Announcements</h2>
              <div className="space-y-4">
                {results.announcements.map((ann) => (
                  <div key={ann.id} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#F15A0A]">
                      <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                      <span>{ann.dateLabel}</span>
                    </div>
                    <h3 className="font-bold text-[#233E70]">{ann.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{ann.detail}</p>
                  </div>
                ))}

                <div className="p-6 rounded-2xl bg-[#233E70] text-white space-y-3">
                  <div className="flex items-center gap-2 font-bold">
                    <Award className="w-5 h-5 text-[#F15A0A]" aria-hidden="true" />
                    <span>Verify Marksheets at Campus Office</span>
                  </div>
                  <p className="text-sm text-slate-200">
                    Students requiring seat number assistance or examination form updates may call:
                  </p>
                  <div className="flex flex-wrap gap-3 text-sm font-bold">
                    {institution.phones.slice(0, 2).map((p) => (
                      <a key={p} href={`tel:+91${p}`} className="inline-flex items-center gap-1.5 hover:text-[#F15A0A]">
                        <Phone className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                        <span>{p}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
