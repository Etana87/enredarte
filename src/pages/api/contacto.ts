import type { APIRoute } from 'astro';
import { Resend } from 'resend';

export const prerender = false;

const resend = new Resend(import.meta.env.RESEND_API_KEY);

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.formData();

    const nombre  = data.get('nombre')?.toString().trim() ?? '';
    const email   = data.get('email')?.toString().trim() ?? '';
    const asunto  = data.get('asunto')?.toString().trim() ?? '';
    const mensaje = data.get('mensaje')?.toString().trim() ?? '';

    // Validación básica
    if (!nombre || !email || !asunto || !mensaje) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Todos los campos son obligatorios.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(
        JSON.stringify({ ok: false, error: 'El email no es válido.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await resend.emails.send({
      from: 'EnredArte Web <onboarding@resend.dev>',
      to:   import.meta.env.PUBLIC_CONTACT_EMAIL,
      replyTo: email,
      subject: `[EnredArte] ${asunto} — ${nombre}`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #1C2620;">
          <h1 style="font-size: 24px; font-weight: 300; color: #3C756F; margin-bottom: 8px;">
            Nuevo mensaje desde la web
          </h1>
          <p style="font-size: 13px; color: #7a8c80; margin-bottom: 32px; border-bottom: 1px solid #e5e5e5; padding-bottom: 16px;">
            Recibido a través del formulario de contacto
          </p>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr>
              <td style="padding: 10px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #7a8c80; width: 100px;">Nombre</td>
              <td style="padding: 10px 0; font-size: 15px; color: #1C2620;">${nombre}</td>
            </tr>
            <tr style="border-top: 1px solid #f0f0f0;">
              <td style="padding: 10px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #7a8c80;">Email</td>
              <td style="padding: 10px 0; font-size: 15px; color: #1C2620;">
                <a href="mailto:${email}" style="color: #3C756F;">${email}</a>
              </td>
            </tr>
            <tr style="border-top: 1px solid #f0f0f0;">
              <td style="padding: 10px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #7a8c80;">Asunto</td>
              <td style="padding: 10px 0; font-size: 15px; color: #1C2620;">${asunto}</td>
            </tr>
          </table>

          <div style="background: #F7F3EC; border-radius: 4px; padding: 20px 24px; margin-bottom: 32px;">
            <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #7a8c80; margin: 0 0 12px;">Mensaje</p>
            <p style="font-size: 15px; line-height: 1.7; color: #1C2620; margin: 0; white-space: pre-wrap;">${mensaje}</p>
          </div>

          <p style="font-size: 12px; color: #7a8c80; border-top: 1px solid #e5e5e5; padding-top: 16px;">
            Puedes responder directamente a este email — irá a <strong>${email}</strong>
          </p>
        </div>
      `,
    });

    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (err) {
    console.error('Error enviando email:', err);
    return new Response(
      JSON.stringify({ ok: false, error: 'Error interno. Inténtalo de nuevo.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};