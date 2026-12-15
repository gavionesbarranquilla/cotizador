export function readAndOptimizeImage(file, options = {}) {
  const { maxWidth = 1000, maxHeight = 1000, preserveTransparency = false, quality = 0.88 } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        const targetW = Math.max(1, Math.round(width * ratio));
        const targetH = Math.max(1, Math.round(height * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!preserveTransparency) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const mime =
          preserveTransparency || file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mime, quality);
        resolve({
          dataUrl,
          width: targetW,
          height: targetH,
          fileName: file.name
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function probePublicAssetAsDataUrl(url) {
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function buildDefaultProductIllustration(categoryId, primaryColor = '#0B2545') {
  const isPvc = categoryId?.includes('pvc');
  const isCiclon = categoryId?.includes('ciclon');
  const isColcho = categoryId?.includes('colcho');
  const strokeMain = isPvc ? '#15803D' : '#475569';
  const accent = primaryColor || '#0B2545';

  let innerSvg = '';
  if (isCiclon) {
    innerSvg = `
      <rect x="8" y="8" width="144" height="104" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
      <g stroke="${strokeMain}" stroke-width="2.2" fill="none" opacity="0.9">
        <path d="M20 20 L40 40 L20 60 L40 80 L20 100"/>
        <path d="M40 20 L60 40 L40 60 L60 80 L40 100"/>
        <path d="M60 20 L80 40 L60 60 L80 80 L60 100"/>
        <path d="M80 20 L100 40 L80 60 L100 80 L80 100"/>
        <path d="M100 20 L120 40 L100 60 L120 80 L100 100"/>
        <path d="M120 20 L140 40 L120 60 L140 80 L120 100"/>
        <path d="M40 20 L20 40 L40 60 L20 80 L40 100"/>
        <path d="M60 20 L40 40 L60 60 L40 80 L60 100"/>
        <path d="M80 20 L60 40 L80 60 L60 80 L80 100"/>
        <path d="M100 20 L80 40 L100 60 L80 80 L100 100"/>
        <path d="M120 20 L100 40 L120 60 L100 80 L120 100"/>
        <path d="M140 20 L120 40 L140 60 L120 80 L140 100"/>
      </g>
      <rect x="18" y="88" width="52" height="18" rx="4" fill="${accent}"/>
      <text x="44" y="100" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">${
        isPvc ? 'PVC' : 'GALV'
      }</text>
    `;
  } else if (isColcho) {
    innerSvg = `
      <rect x="8" y="8" width="144" height="104" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
      <polygon points="24,62 54,44 136,44 106,62" fill="#E2E8F0" stroke="${strokeMain}" stroke-width="2"/>
      <polygon points="24,62 106,62 106,82 24,82" fill="#CBD5E1" stroke="${strokeMain}" stroke-width="2"/>
      <polygon points="106,62 136,44 136,64 106,82" fill="#94A3B8" stroke="${strokeMain}" stroke-width="2"/>
      <g stroke="${strokeMain}" stroke-width="1.3" opacity="0.8">
        <line x1="45" y1="62" x2="45" y2="82"/>
        <line x1="65" y1="62" x2="65" y2="82"/>
        <line x1="85" y1="62" x2="85" y2="82"/>
        <line x1="24" y1="72" x2="106" y2="72"/>
      </g>
      <rect x="18" y="88" width="66" height="18" rx="4" fill="${accent}"/>
      <text x="51" y="100" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" font-weight="bold" fill="#FFFFFF">COLCHO ${
        isPvc ? 'PVC' : 'GALV'
      }</text>
    `;
  } else {
    innerSvg = `
      <rect x="8" y="8" width="144" height="104" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
      <polygon points="34,42 64,24 128,24 98,42" fill="#E2E8F0" stroke="${strokeMain}" stroke-width="2"/>
      <polygon points="34,42 98,42 98,86 34,86" fill="#CBD5E1" stroke="${strokeMain}" stroke-width="2"/>
      <polygon points="98,42 128,24 128,68 98,86" fill="#94A3B8" stroke="${strokeMain}" stroke-width="2"/>
      <g stroke="${strokeMain}" stroke-width="1.3" opacity="0.8">
        <line x1="50" y1="42" x2="50" y2="86"/>
        <line x1="66" y1="42" x2="66" y2="86"/>
        <line x1="82" y1="42" x2="82" y2="86"/>
        <line x1="34" y1="56" x2="98" y2="56"/>
        <line x1="34" y1="71" x2="98" y2="71"/>
      </g>
      <rect x="18" y="88" width="64" height="18" rx="4" fill="${accent}"/>
      <text x="50" y="100" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" font-weight="bold" fill="#FFFFFF">${
        categoryId === 'gavion_invias'
          ? 'INVIAS'
          : categoryId === 'malla_gavion_galv'
            ? 'ROLLO 2m'
            : isPvc
              ? 'GAVIÓN PVC'
              : 'GAVIÓN'
      }</text>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120">${innerSvg}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
