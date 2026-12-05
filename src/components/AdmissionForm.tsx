import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { attachAccessibleValidation } from '../utils/formValidation';

interface AdmissionFormProps {
  defaultCourse?: 'ANM' | 'GNM';
}

export function AdmissionForm({ defaultCourse = 'ANM' }: AdmissionFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const headingId = useId();
  const [course, setCourse] = useState<'ANM' | 'GNM'>(defaultCourse);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    referenceCode: string;
    message: string;
    deliveryMode: string;
  } | null>(null);

  useEffect(() => {
    setCourse(defaultCourse);
  }, [defaultCourse]);

  useEffect(() => {
    return attachAccessibleValidation(formRef.current);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      // Trigger invalid state on all failing controls without spawning native overlapping tooltips
      form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        'input, select, textarea'
      ).forEach((el) => {
        if (!el.validity.valid) {
          el.classList.add('user-invalid-fallback');
          el.dispatchEvent(new Event('invalid', { bubbles: false }));
        }
      });
      const firstInvalid = form.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      return;
    }

    const formData = new FormData(form);
    const payload = {
      studentName: String(formData.get('studentName') || '').trim(),
      mobile: String(formData.get('mobile') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      course: String(formData.get('course') || course),
      qualification: String(formData.get('qualification') || '').trim(),
      cityVillage: String(formData.get('cityVillage') || '').trim(),
      message: String(formData.get('message') || '').trim(),
      website: String(formData.get('website') || '').trim(),
    };

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Could not submit enquiry. Please verify your details.');
        return;
      }
      setSuccessInfo({
        referenceCode: data.referenceCode,
        message: data.message,
        deliveryMode: data.deliveryMode,
      });
      form.reset();
    } catch {
      setSubmitError(
        'Unable to reach the admission server right now. Please call 9422536864 or 9673323264 directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (successInfo) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-xl font-bold text-emerald-950">Admission Enquiry Submitted</h3>
            <p className="text-sm text-emerald-800 mt-1">{successInfo.message}</p>
          </div>
        </div>

        <div className="bg-white border border-emerald-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Enquiry Reference Code
            </p>
            <p className="text-lg font-extrabold font-mono text-[#233E70]">
              {successInfo.referenceCode}
            </p>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded bg-emerald-100 text-emerald-900">
            {successInfo.deliveryMode === 'smtp_and_database'
              ? 'Saved & Email Dispatched'
              : 'Saved to Institute Database'}
          </span>
        </div>

        <p className="text-xs text-emerald-900">
          For urgent admission guidance, call Pragati Nursing School at{' '}
          <a href="tel:+919422536864" className="font-bold underline">
            9422536864
          </a>{' '}
          or{' '}
          <a href="tel:+919673323264" className="font-bold underline">
            9673323264
          </a>
          .
        </p>

        <button
          type="button"
          onClick={() => setSuccessInfo(null)}
          className="px-4 py-2.5 rounded-lg bg-[#233E70] text-white text-sm font-semibold hover:bg-[#172A4E] transition-colors"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      method="POST"
      action="/api/enquiries"
      aria-labelledby={headingId}
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5"
      noValidate
    >
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#F15A0A]">
          Online Admission Desk · Code 0733
        </span>
        <h3 id={headingId} className="text-2xl font-bold text-[#233E70] mt-1">
          Admission Enquiry Form
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Submit your details for A.N.M. or G.N.M. admission counseling. Fields marked{' '}
          <span className="text-red-600 font-semibold">*</span> are required.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Honeypot spam protection */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          type="text"
          id="enquiry-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Course Radio Group (2 exclusive options -> visible radio buttons per Forms guidance) */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-[#233E70]">
          Select Course <span className="text-red-600" aria-hidden="true">*</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label
            htmlFor="course-anm"
            className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors min-h-[48px] ${
              course === 'ANM'
                ? 'border-[#F15A0A] bg-[#F15A0A]/5'
                : 'border-slate-300 hover:bg-slate-50'
            }`}
          >
            <input
              type="radio"
              id="course-anm"
              name="course"
              value="ANM"
              checked={course === 'ANM'}
              onChange={() => setCourse('ANM')}
              className="w-4 h-4 accent-[#F15A0A]"
              required
            />
            <div>
              <span className="block font-bold text-sm text-[#233E70]">A.N.M. (2 Years)</span>
              <span className="block text-xs text-slate-600">Auxiliary Nurse Midwifery · 12th Pass</span>
            </div>
          </label>

          <label
            htmlFor="course-gnm"
            className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors min-h-[48px] ${
              course === 'GNM'
                ? 'border-[#F15A0A] bg-[#F15A0A]/5'
                : 'border-slate-300 hover:bg-slate-50'
            }`}
          >
            <input
              type="radio"
              id="course-gnm"
              name="course"
              value="GNM"
              checked={course === 'GNM'}
              onChange={() => setCourse('GNM')}
              className="w-4 h-4 accent-[#F15A0A]"
              required
            />
            <div>
              <span className="block font-bold text-sm text-[#233E70]">G.N.M. (3 Years)</span>
              <span className="block text-xs text-slate-600">General Nursing &amp; Midwifery · 12th Pass</span>
            </div>
          </label>
        </div>
      </fieldset>

      {/* Single-column clean scanning layout on mobile, 2-col on tablet+ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="studentName" className="block text-sm font-semibold text-[#233E70]">
            Student Full Name <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            type="text"
            id="studentName"
            name="studentName"
            required
            minLength={2}
            autoComplete="name"
            enterKeyHint="next"
            data-error="studentName-error"
            placeholder="e.g., Priya Deshmukh"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-base text-slate-900 bg-white min-h-[48px]"
          />
          <p id="studentName-error" className="field-error-msg items-center gap-1.5 text-xs text-red-700 mt-1">
            <span role="img" aria-label="Error">⚠️</span> Please enter the student&apos;s full name.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="mobile" className="block text-sm font-semibold text-[#233E70]">
            Mobile Number <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <span id="mobile-hint" className="block text-xs text-slate-500">
            10-digit Indian mobile number (e.g., 9422536864)
          </span>
          <input
            type="tel"
            id="mobile"
            name="mobile"
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            autoComplete="tel-national"
            enterKeyHint="next"
            aria-describedby="mobile-hint"
            data-error="mobile-error"
            placeholder="10-digit mobile number"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-base text-slate-900 bg-white min-h-[48px]"
          />
          <p id="mobile-error" className="field-error-msg items-center gap-1.5 text-xs text-red-700 mt-1">
            <span role="img" aria-label="Error">⚠️</span> Enter a valid 10-digit mobile number starting with 6–9.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-semibold text-[#233E70]">
            Email Address <span className="text-xs font-normal text-slate-500">(Optional)</span>
          </label>
          <span id="email-hint" className="block text-xs text-slate-500">
            Format: name@example.com
          </span>
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            aria-describedby="email-hint"
            data-error="email-error"
            placeholder="student@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-base text-slate-900 bg-white min-h-[48px]"
          />
          <p id="email-error" className="field-error-msg items-center gap-1.5 text-xs text-red-700 mt-1">
            <span role="img" aria-label="Error">⚠️</span> Enter a valid email address in the format name@example.com.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="qualification" className="block text-sm font-semibold text-[#233E70]">
            Qualification <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <span id="qual-hint" className="block text-xs text-slate-500">
            e.g., 12th Pass (Science / Arts / Commerce)
          </span>
          <input
            type="text"
            id="qualification"
            name="qualification"
            required
            minLength={2}
            enterKeyHint="next"
            aria-describedby="qual-hint"
            data-error="qualification-error"
            placeholder="e.g., 12th Pass"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-base text-slate-900 bg-white min-h-[48px]"
          />
          <p id="qualification-error" className="field-error-msg items-center gap-1.5 text-xs text-red-700 mt-1">
            <span role="img" aria-label="Error">⚠️</span> Please enter your qualification.
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="cityVillage" className="block text-sm font-semibold text-[#233E70]">
          City or Village <span className="text-red-600" aria-hidden="true">*</span>
        </label>
        <input
          type="text"
          id="cityVillage"
          name="cityVillage"
          required
          minLength={2}
          autoComplete="address-level2"
          enterKeyHint="next"
          data-error="city-error"
          placeholder="e.g., Patoda, Dist. Beed"
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-base text-slate-900 bg-white min-h-[48px]"
        />
        <p id="city-error" className="field-error-msg items-center gap-1.5 text-xs text-red-700 mt-1">
          <span role="img" aria-label="Error">⚠️</span> Please enter your city or village name.
        </p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="enquiry-message" className="block text-sm font-semibold text-[#233E70]">
          Message / Questions <span className="text-xs font-normal text-slate-500">(Optional)</span>
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          rows={3}
          maxLength={1000}
          placeholder="Ask about document verification, hostel guidance, or admission counseling..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-base text-slate-900 bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F15A0A] hover:bg-[#D94E06] disabled:opacity-60 text-white font-bold text-base shadow-sm transition-colors min-h-[52px]"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>Submitting Enquiry...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Submit Admission Enquiry</span>
          </>
        )}
      </button>
    </form>
  );
}
