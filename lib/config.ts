/** Numero de WhatsApp en formato internacional, sin + ni espacios. */
export const WHATSAPP_NUMERO = '5491128720954';

const MENSAJE = 'Hola! Quiero reservar un perfume de la lista de abollados.';

export const WHATSAPP_URL =
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(MENSAJE)}`;

/** Link de consulta por un perfume puntual, para el boton de cada fila. */
export function whatsappPara(nombre: string, falla: string): string {
  const texto = `Hola! Me interesa el ${nombre} (${falla}) de la lista de abollados.`;
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}
