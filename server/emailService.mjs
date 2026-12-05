import nodemailer from 'nodemailer';

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.ADMISSION_NOTIFY_EMAIL
  );
}

export async function sendEnquiryNotification(enquiry) {
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      mode: 'database_only',
      note: 'SMTP credentials are not configured. Enquiry safely persisted in SQLite database.',
    };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const subject = `[Pragati Nursing School 0733] New ${enquiry.course} Admission Enquiry (${enquiry.reference_code})`;
  const text = [
    `Reference: ${enquiry.reference_code}`,
    `Student Name: ${enquiry.student_name}`,
    `Course: ${enquiry.course}`,
    `Mobile: ${enquiry.mobile}`,
    `Email: ${enquiry.email || 'Not provided'}`,
    `Qualification: ${enquiry.qualification}`,
    `City / Village: ${enquiry.city_village}`,
    `Message: ${enquiry.message || 'None'}`,
  ].join('\n');

  await transporter.sendMail({
    from: `"Pragati Nursing School Portal" <${process.env.SMTP_USER}>`,
    to: process.env.ADMISSION_NOTIFY_EMAIL,
    subject,
    text,
  });

  return { sent: true, mode: 'smtp_and_database' };
}
