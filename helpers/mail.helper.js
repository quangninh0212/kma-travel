const nodemailer = require('nodemailer');

module.exports.sendMail = (email, subject, content) => {
  // Create a transporter object
  const secure = process.env.EMAIL_SECURE == "true";

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: secure ? 465 : 587,
    secure: secure, // false: STARTTLS (587), true: SSL/TLS (465)
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    }
  });

  // Configure the mailoptions object
  const mailOptions = {
    from: process.env.EMAIL_USERNAME,
    to: email,
    subject: subject,
    html: content
  };

  // Send the email
  transporter.sendMail(mailOptions, function(error, info){
    if (error) {
      console.log('Error:', error);
    } else {
      console.log('Email sent: ', info.response);
    }
  });
}