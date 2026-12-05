import { useSearchParams } from 'react-router-dom';
import { Clock, GraduationCap, MapPin, MessageCircle, Phone } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DocumentChecklist } from '../components/DocumentChecklist';
import { AdmissionForm } from '../components/AdmissionForm';
import { useSiteData } from '../context/SiteDataContext';
import { usePageMeta } from '../utils/usePageMeta';

export function AdmissionsPage() {
  usePageMeta(
    'Admissions — A.N.M. & G.N.M. Enquiry & Document Checklist',
    'Apply for A.N.M. (2 Years) and G.N.M. (3 Years) admission enquiry at Pragati Nursing School (Institute Code: 0733), Kranti Nagar, Patoda, Dist. Beed.'
  );

  const [searchParams] = useSearchParams();
  const initialCourse = searchParams.get('course')?.toUpperCase() === 'GNM' ? 'GNM' : 'ANM';
  const { content } = useSiteData();
  const { institution } = content;

  const whatsappUrl = `https://wa.me/91${institution.whatsappNumber}?text=${encodeURIComponent(
    `Hello Pragati Nursing School (Code: 0733), I would like to enquire about ${initialCourse} nursing admission.`
  )}`;

  return (
    <div>
      <PageHeader
        eyebrow={`Admissions · Institute Code: ${institution.instituteCode}`}
        title="A.N.M. & G.N.M. Admissions"
        description="Review course eligibility, prepare the 9 required documents, and submit your admission enquiry directly to our Kranti Nagar, Patoda admission office."
        breadcrumbLabel="Admissions"
      />

      <section className="py-12 bg-[#F5F8FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Course Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <span className="inline-block text-xs font-bold px-2.5 py-1 rounded bg-[#233E70] text-white">
                A.N.M. Admission
              </span>
              <h2 className="text-xl font-bold text-[#233E70]">
                Auxiliary Nurse Midwifery (A.N.M.)
              </h2>
              <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-700 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                  Duration: 2 Years
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-[#3159A5]" aria-hidden="true" />
                  Eligibility: 12th Pass
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <span className="inline-block text-xs font-bold px-2.5 py-1 rounded bg-[#F15A0A] text-white">
                G.N.M. Admission
              </span>
              <h2 className="text-xl font-bold text-[#233E70]">
                General Nursing &amp; Midwifery (G.N.M.)
              </h2>
              <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-700 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                  Duration: 3 Years
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-[#3159A5]" aria-hidden="true" />
                  Eligibility: 12th Pass
                </span>
              </div>
            </div>
          </div>

          <DocumentChecklist />
        </div>
      </section>

      <section id="enquiry-form" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <AdmissionForm defaultCourse={initialCourse} />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-[#233E70] text-white rounded-2xl p-6 sm:p-8 space-y-5">
              <h3 className="text-xl font-bold">Admission Office Contact</h3>
              <div className="flex items-start gap-2.5 text-sm text-slate-200">
                <MapPin className="w-4 h-4 text-[#F15A0A] shrink-0 mt-1" aria-hidden="true" />
                <span>{institution.address}</span>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Admission Helplines (Click to Call)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {institution.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:+91${phone}`}
                      className="flex items-center gap-2 p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                      <span>{phone}</span>
                    </a>
                  ))}
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1FB857] text-slate-950 font-bold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Message on WhatsApp</span>
              </a>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 leading-relaxed">
              <strong>Important Note:</strong> Exact admission cut-off dates, seat intake, and tuition fees are not displayed online without official circular confirmation. Please contact our admission office numbers above for current academic session details.
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
