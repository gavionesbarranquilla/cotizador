export const COMPANIES = [
  {
    id: 'gaviones_baq',
    name: 'GAVIONES BARRANQUILLA',
    shortName: 'Gaviones Baq',
    slogan: 'Somos fabricantes para Barranquilla y la costa',
    phone: '3014836210',
    primaryColor: '#0B2545',
    secondaryColor: '#163A6B',
    softBg: '#EEF3F9',
    borderColor: '#C9D7E8',
    textOnPrimary: '#FFFFFF',
    accentTextOnLight: '#0B2545',
    bankName: 'Bancolombia',
    bankAccountType: 'Cuenta de ahorros Bancolombia',
    bankAccountNumber: '48700006783',
    bankFullText: 'Cuenta de ahorros Bancolombia 48700006783',
    logoAssetKey: 'logo_gaviones_baq',
    publicLogoPath: './assets/logos/gaviones-barranquilla.png'
  },
  {
    id: 'mallas_gaviones',
    name: 'MALLAS GAVIONES Y ESTRUCTURAS',
    shortName: 'Mallas y Estr.',
    slogan: 'Somos fabricantes para Barranquilla y la costa',
    phone: '3242090893',
    primaryColor: '#65A30D',
    secondaryColor: '#4D7C0F',
    softBg: '#F3F9E8',
    borderColor: '#CBE3A1',
    textOnPrimary: '#0E1F03',
    accentTextOnLight: '#3F6212',
    bankName: 'Bancolombia',
    bankAccountType: 'Cuenta de ahorros Bancolombia',
    bankAccountNumber: '48700006783',
    bankFullText: 'Cuenta de ahorros Bancolombia 48700006783',
    logoAssetKey: 'logo_mallas_gaviones',
    publicLogoPath: './assets/logos/mallas-gaviones-estructuras.png'
  },
  {
    id: 'mundial_mallas',
    name: 'MUNDIAL DE MALLAS',
    shortName: 'Mundial Mallas',
    slogan: 'Somos fabricantes para Barranquilla y la costa',
    phone: '3236045713',
    primaryColor: '#1E3A8A',
    secondaryColor: '#1D4ED8',
    softBg: '#EFF4FF',
    borderColor: '#C7D7FE',
    textOnPrimary: '#FFFFFF',
    accentTextOnLight: '#1E3A8A',
    bankName: 'Bancolombia',
    bankAccountType: 'Cuenta de ahorros Bancolombia',
    bankAccountNumber: '48700006783',
    bankFullText: 'Cuenta de ahorros Bancolombia 48700006783',
    logoAssetKey: 'logo_mundial_mallas',
    publicLogoPath: './assets/logos/mundial-de-mallas.png'
  }
];

export const ADVISORS = [
  {
    id: 'freddy',
    name: 'Freddy Torres',
    role: 'Asesor Comercial',
    signatureAssetKey: 'sig_freddy',
    publicSignaturePath: './assets/firmas/freddy-torres.png'
  },
  {
    id: 'noelia',
    name: 'Noelia García',
    role: 'Asesora Comercial',
    signatureAssetKey: 'sig_noelia',
    publicSignaturePath: './assets/firmas/noelia-garcia.png'
  }
];

export const PRODUCT_CATEGORIES = [
  {
    id: 'ciclon_pvc',
    name: 'Mallas ciclón recubiertas en PVC',
    shortName: 'Malla ciclón PVC',
    unit: 'm²',
    calibres: ['12', '10', '10.5', '9', '8', '7'],
    meshLabel: 'Ojo / abertura',
    meshes: ['2"x2"', '2-1/4"x2-1/4"', '2-1/2"x2-1/2"', '1"x1"'],
    calcType: 'cyclone',
    requiresHeight: true,
    defaultHeight: '2.00',
    assetKey: 'prod_ciclon_pvc',
    publicPhotoPath: './assets/productos/malla-ciclon-pvc.jpg',
    descriptionTag: 'Recubrimiento en PVC de alta durabilidad'
  },
  {
    id: 'ciclon_galv',
    name: 'Mallas ciclón galvanizada',
    shortName: 'Malla ciclón Galv.',
    unit: 'm²',
    calibres: ['12', '10', '10.5', '9', '8', '7'],
    meshLabel: 'Ojo / abertura',
    meshes: ['2"x2"', '2-1/4"x2-1/4"', '2-1/2"x2-1/2"', '1"x1"'],
    calcType: 'cyclone',
    requiresHeight: true,
    defaultHeight: '2.00',
    assetKey: 'prod_ciclon_galv',
    publicPhotoPath: './assets/productos/malla-ciclon-galvanizada.jpg',
    descriptionTag: 'Alambre galvanizado resistente a la corrosión'
  },
  {
    id: 'malla_gavion_galv',
    name: 'Malla para gaviones galvanizada (2 m de ancho)',
    shortName: 'Malla gavión Galv.',
    unit: 'm²',
    calibres: ['12', '12.5', '13', '13.5'],
    meshLabel: 'Hueco / abertura',
    meshes: ['8"x8"', '10"x10"', '12"x11"'],
    calcType: 'gabion_roll',
    fixedDimension: 'Rollo de 10 m x 2 m de alto (20 m² por rollo)',
    rollAreaM2: 20,
    assetKey: 'prod_malla_gavion',
    publicPhotoPath: './assets/productos/malla-gaviones-galvanizada.jpg',
    descriptionTag: 'Tejido triple torsión en rollo de 2 m de ancho'
  },
  {
    id: 'gavion_invias',
    name: 'Gaviones triple torsión tipo INVIAS con alambre galvanizado especial',
    shortName: 'Gavión tipo INVIAS',
    unit: 'Unidad',
    calibres: ['11'],
    meshLabel: 'Hueco / abertura',
    meshes: ['8"x18"'],
    calcType: 'unit_box',
    defaultDimension: '2x1x1 m',
    editableDimension: true,
    assetKey: 'prod_gavion_invias',
    publicPhotoPath: './assets/productos/gavion-invias.jpg',
    descriptionTag: 'Norma INVIAS · Alambre galvanizado especial'
  },
  {
    id: 'gavion_galv',
    name: 'Gaviones triple torsión galvanizado',
    shortName: 'Gavión Galv.',
    unit: 'Unidad',
    calibres: ['12', '12.5', '13', '13.5'],
    meshLabel: 'Hueco / abertura',
    meshes: ['8"x8"', '10"x10"', '12"x11"'],
    calcType: 'unit_box',
    defaultDimension: '2x1x1 m',
    editableDimension: true,
    assetKey: 'prod_gavion_galv',
    publicPhotoPath: './assets/productos/gavion-galvanizado.jpg',
    descriptionTag: 'Malla hexagonal triple torsión galvanizada'
  },
  {
    id: 'gavion_pvc',
    name: 'Gaviones triple torsión recubiertos en PVC',
    shortName: 'Gavión PVC',
    unit: 'Unidad',
    calibres: ['12', '12.5', '13', '13.5'],
    meshLabel: 'Hueco / abertura',
    meshes: ['8"x8"', '10"x10"', '12"x11"'],
    calcType: 'unit_box',
    defaultDimension: '2x1x1 m',
    editableDimension: true,
    assetKey: 'prod_gavion_pvc',
    publicPhotoPath: './assets/productos/gavion-pvc.jpg',
    descriptionTag: 'Protección adicional con recubrimiento PVC'
  },
  {
    id: 'colcho_galv',
    name: 'Colcho-gaviones triple torsión galvanizado',
    shortName: 'Colcho-gavión Galv.',
    unit: 'Unidad',
    calibres: ['12', '12.5', '13', '13.5'],
    meshLabel: 'Hueco / abertura',
    meshes: ['8"x8"', '10"x10"', '12"x11"'],
    calcType: 'unit_box',
    defaultDimension: '2x1x1 m',
    editableDimension: true,
    assetKey: 'prod_colcho_galv',
    publicPhotoPath: './assets/productos/colcho-gavion-galvanizado.jpg',
    descriptionTag: 'Revestimiento y control de erosión galvanizado'
  },
  {
    id: 'colcho_pvc',
    name: 'Colcho-Gaviones triple torsión recubiertos en PVC',
    shortName: 'Colcho-gavión PVC',
    unit: 'Unidad',
    calibres: ['12', '12.5', '13', '13.5'],
    meshLabel: 'Hueco / abertura',
    meshes: ['8"x8"', '10"x10"', '12"x11"'],
    calcType: 'unit_box',
    defaultDimension: '2x1x0.30 m',
    editableDimension: true,
    assetKey: 'prod_colcho_pvc',
    publicPhotoPath: './assets/productos/colcho-gavion-pvc.jpg',
    descriptionTag: 'Colchón triple torsión recubierto en PVC'
  },
  {
    id: 'custom',
    name: 'Ítem personalizado / libre',
    shortName: 'Personalizado',
    unit: 'Unidad',
    calibres: [],
    meshes: [],
    calcType: 'custom',
    assetKey: null,
    publicPhotoPath: null,
    descriptionTag: 'Fletes, postes, alambre de amarre, instalación u otros'
  }
];

export const PAYMENT_PRESETS = [
  { id: '50', label: '50% / 50%', text: '50% de anticipo y 50% de saldo contra entrega.' },
  { id: '60', label: '60% / 40%', text: '60% de anticipo y 40% de saldo contra entrega.' },
  { id: '70', label: '70% / 30%', text: '70% de anticipo y 30% de saldo contra entrega.' },
  { id: '80', label: '80% / 20%', text: '80% de anticipo y 20% de saldo contra entrega.' },
  { id: '100', label: '100% Anticipo', text: '100% de pago anticipado para despacho.' },
  { id: 'manual', label: 'Manual', text: '' }
];

export const DEFAULT_CONDITIONS = {
  paymentPreset: '70',
  paymentTerms: '70% de anticipo y 30% de saldo contra entrega.',
  deliveryTime: '3 días hábiles',
  freight: 'No incluido',
  validity: '15 días calendario',
  warranty: '1 año'
};

export const ASSET_GROUPS = {
  logos: {
    title: 'Logos de las 3 empresas',
    hint: 'Sugerencia: PNG transparente, 600 × 200 px (relación 3:1).',
    folder: 'public/assets/logos/',
    items: COMPANIES.map((c) => ({
      key: c.logoAssetKey,
      label: c.name,
      sublabel: `Tel: ${c.phone}`,
      color: c.primaryColor,
      publicPath: c.publicLogoPath,
      aspect: '3/1'
    }))
  },
  firmas: {
    title: 'Firmas digitales de los asesores',
    hint: 'Sugerencia: PNG transparente, 400 × 150 px.',
    folder: 'public/assets/firmas/',
    items: ADVISORS.map((a) => ({
      key: a.signatureAssetKey,
      label: a.name,
      sublabel: a.role,
      publicPath: a.publicSignaturePath,
      aspect: '8/3'
    }))
  },
  productos: {
    title: 'Fotos modelo de las 8 categorías',
    hint: 'Sugerencia: JPG/PNG, 600 × 450 px (relación 4:3), buena iluminación.',
    folder: 'public/assets/productos/',
    items: PRODUCT_CATEGORIES.filter((p) => p.assetKey).map((p, idx) => ({
      key: p.assetKey,
      label: `${idx + 1}. ${p.name}`,
      sublabel: p.unit,
      publicPath: p.publicPhotoPath,
      aspect: '4/3'
    }))
  }
};

export const ALL_REQUIRED_ASSET_KEYS = [
  ...ASSET_GROUPS.logos.items.map((i) => i.key),
  ...ASSET_GROUPS.firmas.items.map((i) => i.key),
  ...ASSET_GROUPS.productos.items.map((i) => i.key)
];

export function getCompanyById(id) {
  return COMPANIES.find((c) => c.id === id) || COMPANIES[0];
}

export function getAdvisorById(id) {
  return ADVISORS.find((a) => a.id === id) || ADVISORS[0];
}

export function getCategoryById(id) {
  return PRODUCT_CATEGORIES.find((p) => p.id === id) || PRODUCT_CATEGORIES[0];
}
