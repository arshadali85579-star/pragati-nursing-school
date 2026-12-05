import { CheckCircle2, FileText } from 'lucide-react';
import { REQUIRED_ADMISSION_DOCUMENTS } from '../data/fallbackContent';

export function DocumentChecklist() {
  return (
    <div id="documents" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
      <div className="flex items-start gap-3 mb-5">
        <div className="p-2.5 rounded-xl bg-[#233E70]/10 text-[#233E70] shrink-0">
          <FileText className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F15A0A]">
            Admission Requirement
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-[#233E70]">
            Required Documents Checklist
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Applicants seeking admission to A.N.M. or G.N.M. should keep the following original documents and attested copies ready:
          </p>
        </div>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {REQUIRED_ADMISSION_DOCUMENTS.map((doc, index) => (
          <li
            key={doc}
            className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/80"
          >
            <CheckCircle2 className="w-4 h-4 text-[#F15A0A] shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#233E70]">
              <span className="text-xs font-mono text-slate-500 mr-1.5">
                {String(index + 1).padStart(2, '0')}.
              </span>
              {doc}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
