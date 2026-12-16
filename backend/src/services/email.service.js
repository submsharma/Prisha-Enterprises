const nodemailer = require('nodemailer');

const sendEnquiryNotification = async (enquiry) => {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('SMTP_HOST, SMTP_USER, and SMTP_PASS must be configured');
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const lines = [
    'A new enquiry was submitted on the Prisha Enterprises website.',
    '',
    `Name: ${enquiry.name}`,
    `Phone: ${enquiry.phone}`,
    `Email: ${enquiry.email || 'Not provided'}`,
    `Location: ${enquiry.location || 'Not provided'}`,
    `Requirement: ${enquiry.requirement}`,
    `Message: ${enquiry.message || 'Not provided'}`,
  ];

  await transporter.sendMail({
    from: process.env.SMTP_FROM || SMTP_USER,
    to: process.env.ENQUIRY_NOTIFICATION_EMAIL || 'submsharma@gmail.com, vkas01@gmail.com',
    replyTo: enquiry.email || undefined,
    subject: 'New website enquiry received',
    text: lines.join('\n'),
  });
};

module.exports = { sendEnquiryNotification };
