import { escapeJson, parseResponse } from './table';

export class ConvertError extends Error {}

export async function convert(json) {
  let response;
  try {
    response = await fetch(process.env.NEXT_PUBLIC_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: process.env.NEXT_PUBLIC_API_KEY,
      },
      body: JSON.stringify({ data: escapeJson(json) }),
    });
  } catch {
    throw new ConvertError('No hay conexión con la API de conversión. Comprueba tu red y vuelve a intentarlo.');
  }
  if (response.status === 401 || response.status === 403) {
    throw new ConvertError('La API ha rechazado la clave de acceso. Hay que revisar la configuración del sitio.');
  }
  if (!response.ok) {
    throw new ConvertError(`La API no ha podido convertir este JSON (error ${response.status}).`);
  }
  try {
    return parseResponse((await response.json()).html);
  } catch {
    throw new ConvertError('La API ha devuelto una respuesta que no se puede leer como tabla.');
  }
}
