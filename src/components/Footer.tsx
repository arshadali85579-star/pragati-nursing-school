import { Link } from 'react-router-dom';
import { MapPin, Phone, MessageCircle, ArrowUpRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export function Footer() {
  const { content } = useSiteData();
  const { institution } = content;

  const whatsappUrl = `https://wa.me/91${institution.whatsappNumber}?text=${encodeURIComponent(
    'Hello Pragati Nursing School (Institute Code: 0733), I would like information regarding A.N.M. / G.N.M. nursing admission.'
  )}`;

  return (
    <footer className="bg-[#172A4E] text-slate-200 border-t-4 border-[#F15A0A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Institution Identity */}
          <div className="space-y-4">
            <div>
              <span className="inline-block px-2.5 py-1 rounded bg-[#F15A0A] text-white text-xs font-bold tracking-wider uppercase mb-3">
                Institute Code: {institution.instituteCode}
              </span>
              <h2 className="text-xl font-bold text-white">{institution.name}</h2>
              <p className="text-sm text-slate-300 mt-1">{institution.shortTagline}</p>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Dedicated to preparing competent, compassionate, and responsible nursing professionals through A.N.M. and G.N.M. nursing education.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1FB857] text-slate-950 font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Admission Desk</span>
            </a>
          </div>

          {/* Column 2: Quick Navigation */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Faculty & Staff', to: '/faculty' },
                { label: 'Campus Facilities', to: '/facilities' },
                { label: 'Photo Gallery', to: '/gallery' },
                { label: 'Notice Board', to: '/notices' },
                { label: 'Results & Exams', to: '/results' },
                { label: 'Downloads', to: '/downloads' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-300 hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Nursing Programs & Admissions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Courses &amp; Admissions
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/courses/anm" className="group block">
                  <span className="font-semibold text-white group-hover:text-[#F15A0A] transition-colors inline-flex items-center gap-1">
                    A.N.M. Course (2 Years)
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="block text-xs text-slate-400">Eligibility: 12th Pass</span>
                </Link>
              </li>
              <li>
                <Link to="/courses/gnm" className="group block">
                  <span className="font-semibold text-white group-hover:text-[#F15A0A] transition-colors inline-flex items-center gap-1">
                    G.N.M. Course (3 Years)
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="block text-xs text-slate-400">Eligibility: 12th Pass</span>
                </Link>
              </li>
              <li>
                <Link to="/admissions" className="text-slate-300 hover:text-white hover:underline underline-offset-4">
                  Required Documents Checklist
                </Link>
              </li>
              <li>
                <Link
                  to="/admissions#enquiry-form"
                  className="inline-block mt-1 text-[#F15A0A] font-semibold hover:underline underline-offset-4"
                >
                  Submit Admission Enquiry →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Campus Address & Phones */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Contact Details
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F15A0A] shrink-0 mt-1" aria-hidden="true" />
                <p className="text-slate-300 leading-relaxed">{institution.address}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#F15A0A] shrink-0 mt-1" aria-hidden="true" />
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {institution.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:+91${phone}`}
                      className="text-slate-200 hover:text-white font-medium hover:underline"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </div>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white underline underline-offset-4"
                >
                  View Campus Map &amp; Contact Form
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-slate-700/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <div className="flex flex-wrap items-center gap-3 text-center sm:text-left">
            <span>© {new Date().getFullYear()} {institution.name} (Institute Code: {institution.instituteCode}). All rights reserved.</span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-600">|</span>
            <Link to="/admin" className="text-slate-400 hover:text-white transition-colors">
              Staff Content Portal
            </Link>
          </div>
          <p className="font-medium text-slate-200">
            Designed &amp; Developed by <span className="text-white font-semibold">Sayyad Arshad</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
