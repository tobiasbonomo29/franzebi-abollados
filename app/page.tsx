import Image from 'next/image';

import Catalogo from '@/components/Catalogo';
import { obtenerCatalogo } from '@/lib/productos';
import { WHATSAPP_URL } from '@/lib/config';

/** El catalogo se regenera cada 30s: el estado queda fresco sin polling por visitante. */
export const revalidate = 30;

function horaAR(iso: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date(iso));
}

export default async function Page() {
  const catalogo = await obtenerCatalogo();
  const { grupos, totales, mes, actualizado, esSemilla } = catalogo;

  // Datos estructurados: hace que Google entienda que esto es un catalogo
  // de productos con precios, no un texto suelto.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Perfumes abollados - Franzebi Imports',
    numberOfItems: grupos.length,
    itemListElement: grupos.map((g, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: g.nombre,
        description: `Perfume importado original con ${g.falla.toLowerCase()} de packaging.`,
        offers: {
          '@type': 'Offer',
          price: g.minorista,
          priceCurrency: 'ARS',
          availability:
            g.disponibles > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header>
        <div className="header-content">
          <div className="header-text">
            <h1>ABOLLADOS</h1>
            <p>ABOLLADOS - {mes}</p>
            <div className="actualizacion">
              <span className="live-dot" />
              <span>Actualizado a las {horaAR(actualizado)}</span>
            </div>
          </div>

          <div className="logo-box">
            <Image
              src="/logo-franzebi-blanco.png"
              alt="Franzebi Imports"
              width={899}
              height={936}
              priority
            />
          </div>
        </div>
      </header>

      <div className="container">
        {esSemilla && (
          <div className="aviso-semilla">
            <strong>Datos fijos.</strong> Todavia no esta conectada la planilla en vivo,
            asi que el catalogo sale de <code>data/productos.json</code> — los 76 productos
            del export de {mes}, pero sin reflejar reservas nuevas.
          </div>
        )}

        <div className="summary">
          <div className="summary-card">
            <div className="summary-label">Total</div>
            <div className="summary-value">{totales.unidades}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Disponibles</div>
            <div className="summary-value disp">{totales.disponibles}</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">Reservados</div>
            <div className="summary-value res">{totales.reservadas}</div>
          </div>
        </div>

        <Catalogo grupos={grupos} />
      </div>

      <a
        className="wa-float"
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1s-.7 1-.9 1.2c-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
        </svg>
        <span>Consultar por WhatsApp</span>
      </a>

      <footer>
        Franzebi Imports &middot; Todos los perfumes son originales. La falla es unicamente
        en el packaging (caja abollada o dañada), el producto viene sellado.
      </footer>
    </>
  );
}
