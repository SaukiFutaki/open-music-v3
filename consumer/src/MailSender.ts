import nodemailer from "nodemailer";

class MailSender {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }
  // c0462ad3af8dc7afd68c3c34103f308c

  sendEmail(targetEmail: string, content: string | Buffer) {
    const message = {
      from: "r568d5y1380@student.devacademy.id",
      to: targetEmail,
      subject: "Ekspor Playlist",
      text: "Terlampir hasil dari ekspor playlist",
      attachments: [
        {
          filename: "playlists.json",
          content,
          contentType: "application/json",
        },
      ],
    };

    return this.transporter.sendMail(message);
  }
}

export default MailSender;
