// Importamos la librería de Resend
const { Resend } = require('resend');

// Esta es la función principal que Vercel ejecutará
export default async function handler(request, response) {
  
  // Vercel pone los datos de Twilio en request.body
  const remitente = request.body.From;
  const cuerpoDelMensaje = request.body.Body;
  const destinatarioTwilio = request.body.To;

  console.log(`Función en Vercel activada por SMS de: ${remitente}`);

  // Inicializamos Resend con la clave de API desde las variables de entorno
  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    console.log("Intentando enviar email con Resend...");
    
    await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>', // Dirección de prueba de Resend
      to: ['claritavallejo@gmail.com', 'mcombarizav@gmail.com'],
      subject: `Nuevo SMS Recibido de ${remitente}`,
      html: `
        <p>Mensaje recibido en tu número de Twilio (${destinatarioTwilio}).</p>
        <p><strong>De:</strong> ${remitente}</p>
        <p><strong>Mensaje:</strong></p>
        <pre>${cuerpoDelMensaje}</pre>
      `,
    });

    console.log("¡Éxito! Email enviado vía Resend.");
    
    // Respondemos a Twilio con un TwiML vacío para que sepa que todo fue bien
    response.setHeader('Content-Type', 'text/xml');
    response.status(200).send('<Response></Response>');

  } catch (error) {
    console.error("Error en la ejecución:", error);
    // En caso de error, también respondemos a Twilio para que no se quede esperando
    response.status(500).send('<Response><Message>Error interno al procesar el SMS.</Message></Response>');
  }
}