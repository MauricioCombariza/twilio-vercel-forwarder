const { Resend } = require('resend');

export default async function handler(request, response) {
  
  console.log("================ INICIO DE EJECUCIÓN ================");
  
  // PASO DE VERIFICACIÓN 1: ¿Existe la variable de entorno?
  const apiKey = process.env.RESEND_API_KEY;
  
  if (!apiKey) {
    console.error("ERROR CRÍTICO: La variable de entorno RESEND_API_KEY no fue encontrada.");
    return response.status(500).send('<Response><Message>Error de configuración: Falta la clave de API.</Message></Response>');
  }

  // PASO DE VERIFICACIÓN 2: ¿Qué clave estamos usando? (Por seguridad, solo mostramos una parte)
  console.log(`Verificando API Key... Encontrada. Empieza con: "${apiKey.substring(0, 5)}..."`);

  // PASO DE VERIFICACIÓN 3: ¿Podemos inicializar Resend?
  let resend;
  try {
    resend = new Resend(apiKey);
    console.log("Librería de Resend inicializada exitosamente.");
  } catch (e) {
    console.error("ERROR CRÍTICO: Falló al inicializar Resend. ¿La clave es válida?", e);
    return response.status(500).send('<Response><Message>Error de configuración: Fallo al inicializar el cliente de correo.</Message></Response>');
  }
  
  const remitente = request.body.From;
  const cuerpoDelMensaje = request.body.Body;

  // PASO DE VERIFICACIÓN 4: ¿El objeto del correo es correcto?
  const emailPayload = {
      from: 'Acme <onboarding@resend.dev>',
      to: ['claritavallejo@gmail.com', 'mcombarizav@gmail.com'],
      subject: `[TEST] Nuevo SMS Recibido de ${remitente}`,
      html: `<p>Mensaje de <strong>${remitente}</strong>:</p><pre>${cuerpoDelMensaje}</pre>`,
  };
  console.log("Payload del email listo para ser enviado:", JSON.stringify(emailPayload, null, 2));

  // PASO DE VERIFICACIÓN 5: ¿Qué responde la API de Resend?
  try {
    console.log("Intentando llamar a la API de Resend...");
    const resendResponse = await resend.emails.send(emailPayload);
    
    // Logueamos la respuesta COMPLETA de Resend
    console.log("Respuesta RECIBIDA desde la API de Resend:");
    console.log(JSON.stringify(resendResponse, null, 2));

    if (resendResponse.error) {
      console.error("Resend devolvió un objeto de error:", resendResponse.error);
    } else {
      console.log("¡ÉXITO APARENTE! Resend no devolvió un objeto de error.");
    }

  } catch (error) {
    console.error("ERROR CATASTRÓFICO: La llamada a resend.emails.send() arrojó una excepción.", error);
  }

  console.log("================ FIN DE EJECUCIÓN ================");
  response.status(200).send('<Response></Response>');
}