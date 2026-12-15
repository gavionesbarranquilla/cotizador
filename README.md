# Cotizador Express PWA — Gaviones y Mallas

Aplicación Web Progresiva (PWA) optimizada para Android que permite generar cotizaciones express en formato PDF tamaño Carta (Letter, 2x HD) y compartirlas por WhatsApp en segundos.

## Características principales
- **3 Empresas integradas con 1 toque**: Gaviones Barranquilla (`#0B2545`), Mallas Gaviones y Estructuras (`#65A30D`) y Mundial de Mallas (`#1E3A8A`).
- **2 Asesores con firma digital**: Freddy Torres (por defecto) y Noelia García.
- **Catálogo de 8 categorías + Ítem personalizado** con cálculos automáticos:
  - Mallas ciclón PVC y galvanizada: cálculo automático de largo del rollo `ml = m² / altura`.
  - Malla para gaviones galvanizada (2 m): equivalencia automática en rollos (`m² / 20`).
  - Gaviones y colcho-gaviones triple torsión (INVIAS, galvanizados y PVC) con dimensiones editables.
- **Memoria inteligente de precios** en IndexedDB por combinación exacta de producto + calibre + ojo/hueco + dimensión.
- **Liquidación en COP** con IVA del 19% y consecutivo automático `AAAAMMDD-001`.
- **PDF profesional de 1 hoja Carta** y 3 modos de entrega: Compartir nativo (Web Share API), Enviar a número nuevo de WhatsApp (`+57`), y Descarga directa.
- **Historial completo + Respaldo JSON** (exportar/importar).

## Desarrollo local
```bash
npm install
npm run dev
```

## Compilar para producción
```bash
npm run build
```

## Despliegue gratuito

### Opción A: GitHub Pages
1. Crea un repositorio en GitHub y sube este proyecto a la rama `main`.
2. Ve a **Settings → Pages → Source** y selecciona **GitHub Actions**.
3. El flujo `.github/workflows/deploy-pages.yml` compilará y publicará automáticamente tu PWA.

### Opción B: Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting   # Usa la carpeta dist y conserva firebase.json
npm run build
firebase deploy
```

## Carpeta de recursos fijos (opcional)
Puedes subir los logos, firmas y fotos directamente desde la pestaña **Recursos** dentro de la app, o colocar los archivos fijos en:
- `public/assets/logos/`
- `public/assets/firmas/`
- `public/assets/productos/`
