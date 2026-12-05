import { useState } from 'react';
import { Download, FileText, Info } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DOWNLOAD_RESOURCES } from '../data/downloads';
import { usePageMeta } from '../utils/usePageMeta';

const FILTER_TABS = ['All', 'Admissions', 'ANM', 'GNM', 'Forms'] as const;

export function DownloadsPage() {
  usePageMeta(
    'Downloads — Prospectus, Templates & Admission Forms',
    'Download official admission document checklist, printable enquiry form, and A.N.M. / G.N.M. syllabus overview templates from Pragati Nursing School (Code: 0733).'
  );

  const [filter, setFilter] = useState<string>('All');
  const items =
    filter === 'All'
      ? DOWNLOAD_RESOURCES
      : DOWNLOAD_RESOURCES.filter((d) => d.category === filter);

  return (
    <div>
      <PageHeader
        eyebrow="Documents & Forms · Code 0733"
        title="Downloads Center"
        description="Access verified admission document checklists, printable enquiry forms, and structured A.N.M. & G.N.M. syllabus templates."
        breadcrumbLabel="Downloads"
      />

      <section className="py-14 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter downloads">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  aria-pressed={filter === tab}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors min-h-[40px] ${
                    filter === tab
                      ? 'bg-[#233E70] text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((doc) => (
              <article
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded bg-[#233E70]/10 text-[#233E70]">
                      <FileText className="w-3.5 h-3.5 text-[#F15A0A]" aria-hidden="true" />
                      {doc.fileType} · {doc.sizeLabel}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200">
                      {doc.verifiedNote}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#233E70]">{doc.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{doc.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-mono text-slate-500 truncate">{doc.filename}</span>
                  <a
                    href={doc.url}
                    download={doc.filename}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F15A0A] hover:bg-[#D94E06] text-white text-sm font-semibold transition-colors shrink-0"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-600">
            <Info className="w-4 h-4 text-[#3159A5] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              All files listed above are real downloadable PDF documents hosted in the portal. Official printed college prospectus booklets and council circulars can also be collected directly from the campus office at Kranti Nagar, Patoda.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
