# Abollados — Franzebi Imports

Catálogo de perfumes importados con falla de packaging.
Next.js 15 (App Router) + TypeScript, pensado para Vercel.

Reemplaza la versión anterior hecha en Google Apps Script.

## Correr en local

```bash
npm install
npm run dev
```

Abre en http://localhost:3000. Sin configurar nada, el sitio levanta con los
datos de `data/productos.json`.

## Cómo funciona

El catálogo se genera **estático** y se revalida cada 30 segundos
(`export const revalidate = 30` en `app/page.tsx`). Eso significa:

- Google indexa los perfumes y precios como texto real, no vía JavaScript.
- El estado Disponible/Reservado se refresca solo, sin polling por visitante.
- Una lectura de la planilla sirve a **todos** los visitantes. La versión
  anterior hacía una llamada a Apps Script por visitante cada 15 segundos.

Los perfumes repetidos se agrupan por nombre + falla + precio, y se muestra
"quedan 3 de 5". Las 76 unidades quedan en 49 filas.

## Estructura

| Archivo | Qué hace |
|---|---|
| `app/page.tsx` | Página principal (server component). Header, resumen, JSON-LD |
| `app/layout.tsx` | Metadatos, Open Graph, viewport |
| `app/globals.css` | Estilos, portados del diseño original |
| `components/Catalogo.tsx` | Buscador, filtros, orden, tabla y vista mobile |
| `lib/productos.ts` | Fuente de datos: planilla o JSON local |
| `lib/agrupar.ts` | Agrupa unidades repetidas |
| `lib/config.ts` | WhatsApp |
| `public/` | Logo en PNG transparente (blanco y violeta) |
| `lib/planilla.ts` | Parser del CSV de la planilla (3 bloques) |
| `data/productos.json` | Los 76 productos del export de AGOSTO |
| `referencia/` | Fuente rescatada del sitio viejo, solo consulta |

## Conectar la planilla

1. En la planilla: **Compartir → Acceso general → Cualquier persona con el
   enlace → Lector**.
2. Copiá `.env.example` a `.env.local` y completá `SHEET_ID` y `SHEET_GID`.
3. Reiniciá `npm run dev`.

El parser entiende el formato real de tu planilla: tres tablas lado a lado,
un bloque de 5 columnas por falla, encabezados en la fila 3. Si algo cambia,
el sitio lo registra en consola y sigue mostrando `data/productos.json` en
vez de romperse.

Para verificar el parser contra el export guardado:

```bash
npm run probar
```

> Nota: compartir por enlace hace la planilla legible para cualquiera que
> tenga la URL. Para una lista de precios que ya es pública no suele importar.
> Si preferís que quede privada, hay que usar una cuenta de servicio.

## Deploy en Vercel

```bash
npm i -g vercel
vercel
```

Después, en el panel de Vercel: **Settings → Environment Variables** para
`SHEET_ID`, `SHEET_GID` y `NEXT_PUBLIC_URL_SITIO`; y **Settings → Domains**
para el dominio propio. Vercel emite el certificado solo.

## Variables de entorno

La planilla ya esta conectada en `.env.local` (no se versiona). En Vercel hay
que cargarlas a mano:

| Variable | Valor |
|---|---|
| `SHEET_ID` | `1i4ICPX2G_L2lNq-UbQc03g1KOsinDV6813cqbc61Vns` |
| `SHEET_GID` | `0` |
| `NEXT_PUBLIC_URL_SITIO` | el dominio final, cuando lo haya |

## Pendientes

- [ ] Definir el dominio y apuntarlo en Vercel
- [ ] Confirmar con que valor se marca la columna `RESERVADO`
