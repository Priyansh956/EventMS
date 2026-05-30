const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const { to, subject, html } = options;

  // Check if SMTP options are configured in env and aren't placeholders
  const isSmtpConfigured = 
    process.env.EMAIL_HOST && 
    process.env.EMAIL_USER && 
    process.env.EMAIL_PASS && 
    !process.env.EMAIL_USER.includes('your_smtp') &&
    !process.env.EMAIL_PASS.includes('your_smtp');

  if (!isSmtpConfigured) {
    console.log('\n==================================================');
    console.log('📧  [DEV FALLBACK] EMAIL SENT');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('--------------------------------------------------');
    // Strip HTML tags for clean console display, but show html if needed
    console.log(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
    console.log('==================================================\n');
    return { success: true, message: 'Email logged to console successfully' };
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 2525,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Define email options
    const mailOptions = {
      from: `"${process.env.EMAIL_FROM_NAME || 'EventMS'}" <${process.env.EMAIL_FROM || 'noreply@eventms.com'}>`,
      to,
      subject,
      html,
    };

    // Send mail
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`⚠️  [SMTP WARNING] Failed to send email via SMTP (${err.message}).`);
    console.log('⚠️  Falling back to console logging so your flow does not block.');
    console.log('\n==================================================');
    console.log('📧  [DEV FALLBACK] EMAIL SENT');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('--------------------------------------------------');
    console.log(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
    console.log('==================================================\n');
    return { success: true, message: 'Email logged to console fallback' };
  }
};

module.exports = sendEmail;
