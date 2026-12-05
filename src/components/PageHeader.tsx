import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbLabel: string;
}

export function PageHeader({ eyebrow, title, description, breadcrumbLabel }: PageHeaderProps) {
  return (
    <section className="bg-[#233E70] text-white border-b-4 border-[#F15A0A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-300 mb-4">
          <Link to="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span aria-current="page" className="text-white font-semibold">
            {breadcrumbLabel}
          </span>
        </nav>

        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F15A0A] mb-2">
          {eyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white max-w-3xl leading-tight">
          {title}
        </h1>
        <p className="text-base sm:text-lg text-slate-200 mt-3 max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}
