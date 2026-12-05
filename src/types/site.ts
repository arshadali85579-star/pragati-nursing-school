export interface SyllabusSubject {
  code: string;
  title: string;
  category: string;
  summary: string;
  theoryTopics: string[];
  practicalTopics: string[];
}

export interface SyllabusYear {
  year: string;
  status: string;
  subjects: SyllabusSubject[];
}

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  qualification: string;
  specialization: string;
  bio: string;
  photoUrl?: string;
}

export interface ResultLink {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  requiresConfirmation?: boolean;
}

export interface ExamAnnouncement {
  id: string;
  title: string;
  detail: string;
  dateLabel: string;
}

export interface NoticeItem {
  id: number;
  title: string;
  summary: string;
  category: 'ANM' | 'GNM' | 'Admissions' | 'Examinations' | 'General' | string;
  published_at: string;
  source_name: string;
  source_url: string;
  is_external: number;
  is_pinned: number;
}

export interface FeedStatus {
  configuredFeeds: number;
  lastSyncedAt: string | null;
  lastError: string | null;
}

export interface SiteContent {
  institution: {
    name: string;
    shortTagline: string;
    instituteCode: string;
    address: string;
    phones: string[];
    whatsappNumber: string;
    academicSessionStatus: string;
  };
  about: {
    introduction: string;
    educationFocus: string;
    philosophy: string;
    vision: string;
    mission: string;
    commitment: string;
  };
  syllabusNotice: string;
  anmSyllabus: SyllabusYear[];
  gnmSyllabus: SyllabusYear[];
  facultyNotice: string;
  faculty: FacultyMember[];
  results: {
    statusNote: string;
    officialLinks: ResultLink[];
    announcements: ExamAnnouncement[];
  };
}
