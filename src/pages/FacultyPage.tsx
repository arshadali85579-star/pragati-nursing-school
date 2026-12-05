import { Link } from 'react-router-dom';
import { Award, BookOpen, Info, UserCheck, Users } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useSiteData } from '../context/SiteDataContext';
import { usePageMeta } from '../utils/usePageMeta';

export function FacultyPage() {
  usePageMeta(
    'Faculty & Staff',
    'Academic leadership and nursing teaching staff directory for Pragati Nursing School (Institute Code: 0733), Patoda.'
  );

  const { content } = useSiteData();
  const { faculty, facultyNotice } = content;

  return (
    <div>
      <PageHeader
        eyebrow="Academic Team · Code 0733"
        title="Faculty & Teaching Staff"
        description="Meet the educators and clinical instructors guiding A.N.M. and G.N.M. students at Pragati Nursing School."
        breadcrumbLabel="Faculty"
      />

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 text-sm text-slate-700">
            <Info className="w-5 h-5 text-[#3159A5] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p>{facultyNotice}</p>
              <p className="text-xs text-slate-500">
                School administrators can publish verified faculty profiles via the{' '}
                <Link to="/admin" className="text-[#3159A5] font-semibold underline">
                  Staff Content Portal
                </Link>
                .
              </p>
            </div>
          </div>

          {faculty && faculty.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {faculty.map((member) => (
                <article
                  key={member.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#F5F8FC] flex items-center justify-center overflow-hidden">
                    {member.photoUrl ? (
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users className="w-16 h-16 text-slate-300" aria-hidden="true" />
                    )}
                  </div>
                  <div className="p-6 space-y-2 flex-1">
                    <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#F15A0A]">
                      {member.designation}
                    </span>
                    <h2 className="text-xl font-bold text-[#233E70]">{member.name}</h2>
                    <p className="text-xs font-semibold text-[#3159A5]">{member.qualification}</p>
                    <p className="text-xs text-slate-500">
                      Specialization: {member.specialization}
                    </p>
                    <p className="text-sm text-slate-600 pt-1 leading-relaxed">{member.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  role: 'Principal / Academic Head',
                  area: 'Nursing Education Leadership & Administration',
                  icon: Award,
                  note: 'Verified name, qualification, and portrait awaiting institutional confirmation.',
                },
                {
                  role: 'A.N.M. Nursing Tutors',
                  area: 'Maternal Care, Midwifery & Community Health',
                  icon: BookOpen,
                  note: 'Verified tutor roster awaiting institutional confirmation.',
                },
                {
                  role: 'G.N.M. Clinical Instructors',
                  area: 'Medical-Surgical, Pediatric & Ward Practice',
                  icon: UserCheck,
                  note: 'Verified clinical instructor profiles awaiting institutional confirmation.',
                },
              ].map((slot) => (
                <div
                  key={slot.role}
                  className="rounded-2xl border border-dashed border-slate-300 bg-[#F5F8FC] p-6 space-y-3"
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#233E70]">
                    <slot.icon className="w-5 h-5 text-[#F15A0A]" aria-hidden="true" />
                  </div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-amber-100 text-amber-900">
                    Profile Slot — Pending Confirmation
                  </span>
                  <h2 className="text-lg font-bold text-[#233E70]">{slot.role}</h2>
                  <p className="text-sm font-medium text-[#3159A5]">{slot.area}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{slot.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
