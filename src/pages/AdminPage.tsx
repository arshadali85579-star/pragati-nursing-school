import { useCallback, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useSiteData } from '../context/SiteDataContext';
import type { FacultyMember, NoticeItem } from '../types/site';
import { usePageMeta } from '../utils/usePageMeta';

interface EnquiryRecord {
  id: number;
  reference_code: string;
  student_name: string;
  mobile: string;
  email: string;
  course: string;
  qualification: string;
  city_village: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  created_at: string;
}

interface ContactRecord {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

export function AdminPage() {
  usePageMeta(
    'Staff Content & Enquiries Portal',
    'Manage admission enquiries, notices, institutional statements, and faculty records for Pragati Nursing School (Code: 0733).'
  );

  const { content, refreshContent } = useSiteData();
  const [passcode, setPasscode] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'enquiries' | 'notices' | 'about' | 'faculty'>('enquiries');

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Editable About fields
  const [vision, setVision] = useState(content.about.vision);
  const [mission, setMission] = useState(content.about.mission);
  const [introduction, setIntroduction] = useState(content.about.introduction);

  // New Notice fields
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeSummary, setNoticeSummary] = useState('');
  const [noticeCategory, setNoticeCategory] = useState('Admissions');
  const [noticeUrl, setNoticeUrl] = useState('');

  // New Faculty fields
  const [facName, setFacName] = useState('');
  const [facDesignation, setFacDesignation] = useState('');
  const [facQualification, setFacQualification] = useState('');
  const [facSpec, setFacSpec] = useState('');
  const [facBio, setFacBio] = useState('');

  const loadAdminData = useCallback(async (code: string) => {
    const headers = { 'x-admin-passcode': code };
    const [enqRes, conRes, notRes] = await Promise.all([
      fetch('/api/enquiries', { headers }),
      fetch('/api/contact', { headers }),
      fetch('/api/notices'),
    ]);

    if (enqRes.status === 401) {
      throw new Error('Invalid passcode');
    }

    const enqData = await enqRes.json();
    const conData = await conRes.json();
    const notData = await notRes.json();
    setEnquiries(enqData.enquiries || []);
    setContacts(conData.contacts || []);
    setNotices(notData.notices || []);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      await loadAdminData(passcode);
      setVision(content.about.vision);
      setMission(content.about.mission);
      setIntroduction(content.about.introduction);
      setAuthenticated(true);
    } catch {
      setAuthError('Invalid administrator passcode. Check ADMIN_PASSCODE in .env (default local dev: pragati0733).');
    }
  };

  const updateEnquiryStatus = async (id: number, status: 'new' | 'contacted' | 'closed') => {
    const res = await fetch(`/api/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setEnquiries((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
      setStatusMessage('Enquiry status updated.');
    }
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/notices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({
        title: noticeTitle,
        summary: noticeSummary,
        category: noticeCategory,
        sourceUrl: noticeUrl,
      }),
    });
    if (res.ok) {
      setNoticeTitle('');
      setNoticeSummary('');
      setNoticeUrl('');
      await loadAdminData(passcode);
      setStatusMessage('Notice published to live Notice Board.');
    }
  };

  const handleDeleteNotice = async (id: number) => {
    const res = await fetch(`/api/notices/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-passcode': passcode },
    });
    if (res.ok) {
      setNotices((prev) => prev.filter((n) => n.id !== id));
      setStatusMessage('Notice deleted.');
    }
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedAbout = {
      ...content.about,
      introduction,
      vision,
      mission,
    };
    const res = await fetch('/api/content/about', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ value: updatedAbout }),
    });
    if (res.ok) {
      await refreshContent();
      setStatusMessage('About, Vision, and Mission saved to database.');
    }
  };

  const handleAddFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    const newMember: FacultyMember = {
      id: `fac-${Date.now()}`,
      name: facName,
      designation: facDesignation,
      qualification: facQualification,
      specialization: facSpec,
      bio: facBio,
    };
    const updatedList = [...(content.faculty || []), newMember];
    const res = await fetch('/api/content/faculty', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ value: updatedList }),
    });
    if (res.ok) {
      setFacName('');
      setFacDesignation('');
      setFacQualification('');
      setFacSpec('');
      setFacBio('');
      await refreshContent();
      setStatusMessage('Faculty member added.');
    }
  };

  const handleRemoveFaculty = async (id: string) => {
    const updatedList = (content.faculty || []).filter((f) => f.id !== id);
    const res = await fetch('/api/content/faculty', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': passcode,
      },
      body: JSON.stringify({ value: updatedList }),
    });
    if (res.ok) {
      await refreshContent();
      setStatusMessage('Faculty entry removed.');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Administration · Code 0733"
        title="Staff Content & Enquiries Portal"
        description="Review submitted admission enquiries, publish notices, and manage editable institutional statements and faculty entries."
        breadcrumbLabel="Staff Portal"
      />

      <section className="py-14 bg-[#F5F8FC] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {!authenticated ? (
            <form
              onSubmit={handleLogin}
              className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2.5 text-[#233E70]">
                <Lock className="w-5 h-5 text-[#F15A0A]" aria-hidden="true" />
                <h2 className="text-xl font-bold">Administrator Sign In</h2>
              </div>
              <p className="text-sm text-slate-600">
                Enter the staff passcode configured in <code className="bg-slate-100 px-1 rounded">.env</code> (<code className="bg-slate-100 px-1 rounded">ADMIN_PASSCODE</code>).
              </p>
              {authError && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                  {authError}
                </p>
              )}
              <div className="space-y-1.5">
                <label htmlFor="admin-passcode" className="block text-sm font-semibold text-[#233E70]">
                  Passcode
                </label>
                <input
                  type="password"
                  id="admin-passcode"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-400 text-base min-h-[48px]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#233E70] hover:bg-[#172A4E] text-white font-bold text-sm"
              >
                Access Portal
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {statusMessage && (
                <div
                  role="status"
                  className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
                    { id: 'notices', label: `Notices (${notices.length})` },
                    { id: 'about', label: 'Vision & Mission' },
                    { id: 'faculty', label: `Faculty (${content.faculty?.length || 0})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                        activeTab === tab.id
                          ? 'bg-[#233E70] text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => loadAdminData(passcode)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#3159A5]"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>

              {activeTab === 'enquiries' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
                    <h2 className="text-lg font-bold text-[#233E70] mb-4">Admission Enquiries</h2>
                    {enquiries.length === 0 ? (
                      <p className="text-sm text-slate-500">No admission enquiries submitted yet.</p>
                    ) : (
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="py-2.5 pr-4">Ref</th>
                            <th className="py-2.5 pr-4">Student</th>
                            <th className="py-2.5 pr-4">Course</th>
                            <th className="py-2.5 pr-4">Mobile</th>
                            <th className="py-2.5 pr-4">Qualification / City</th>
                            <th className="py-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {enquiries.map((row) => (
                            <tr key={row.id}>
                              <td className="py-3 pr-4 font-mono text-xs font-bold text-[#233E70]">{row.reference_code}</td>
                              <td className="py-3 pr-4 font-semibold">{row.student_name}</td>
                              <td className="py-3 pr-4">{row.course}</td>
                              <td className="py-3 pr-4">{row.mobile}</td>
                              <td className="py-3 pr-4 text-xs text-slate-600">
                                {row.qualification} · {row.city_village}
                              </td>
                              <td className="py-3">
                                <select
                                  aria-label={`Status for ${row.student_name}`}
                                  value={row.status}
                                  onChange={(e) =>
                                    updateEnquiryStatus(row.id, e.target.value as EnquiryRecord['status'])
                                  }
                                  className="px-2 py-1 rounded border border-slate-300 text-xs font-semibold"
                                >
                                  <option value="new">New</option>
                                  <option value="contacted">Contacted</option>
                                  <option value="closed">Closed</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h2 className="text-lg font-bold text-[#233E70] mb-4">
                      Contact Messages ({contacts.length})
                    </h2>
                    {contacts.length === 0 ? (
                      <p className="text-sm text-slate-500">No contact messages yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {contacts.map((c) => (
                          <div key={c.id} className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 text-sm">
                            <p className="font-bold text-[#233E70]">
                              {c.subject} — <span className="font-medium">{c.name} ({c.phone})</span>
                            </p>
                            <p className="text-slate-600 mt-1">{c.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'notices' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleCreateNotice}
                    className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
                  >
                    <h2 className="text-lg font-bold text-[#233E70]">Publish New Notice</h2>
                    <input
                      type="text"
                      required
                      placeholder="Notice title"
                      value={noticeTitle}
                      onChange={(e) => setNoticeTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <select
                      value={noticeCategory}
                      onChange={(e) => setNoticeCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    >
                      <option value="Admissions">Admissions</option>
                      <option value="ANM">ANM</option>
                      <option value="GNM">GNM</option>
                      <option value="Examinations">Examinations</option>
                      <option value="General">General</option>
                    </select>
                    <textarea
                      required
                      rows={3}
                      placeholder="Notice summary"
                      value={noticeSummary}
                      onChange={(e) => setNoticeSummary(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Link URL (optional, e.g., /admissions or https://...)"
                      value={noticeUrl}
                      onChange={(e) => setNoticeUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F15A0A] text-white text-sm font-semibold"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Publish Notice</span>
                    </button>
                  </form>

                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                    <h2 className="text-lg font-bold text-[#233E70]">Active Notices</h2>
                    {notices.map((n) => (
                      <div key={n.id} className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-bold text-[#F15A0A] uppercase">{n.category} · {n.published_at}</span>
                          <p className="font-bold text-sm text-[#233E70]">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-1">{n.summary}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteNotice(n.id)}
                          aria-label={`Delete notice ${n.title}`}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'about' && (
                <form
                  onSubmit={handleSaveAbout}
                  className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-3xl"
                >
                  <h2 className="text-lg font-bold text-[#233E70]">Edit Institutional Statements</h2>
                  <div>
                    <label htmlFor="edit-intro" className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Introduction
                    </label>
                    <textarea
                      id="edit-intro"
                      rows={3}
                      value={introduction}
                      onChange={(e) => setIntroduction(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-vision" className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Vision Statement
                    </label>
                    <textarea
                      id="edit-vision"
                      rows={2}
                      value={vision}
                      onChange={(e) => setVision(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="edit-mission" className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      Mission Statement
                    </label>
                    <textarea
                      id="edit-mission"
                      rows={2}
                      value={mission}
                      onChange={(e) => setMission(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#233E70] text-white text-sm font-semibold"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>Save Changes</span>
                  </button>
                </form>
              )}

              {activeTab === 'faculty' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleAddFaculty}
                    className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-3"
                  >
                    <h2 className="text-lg font-bold text-[#233E70]">Add Verified Faculty Member</h2>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={facName}
                      onChange={(e) => setFacName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Designation (e.g., Principal / Nursing Tutor)"
                      value={facDesignation}
                      onChange={(e) => setFacDesignation(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Qualification (e.g., M.Sc. Nursing)"
                      value={facQualification}
                      onChange={(e) => setFacQualification(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Teaching Specialization"
                      value={facSpec}
                      onChange={(e) => setFacSpec(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <textarea
                      required
                      rows={3}
                      placeholder="Short professional biography"
                      value={facBio}
                      onChange={(e) => setFacBio(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F15A0A] text-white text-sm font-semibold"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add Faculty</span>
                    </button>
                  </form>

                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                    <h2 className="text-lg font-bold text-[#233E70]">Published Faculty</h2>
                    {(!content.faculty || content.faculty.length === 0) ? (
                      <p className="text-sm text-slate-500">No verified faculty entries added yet.</p>
                    ) : (
                      content.faculty.map((f) => (
                        <div key={f.id} className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200 flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-[#233E70]">{f.name}</p>
                            <p className="text-xs text-[#F15A0A] font-semibold">{f.designation} · {f.qualification}</p>
                            <p className="text-xs text-slate-600 mt-1">{f.bio}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveFaculty(f.id)}
                            aria-label={`Remove ${f.name}`}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
