import { useEffect, useId, useRef, useState } from 'react';
import { BookOpen, ChevronDown, Info, Layers, Stethoscope } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import type { SyllabusYear } from '../types/site';

interface SyllabusAccordionProps {
  initialCourse?: 'ANM' | 'GNM';
  lockCourse?: boolean;
}

export function SyllabusAccordion({ initialCourse = 'ANM', lockCourse = false }: SyllabusAccordionProps) {
  const { content } = useSiteData();
  const [selectedCourse, setSelectedCourse] = useState<'ANM' | 'GNM'>(initialCourse);
  const [selectedYearIdx, setSelectedYearIdx] = useState(0);
  const [allExpanded, setAllExpanded] = useState(false);

  const headingId = useId();
  const accordionContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedCourse(initialCourse);
    setSelectedYearIdx(0);
    setAllExpanded(false);
  }, [initialCourse]);

  const years: SyllabusYear[] =
    selectedCourse === 'ANM' ? content.anmSyllabus : content.gnmSyllabus;

  const activeYear = years[selectedYearIdx] || years[0];

  const handleCourseChange = (course: 'ANM' | 'GNM') => {
    setSelectedCourse(course);
    setSelectedYearIdx(0);
    setAllExpanded(false);
  };

  const handleYearChange = (idx: number) => {
    setSelectedYearIdx(idx);
    setAllExpanded(false);
  };

  const handleToggleAll = () => {
    const container = accordionContainerRef.current;
    if (!container) return;
    const nextState = !allExpanded;
    container.querySelectorAll<HTMLDetailsElement>('details.syllabus-details').forEach((el) => {
      el.open = nextState;
    });
    setAllExpanded(nextState);
  };

  const handleDetailsToggle = () => {
    const container = accordionContainerRef.current;
    if (!container) return;
    const items = Array.from(container.querySelectorAll<HTMLDetailsElement>('details.syllabus-details'));
    setAllExpanded(items.length > 0 && items.every((el) => el.open));
  };

  const handleCourseTabKeyDown = (e: React.KeyboardEvent, current: 'ANM' | 'GNM') => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      handleCourseChange(current === 'ANM' ? 'GNM' : 'ANM');
    }
  };

  return (
    <section
      id="syllabus"
      aria-labelledby={headingId}
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
    >
      {/* Top Header & Disclaimer */}
      <div className="p-6 sm:p-8 border-b border-slate-200 bg-[#F5F8FC]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F15A0A] mb-1.5">
              <Layers className="w-4 h-4" aria-hidden="true" />
              Interactive Curriculum Explorer
            </span>
            <h2 id={headingId} className="text-2xl sm:text-3xl font-bold text-[#233E70]">
              {lockCourse
                ? `${selectedCourse === 'ANM' ? 'A.N.M.' : 'G.N.M.'} Interactive Syllabus`
                : 'A.N.M. & G.N.M. Interactive Syllabus'}
            </h2>
          </div>

          {!lockCourse && (
            <div
              role="tablist"
              aria-label="Select nursing course syllabus"
              className="inline-flex border-b border-slate-200 bg-white rounded-lg p-1 shadow-xs self-start"
            >
              <button
                type="button"
                role="tab"
                id="tab-anm"
                aria-selected={selectedCourse === 'ANM'}
                onClick={() => handleCourseChange('ANM')}
                onKeyDown={(e) => handleCourseTabKeyDown(e, 'ANM')}
                className={`px-4 py-2.5 text-sm font-semibold rounded-md transition-colors min-h-[44px] ${
                  selectedCourse === 'ANM'
                    ? 'text-[#233E70] bg-[#F5F8FC]'
                    : 'text-slate-600 hover:text-[#233E70]'
                }`}
              >
                A.N.M. (2 Years)
              </button>
              <button
                type="button"
                role="tab"
                id="tab-gnm"
                aria-selected={selectedCourse === 'GNM'}
                onClick={() => handleCourseChange('GNM')}
                onKeyDown={(e) => handleCourseTabKeyDown(e, 'GNM')}
                className={`px-4 py-2.5 text-sm font-semibold rounded-md transition-colors min-h-[44px] ${
                  selectedCourse === 'GNM'
                    ? 'text-[#233E70] bg-[#F5F8FC]'
                    : 'text-slate-600 hover:text-[#233E70]'
                }`}
              >
                G.N.M. (3 Years)
              </button>
            </div>
          )}
        </div>

        {/* Editable Syllabus Transparency Banner */}
        <div className="mt-5 flex items-start gap-3 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 text-xs sm:text-sm">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{content.syllabusNotice}</p>
        </div>
      </div>

      {/* Year Selection Row + Expand/Collapse Control */}
      <div className="px-6 sm:px-8 py-4 border-b border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Course Year Selection" className="flex flex-wrap items-center gap-2">
          {years.map((yearItem, idx) => (
            <button
              key={`${selectedCourse}-${yearItem.year}`}
              type="button"
              role="tab"
              aria-selected={selectedYearIdx === idx}
              onClick={() => handleYearChange(idx)}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors min-h-[44px] ${
                selectedYearIdx === idx
                  ? 'bg-[#233E70] text-white'
                  : 'bg-[#F5F8FC] text-[#233E70] hover:bg-slate-200/70'
              }`}
            >
              {yearItem.year}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-expanded={allExpanded}
          onClick={handleToggleAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#3159A5] hover:text-[#233E70] hover:bg-[#F5F8FC] rounded-lg border border-slate-200 transition-colors min-h-[40px]"
        >
          <span>{allExpanded ? 'Collapse all subjects' : 'Expand all subjects'}</span>
        </button>
      </div>

      {/* Accordion Subjects List */}
      {activeYear && (
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <p className="text-sm font-bold text-[#233E70]">
              {selectedCourse === 'ANM' ? 'A.N.M.' : 'G.N.M.'} — {activeYear.year} ({activeYear.subjects.length} Subject Modules)
            </p>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
              {activeYear.status}
            </span>
          </div>

          <div ref={accordionContainerRef} className="space-y-3">
            {activeYear.subjects.map((subject, idx) => (
              <details
                key={`${selectedCourse}-${activeYear.year}-${subject.code}`}
                open={idx === 0}
                onToggle={handleDetailsToggle}
                className="syllabus-details group rounded-xl border border-slate-200 bg-white hover:border-[#3159A5]/50 transition-colors"
              >
                {/* Keep marker directly next to label, and NO heading elements inside summary per accessibility guidance */}
                <summary className="flex items-start sm:items-center gap-3 px-4 sm:px-5 py-4 text-left select-none rounded-xl">
                  <ChevronDown
                    className="syllabus-chevron w-5 h-5 text-[#F15A0A] shrink-0 mt-0.5 sm:mt-0"
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#233E70]/10 text-[#233E70] font-mono">
                        {subject.code}
                      </span>
                      <span className="font-bold text-[#233E70] text-base">
                        {subject.title}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">{subject.summary}</p>
                  </div>
                  <span className="hidden md:inline-block shrink-0 text-xs font-medium text-[#3159A5] bg-[#F5F8FC] px-2.5 py-1 rounded-md">
                    {subject.category}
                  </span>
                </summary>

                <div className="px-5 sm:px-12 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5 bg-[#F5F8FC]/50">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#233E70] mb-2.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#3159A5]" aria-hidden="true" />
                      Theory Outline
                    </p>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {subject.theoryTopics.map((topic, tIdx) => (
                        <li key={tIdx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#3159A5] shrink-0 mt-2" aria-hidden="true" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#233E70] mb-2.5">
                      <Stethoscope className="w-3.5 h-3.5 text-[#F15A0A]" aria-hidden="true" />
                      Practical &amp; Clinical Focus
                    </p>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {subject.practicalTopics.map((topic, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F15A0A] shrink-0 mt-2" aria-hidden="true" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
