const nodemailer = require('nodemailer');

const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 120, email: 160, message: 3000 };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};

  // Honeypot: bots fill the hidden field. Reply "ok" so they do not retry.
  if (body.website) return res.status(200).json({ ok: true });

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Todos los campos son requeridos' });
  }
  if (!EMAIL_RE.test(email) || name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
    return res.status(400).json({ ok: false, error: 'Datos no válidos' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: `Nuevo mensaje de contacto de ${name.replace(/[\r\n]+/g, ' ')}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f4f4f4;">
          <div style="background: white; padding: 30px; border-radius: 10px;">
            <h2 style="color: #6366f1; margin-top: 0;">Nuevo mensaje desde tu portafolio</h2>
            <hr style="border: none; border-top: 2px solid #6366f1; margin: 20px 0;">
            <p><strong>Nombre:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <div style="margin-top: 20px; padding: 15px; background: #f8fafc; border-left: 4px solid #6366f1;">
              <p style="margin: 0;"><strong>Mensaje:</strong></p>
              <p style="margin-top: 10px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</p>
            </div>
          </div>
        </div>`,
      text: `Nombre: ${name}\nCorreo: ${email}\nMensaje: ${message}`
    });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Nodemailer error:', error.message);
    return res.status(500).json({ ok: false, error: 'Error al enviar el correo' });
  }
};
