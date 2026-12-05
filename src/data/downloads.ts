import manifest from './downloadsManifest.json';

export interface DownloadResource {
  id: string;
  title: string;
  description: string;
  category: 'Admissions' | 'ANM' | 'GNM' | 'Forms';
  fileType: 'PDF';
  filename: string;
  url: string;
  sizeLabel: string;
  verifiedNote: string;
}

const sizeMap = new Map<string, number>(
  manifest.map((item) => [item.filename, item.bytes])
);

function formatBytes(bytes: number | undefined): string {
  if (!bytes || bytes <= 0) return 'PDF';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export const DOWNLOAD_RESOURCES: DownloadResource[] = [
  {
    id: 'dl-checklist',
    title: 'Admission Information & Document Checklist',
    description:
      'Confirmed A.N.M. & G.N.M. course eligibility (12th Pass), 9 required admission documents, campus address, and admission helpline numbers.',
    category: 'Admissions',
    fileType: 'PDF',
    filename: 'pragati-admission-checklist-and-guide.pdf',
    url: '/downloads/pragati-admission-checklist-and-guide.pdf',
    sizeLabel: formatBytes(sizeMap.get('pragati-admission-checklist-and-guide.pdf')),
    verifiedNote: 'Verified Institute Info',
  },
  {
    id: 'dl-anm-syllabus',
    title: 'A.N.M. (2 Years) Course Overview & Syllabus Template',
    description:
      'Structured First & Second Year A.N.M. curriculum template and program overview (marked pending official circular confirmation).',
    category: 'ANM',
    fileType: 'PDF',
    filename: 'pragati-anm-course-overview-template.pdf',
    url: '/downloads/pragati-anm-course-overview-template.pdf',
    sizeLabel: formatBytes(sizeMap.get('pragati-anm-course-overview-template.pdf')),
    verifiedNote: 'Editable Template',
  },
  {
    id: 'dl-gnm-syllabus',
    title: 'G.N.M. (3 Years) Course Overview & Syllabus Template',
    description:
      'Structured Three-Year G.N.M. curriculum template covering Bio-Sciences, Medical-Surgical, Midwifery, and Community Health.',
    category: 'GNM',
    fileType: 'PDF',
    filename: 'pragati-gnm-course-overview-template.pdf',
    url: '/downloads/pragati-gnm-course-overview-template.pdf',
    sizeLabel: formatBytes(sizeMap.get('pragati-gnm-course-overview-template.pdf')),
    verifiedNote: 'Editable Template',
  },
  {
    id: 'dl-enquiry-form',
    title: 'Printable Admission Enquiry Form (Offline Copy)',
    description:
      'Printable one-page admission enquiry form for prospective students visiting Kranti Nagar, Patoda campus.',
    category: 'Forms',
    fileType: 'PDF',
    filename: 'pragati-offline-admission-enquiry-form.pdf',
    url: '/downloads/pragati-offline-admission-enquiry-form.pdf',
    sizeLabel: formatBytes(sizeMap.get('pragati-offline-admission-enquiry-form.pdf')),
    verifiedNote: 'Ready to Print',
  },
];
