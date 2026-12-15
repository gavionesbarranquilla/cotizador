import React, { forwardRef } from 'react';
import { getAdvisorById, getCategoryById, getCompanyById } from '../data/catalog.js';
import {
  buildItemBullets,
  buildItemTitle,
  computeItemMetrics,
  computeQuoteTotals,
  formatCOP,
  formatCOPFull,
  formatNumberCO,
  formatPhoneDisplay,
  formatSpanishDate
} from '../utils/formatters.js';
import { buildDefaultProductIllustration } from '../utils/imageHelpers.js';

const TABULAR = { fontVariantNumeric: 'tabular-nums' };

function SolidCheckIcon({ bgColor, checkColor, size = 13 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, marginTop: '1.5px' }}
    >
      <circle cx="8" cy="8" r="7.5" fill={bgColor} />
      <path
        d="M4.6 8.2L7 10.6L11.6 5.4"
        stroke={checkColor}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SolidCircleIcon({ type, bgColor, iconColor, size = 30 }) {
  const iconSize = Math.round(size * 0.56);
  let pathContent = null;

  if (type === 'user') {
    pathContent = (
      <>
        <circle cx="12" cy="8" r="4" fill={iconColor} />
        <path
          d="M4.5 20C4.5 16.4 7.5 14 12 14C16.5 14 19.5 16.4 19.5 20"
          fill={iconColor}
        />
      </>
    );
  } else if (type === 'id') {
    pathContent = (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" stroke={iconColor} strokeWidth="2.1" />
        <circle cx="8.5" cy="11" r="2" fill={iconColor} />
        <path d="M13 10H18M13 14H17" stroke={iconColor} strokeWidth="2" strokeLinecap="round" />
      </>
    );
  } else if (type === 'phone') {
    pathContent = (
      <path
        d="M21 16.4V19.1C21 20.1 20.2 20.9 19.2 20.9C10.4 20.4 3.6 13.6 3.1 4.8C3.1 3.8 3.9 3 4.9 3H7.6C8.5 3 9.2 3.6 9.3 4.5L9.8 7.3C9.9 8 9.6 8.7 9 9.1L7.4 10C8.7 12.6 11.4 15.3 14 16.6L14.9 15C15.3 14.4 16 14.1 16.7 14.2L19.5 14.7C20.4 14.8 21 15.5 21 16.4Z"
        fill={iconColor}
      />
    );
  } else if (type === 'map') {
    pathContent = (
      <>
        <path
          d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z"
          stroke={iconColor}
          strokeWidth="2.2"
          fill="none"
        />
        <circle cx="12" cy="10" r="2.6" fill={iconColor} />
      </>
    );
  } else if (type === 'calendar') {
    pathContent = (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" stroke={iconColor} strokeWidth="2.1" />
        <path d="M8 3V7M16 3V7M3 10H21" stroke={iconColor} strokeWidth="2.1" strokeLinecap="round" />
        <rect x="7" y="13" width="3" height="3" rx="0.5" fill={iconColor} />
        <rect x="14" y="13" width="3" height="3" rx="0.5" fill={iconColor} />
      </>
    );
  } else if (type === 'file') {
    pathContent = (
      <>
        <path
          d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z"
          stroke={iconColor}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d="M14 2V8H20M8 13H16M8 17H13" stroke={iconColor} strokeWidth="2.1" strokeLinecap="round" />
      </>
    );
  } else if (type === 'bank') {
    pathContent = (
      <>
        <path d="M3 10H21L12 4L3 10Z" fill={iconColor} />
        <path
          d="M5.5 11V18M9.8 11V18M14.2 11V18M18.5 11V18M3 18.5H21M2 21H22"
          stroke={iconColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </>
    );
  } else if (type === 'truck') {
    pathContent = (
      <>
        <path d="M2 6H14V16H2V6Z" fill={iconColor} />
        <path d="M14.5 9H18.5L22 12.5V16H14.5V9Z" fill={iconColor} />
        <circle cx="6.5" cy="17.5" r="2.2" fill={bgColor} stroke={iconColor} strokeWidth="1.8" />
        <circle cx="17.5" cy="17.5" r="2.2" fill={bgColor} stroke={iconColor} strokeWidth="1.8" />
      </>
    );
  }

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '999px',
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
        {pathContent}
      </svg>
    </div>
  );
}

function FooterIcon({ type, color }) {
  if (type === 'pin') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <path
          d="M12 21C15.5 17.4 19 14.2 19 10.2C19 6.2 15.9 3 12 3C8.1 3 5 6.2 5 10.2C5 14.2 8.5 17.4 12 21Z"
          stroke={color}
          strokeWidth="2.1"
        />
        <circle cx="12" cy="10" r="2.4" fill={color} />
      </svg>
    );
  }
  if (type === 'phone') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <path
          d="M22 16.92V19.92C22 20.97 21.15 21.82 20.1 21.82C10.56 21.24 2.76 13.44 2.18 3.9C2.18 2.85 3.03 2 4.08 2H7.08C8.01 2 8.8 2.67 8.95 3.59L9.45 6.67C9.57 7.42 9.21 8.17 8.56 8.56L6.86 9.57C8.26 12.37 10.63 14.74 13.43 16.14L14.44 14.44C14.83 13.79 15.58 13.43 16.33 13.55L19.41 14.05C20.33 14.2 21 14.99 21 15.92L22 16.92Z"
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (type === 'mail') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <rect x="3" y="5" width="18" height="14" rx="2" stroke={color} strokeWidth="2.1" />
        <path d="M4 7L12 13L20 7" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2.1" />
      <path d="M3 12H21M12 3C14.5 5.7 15.8 8.8 15.8 12C15.8 15.2 14.5 18.3 12 21C9.5 18.3 8.2 15.2 8.2 12C8.2 8.8 9.5 5.7 12 3Z" stroke={color} strokeWidth="1.9" />
    </svg>
  );
}

const QuotePdfTemplate = forwardRef(function QuotePdfTemplate(
  { quote, assetsMap = {}, publicAssetsMap = {}, companyExtras = {} },
  ref
) {
  const company = getCompanyById(quote.companyId);
  const advisor = getAdvisorById(quote.advisorId);
  const totals = computeQuoteTotals(quote.items || [], quote.discountPercent || 0);
  const extras = companyExtras[company.id] || {};

  const resolveAsset = (key) => {
    if (!key) return null;
    return assetsMap[key]?.dataUrl || publicAssetsMap[key] || null;
  };

  const logoSrc = resolveAsset(company.logoAssetKey);
  const sigSrc = resolveAsset(advisor.signatureAssetKey);

  const items = quote.items || [];
  // 3-tier dynamic Letter proportions: spacious (1 item), standard (2-3 items), compact (4+ items)
  const isSingleItem = items.length <= 1;
  const compactMode = items.length >= 4;

  const clientNit = quote.clientNit?.trim() || '';
  const clientPhone = quote.clientPhone?.trim() || '';
  const observations = quote.observations?.trim() || '';

  const cond = quote.conditions || {};
  const conditionBullets = [
    { label: 'Forma de pago', value: cond.paymentTerms || '70% de anticipo y 30% de saldo contra entrega.' },
    { label: 'Tiempo de entrega', value: cond.deliveryTime || 'A convenir' },
    { label: 'Flete / transporte', value: cond.freight || 'No incluido' },
    { label: 'Validez de la oferta', value: cond.validity || '15 días calendario' },
    { label: 'Garantía', value: cond.warranty || '1 año' }
  ];

  const footerItems = [
    {
      icon: 'pin',
      text: extras.address?.trim() || 'Barranquilla, Colombia'
    },
    {
      icon: 'phone',
      text: `Cel. ${formatPhoneDisplay(company.phone)}`
    },
    extras.email?.trim() ? { icon: 'mail', text: extras.email.trim() } : null,
    extras.website?.trim() ? { icon: 'web', text: extras.website.trim() } : null
  ].filter(Boolean);

  const outerPadding = isSingleItem
    ? '24px 30px 14px 30px'
    : compactMode
      ? '15px 24px 10px 24px'
      : '19px 28px 12px 28px';

  const sectionGap = isSingleItem ? '14px' : compactMode ? '8px' : '11px';
  const photoColWidth = isSingleItem ? '172px' : compactMode ? '140px' : '156px';
  const photoBoxW = isSingleItem ? '156px' : compactMode ? '124px' : '140px';
  const photoBoxH = isSingleItem ? '114px' : compactMode ? '84px' : '98px';

  return (
    <div
      ref={ref}
      id="quote-pdf-sheet"
      style={{
        width: '816px',
        minHeight: '1056px',
        backgroundColor: '#FFFFFF',
        color: '#0F172A',
        fontFamily: "'Inter', 'Segoe UI', Roboto, Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Main Sheet Content */}
      <div
        style={{
          flex: 1,
          padding: outerPadding,
          display: 'flex',
          flexDirection: 'column',
          gap: sectionGap,
          boxSizing: 'border-box'
        }}
      >
        {/* 1. HEADER: Left Logo | Center COTIZACIÓN + Pill | Right Brand Name + WhatsApp */}
        <div data-pdf-block="true">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '14px',
              paddingBottom: isSingleItem ? '12px' : '9px'
            }}
          >
            {/* LEFT: Large Brand Logo */}
            <div style={{ flex: '0 0 200px', display: 'flex', alignItems: 'center' }}>
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt={company.name}
                  style={{
                    height: isSingleItem ? '90px' : '84px',
                    maxWidth: '190px',
                    width: 'auto',
                    objectFit: 'contain',
                    borderRadius: '10px',
                    display: 'block'
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '74px',
                    height: '74px',
                    borderRadius: '12px',
                    backgroundColor: company.primaryColor,
                    color: company.textOnPrimary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    fontWeight: 900
                  }}
                >
                  {company.name.slice(0, 2)}
                </div>
              )}
            </div>

            {/* CENTER: COTIZACIÓN + Pill rendered as pixel-exact SVG */}
            <div style={{ flex: '1 1 auto', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <svg
                width="268"
                height="82"
                viewBox="0 0 268 82"
                xmlns="http://www.w3.org/2000/svg"
                style={{ display: 'block', overflow: 'visible' }}
              >
                <text
                  x="134"
                  y="32"
                  textAnchor="middle"
                  fill={company.accentTextOnLight}
                  fontFamily="Inter, 'Segoe UI', Roboto, Arial, sans-serif"
                  fontSize="31"
                  fontWeight="900"
                  letterSpacing="1.8"
                >
                  COTIZACIÓN
                </text>
                <rect
                  x="29"
                  y="46"
                  width="210"
                  height="31"
                  rx="15.5"
                  fill={company.primaryColor}
                />
                <text
                  x="134"
                  y="66.5"
                  textAnchor="middle"
                  fill={company.textOnPrimary}
                  fontFamily="Inter, 'Segoe UI', Roboto, Arial, sans-serif"
                  fontSize="14"
                  fontWeight="800"
                  letterSpacing="0.8"
                  style={TABULAR}
                >
                  No. {quote.consecutive || '20261214-001'}
                </text>
              </svg>
            </div>

            {/* RIGHT: Bold Company Name + WhatsApp */}
            <div style={{ flex: '0 0 215px', textAlign: 'right' }}>
              <div
                style={{
                  fontSize: '15.5px',
                  fontWeight: 900,
                  letterSpacing: '0.01em',
                  color: company.accentTextOnLight,
                  lineHeight: 1.18
                }}
              >
                {company.name}
              </div>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#334155',
                  marginTop: '5px',
                  ...TABULAR
                }}
              >
                WhatsApp: {formatPhoneDisplay(company.phone)}
              </div>
            </div>
          </div>

          {/* Centered Slogan Strip */}
          <div
            style={{
              borderTop: `1.5px solid ${company.borderColor}`,
              borderBottom: `1.5px solid ${company.borderColor}`,
              backgroundColor: company.softBg,
              padding: '5px 12px',
              textAlign: 'center',
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: company.accentTextOnLight
            }}
          >
            {company.slogan}
          </div>
        </div>

        {/* 2. CLIENT DATA CARD (with conditional NIT/CC & Phone — 0px wasted if empty) */}
        <div
          data-pdf-block="true"
          style={{
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${company.borderColor}`,
            borderRadius: '10px',
            padding: isSingleItem ? '12px 16px' : '10px 14px',
            display: 'flex',
            alignItems: 'stretch',
            gap: '16px'
          }}
        >
          {/* Left Column */}
          <div
            style={{
              flex: '1 1 50%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '8px',
              paddingRight: '14px',
              borderRight: `2px solid ${company.primaryColor}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <SolidCircleIcon
                type="user"
                bgColor={company.primaryColor}
                iconColor={company.textOnPrimary}
                size={30}
              />
              <div>
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', lineHeight: 1.15 }}>
                  Cliente:
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0F172A', lineHeight: 1.2 }}>
                  {quote.clientName?.trim() || 'Por definir'}
                </div>
              </div>
            </div>

            {clientNit && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <SolidCircleIcon
                  type="id"
                  bgColor={company.primaryColor}
                  iconColor={company.textOnPrimary}
                  size={30}
                />
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', lineHeight: 1.15 }}>
                    NIT / CC:
                  </div>
                  <div
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 800,
                      color: '#0F172A',
                      lineHeight: 1.2,
                      ...TABULAR
                    }}
                  >
                    {clientNit}
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <SolidCircleIcon
                type="map"
                bgColor={company.primaryColor}
                iconColor={company.textOnPrimary}
                size={30}
              />
              <div>
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', lineHeight: 1.15 }}>
                  Ciudad / Destino:
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 900, color: '#0F172A', lineHeight: 1.2 }}>
                  {quote.clientCity?.trim() || 'Barranquilla'}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div
            style={{
              flex: '1 1 50%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <SolidCircleIcon
                type="calendar"
                bgColor={company.primaryColor}
                iconColor={company.textOnPrimary}
                size={30}
              />
              <div>
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', lineHeight: 1.15 }}>
                  Fecha:
                </div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                  {formatSpanishDate(quote.date)}
                </div>
              </div>
            </div>

            {clientPhone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <SolidCircleIcon
                  type="phone"
                  bgColor={company.primaryColor}
                  iconColor={company.textOnPrimary}
                  size={30}
                />
                <div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', lineHeight: 1.15 }}>
                    Teléfono / Contacto:
                  </div>
                  <div
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 800,
                      color: '#0F172A',
                      lineHeight: 1.2,
                      ...TABULAR
                    }}
                  >
                    {formatPhoneDisplay(clientPhone)}
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <SolidCircleIcon
                type="file"
                bgColor={company.primaryColor}
                iconColor={company.textOnPrimary}
                size={30}
              />
              <div>
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748B', lineHeight: 1.15 }}>
                  Asunto:
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
                  {quote.subject?.trim() || 'Suministro de mallas y gaviones'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. BOLD GREETING */}
        <div data-pdf-block="true">
          <div
            style={{
              fontSize: isSingleItem ? '16px' : '15px',
              fontWeight: 900,
              color: company.accentTextOnLight,
              lineHeight: 1.25,
              marginBottom: '2px'
            }}
          >
            Estimado {quote.clientName?.trim() || 'Cliente'}:
          </div>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#1E3A5F', lineHeight: 1.38 }}>
            Atendiendo su solicitud, nos permitimos presentar la siguiente cotización, de acuerdo
            con las condiciones y especificaciones indicadas.
          </div>
        </div>

        {/* 4. ITEMS TABLE (Tabular accounting numbers, adaptive proportions) */}
        <div
          style={{
            border: `1.5px solid ${company.borderColor}`,
            borderRadius: '8px',
            overflow: 'hidden'
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              tableLayout: 'fixed'
            }}
          >
            <thead>
              <tr
                data-pdf-block="true"
                style={{ backgroundColor: company.primaryColor, color: company.textOnPrimary }}
              >
                <th
                  style={{
                    width: '36px',
                    padding: '8px 4px',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    textAlign: 'center',
                    borderRight: '1px solid rgba(255,255,255,0.22)'
                  }}
                >
                  ÍTEM
                </th>
                <th
                  style={{
                    width: photoColWidth,
                    padding: '8px 6px',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    textAlign: 'center',
                    borderRight: '1px solid rgba(255,255,255,0.22)'
                  }}
                >
                  PRODUCTO
                </th>
                <th
                  style={{
                    padding: '8px 10px',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    textAlign: 'left',
                    borderRight: '1px solid rgba(255,255,255,0.22)'
                  }}
                >
                  DESCRIPCIÓN
                </th>
                <th
                  style={{
                    width: '52px',
                    padding: '8px 4px',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    textAlign: 'center',
                    borderRight: '1px solid rgba(255,255,255,0.22)'
                  }}
                >
                  UNIDAD
                </th>
                <th
                  style={{
                    width: '56px',
                    padding: '8px 4px',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    textAlign: 'center',
                    borderRight: '1px solid rgba(255,255,255,0.22)'
                  }}
                >
                  CANT.
                </th>
                <th
                  style={{
                    width: '96px',
                    padding: '8px 8px',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    textAlign: 'right',
                    borderRight: '1px solid rgba(255,255,255,0.22)'
                  }}
                >
                  V. UNITARIO
                </th>
                <th
                  style={{
                    width: '108px',
                    padding: '8px 10px',
                    fontSize: '9.5px',
                    fontWeight: 900,
                    textAlign: 'right'
                  }}
                >
                  VALOR TOTAL
                </th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, idx) => {
                const cat = getCategoryById(item.categoryId);
                const metrics = computeItemMetrics(item);
                const title = buildItemTitle(item);
                const bullets = buildItemBullets(item);

                const photoSrc =
                  item.customPhoto ||
                  resolveAsset(cat.assetKey) ||
                  buildDefaultProductIllustration(item.categoryId, company.primaryColor);

                const unitDisplay =
                  cat.calcType === 'custom' ? item.unit || 'Unidad' : cat.unit;

                const cellVPad = isSingleItem ? '14px' : compactMode ? '6px' : '9px';

                return (
                  <tr
                    key={item.id || idx}
                    data-pdf-block="true"
                    style={{
                      backgroundColor: idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF',
                      borderTop: `1px solid ${company.borderColor}`
                    }}
                  >
                    <td
                      style={{
                        padding: `${cellVPad} 4px`,
                        fontSize: isSingleItem ? '16px' : '14.5px',
                        fontWeight: 900,
                        color: company.accentTextOnLight,
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        borderRight: `1px solid ${company.borderColor}`,
                        ...TABULAR
                      }}
                    >
                      {idx + 1}
                    </td>

                    <td
                      style={{
                        padding: isSingleItem ? '12px 8px' : compactMode ? '5px' : '8px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        borderRight: `1px solid ${company.borderColor}`
                      }}
                    >
                      <div
                        style={{
                          width: photoBoxW,
                          height: photoBoxH,
                          margin: '0 auto',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: `1.5px solid ${company.borderColor}`,
                          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.12)',
                          backgroundColor: '#FFFFFF'
                        }}
                      >
                        <img
                          src={photoSrc}
                          alt={title}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block'
                          }}
                        />
                      </div>
                    </td>

                    <td
                      style={{
                        padding: `${cellVPad} 10px`,
                        verticalAlign: 'middle',
                        borderRight: `1px solid ${company.borderColor}`
                      }}
                    >
                      <div
                        style={{
                          fontSize: isSingleItem ? '13px' : '12px',
                          fontWeight: 900,
                          color: '#0F172A',
                          lineHeight: 1.24,
                          marginBottom: isSingleItem ? '7px' : '4px'
                        }}
                      >
                        {title}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: isSingleItem ? '4.5px' : '2.5px'
                        }}
                      >
                        {bullets.map((b, bIdx) => (
                          <div
                            key={bIdx}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '6px',
                              fontSize: isSingleItem ? '11px' : '10.2px',
                              fontWeight: 600,
                              color: '#1E293B',
                              lineHeight: 1.3
                            }}
                          >
                            <SolidCheckIcon
                              bgColor={company.primaryColor}
                              checkColor={company.textOnPrimary}
                              size={isSingleItem ? 14 : 13}
                            />
                            <span>{b}</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td
                      style={{
                        padding: `${cellVPad} 4px`,
                        fontSize: isSingleItem ? '12.5px' : '11.8px',
                        fontWeight: 700,
                        color: '#0F172A',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        borderRight: `1px solid ${company.borderColor}`
                      }}
                    >
                      {unitDisplay}
                    </td>

                    <td
                      style={{
                        padding: `${cellVPad} 4px`,
                        fontSize: isSingleItem ? '13px' : '12.2px',
                        fontWeight: 800,
                        color: '#0F172A',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        borderRight: `1px solid ${company.borderColor}`,
                        ...TABULAR
                      }}
                    >
                      {formatNumberCO(metrics.qty, 2)}
                    </td>

                    <td
                      style={{
                        padding: `${cellVPad} 8px`,
                        fontSize: isSingleItem ? '12.5px' : '11.8px',
                        fontWeight: 700,
                        color: '#0F172A',
                        textAlign: 'right',
                        verticalAlign: 'middle',
                        whiteSpace: 'nowrap',
                        borderRight: `1px solid ${company.borderColor}`,
                        ...TABULAR
                      }}
                    >
                      {formatCOP(metrics.unitPrice)}
                    </td>

                    <td
                      style={{
                        padding: `${cellVPad} 10px`,
                        fontSize: isSingleItem ? '13.2px' : '12.2px',
                        fontWeight: 900,
                        color: company.accentTextOnLight,
                        textAlign: 'right',
                        verticalAlign: 'middle',
                        whiteSpace: 'nowrap',
                        ...TABULAR
                      }}
                    >
                      {formatCOP(metrics.lineTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 5. FULL-WIDTH TOTAL COTIZADO BANNER (Supports optional Commercial Discount + Tabular COP) */}
        <div
          data-pdf-block="true"
          style={{
            backgroundColor: company.softBg,
            border: `1.5px solid ${company.borderColor}`,
            borderRadius: '10px',
            padding: isSingleItem ? '9px 10px 9px 16px' : '6px 8px 6px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            {totals.discountAmount > 0 ? (
              <>
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                    Subtotal
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', ...TABULAR }}>
                    {formatCOP(totals.grossSubtotal)}
                  </div>
                </div>
                <div style={{ width: '1px', height: '24px', backgroundColor: company.borderColor }} />
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 800, color: '#B91C1C', textTransform: 'uppercase' }}>
                    Dcto. ({formatNumberCO(totals.discountPercent, 2)}%)
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#B91C1C', ...TABULAR }}>
                    - {formatCOP(totals.discountAmount)}
                  </div>
                </div>
                <div style={{ width: '1px', height: '24px', backgroundColor: company.borderColor }} />
                <div>
                  <div style={{ fontSize: '9px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                    IVA (19%)
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A', ...TABULAR }}>
                    {formatCOP(totals.iva)}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                    Subtotal
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A', ...TABULAR }}>
                    {formatCOP(totals.subtotal)}
                  </div>
                </div>
                <div style={{ width: '1px', height: '24px', backgroundColor: company.borderColor }} />
                <div>
                  <div style={{ fontSize: '9.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                    IVA (19%)
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#0F172A', ...TABULAR }}>
                    {formatCOP(totals.iva)}
                  </div>
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontSize: '13.5px',
                  fontWeight: 900,
                  color: '#0F172A',
                  letterSpacing: '0.02em',
                  lineHeight: 1.1
                }}
              >
                TOTAL COTIZADO
              </div>
              <div style={{ fontSize: '9.8px', fontWeight: 700, color: '#475569' }}>
                (IVA del 19% incluido)
              </div>
            </div>

            <div
              style={{
                backgroundColor: company.primaryColor,
                color: company.textOnPrimary,
                fontSize: '18.5px',
                fontWeight: 900,
                letterSpacing: '0.01em',
                padding: '6px 20px 11px 20px',
                borderRadius: '999px',
                whiteSpace: 'nowrap',
                lineHeight: 1.15,
                ...TABULAR
              }}
            >
              {formatCOPFull(totals.total)}
            </div>
          </div>
        </div>

        {/* OPTIONAL PUNCTUAL OBSERVATION / NOTE */}
        {observations && (
          <div
            data-pdf-block="true"
            style={{
              backgroundColor: '#FAFBFD',
              border: `1px solid ${company.borderColor}`,
              borderLeft: `4px solid ${company.primaryColor}`,
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '10.8px',
              lineHeight: 1.35,
              color: '#1E293B'
            }}
          >
            <strong style={{ color: company.accentTextOnLight, fontWeight: 900 }}>
              Observaciones:{' '}
            </strong>
            <span>{observations}</span>
          </div>
        )}

        {/* 6. TWO-COLUMN BLOCK: CONDICIONES COMERCIALES + 30-YEAR LAUREL BADGE */}
        <div
          data-pdf-block="true"
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: '14px',
            minHeight: isSingleItem ? '148px' : undefined
          }}
        >
          {/* Left: Condiciones Comerciales */}
          <div
            style={{
              flex: '1 1 54%',
              border: `1.5px solid ${company.borderColor}`,
              borderRadius: '10px',
              backgroundColor: '#FFFFFF',
              padding: isSingleItem ? '0 14px 12px 14px' : '0 14px 10px 14px',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ marginTop: '-1px', marginBottom: isSingleItem ? '10px' : '8px' }}>
              <span
                style={{
                  display: 'inline-block',
                  backgroundColor: company.primaryColor,
                  color: company.textOnPrimary,
                  fontSize: '10.5px',
                  fontWeight: 900,
                  letterSpacing: '0.05em',
                  padding: '3px 14px 7px 14px',
                  borderRadius: '0 0 10px 10px'
                }}
              >
                CONDICIONES COMERCIALES
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                flex: 1,
                gap: isSingleItem ? '6px' : '4.5px'
              }}
            >
              {conditionBullets.map((c, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '7px',
                    fontSize: '10.8px',
                    lineHeight: 1.3,
                    color: '#1E293B'
                  }}
                >
                  <SolidCheckIcon
                    bgColor={company.primaryColor}
                    checkColor={company.textOnPrimary}
                  />
                  <div>
                    <strong style={{ color: '#0F172A' }}>{c.label}:</strong> {c.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 30-Year Prestige Laurel Badge */}
          <div
            style={{
              flex: '1 1 46%',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: '0 3px 10px rgba(15, 23, 42, 0.14)',
              display: 'flex',
              alignItems: 'stretch'
            }}
          >
            <svg
              viewBox="0 0 340 152"
              xmlns="http://www.w3.org/2000/svg"
              style={{ width: '100%', height: '100%', display: 'block' }}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={`badgeGrad_${company.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={company.primaryColor} />
                  <stop offset="100%" stopColor={company.secondaryColor} />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width="340" height="152" rx="10" fill={`url(#badgeGrad_${company.id})`} />
              <rect
                x="8"
                y="8"
                width="324"
                height="136"
                rx="11"
                fill="none"
                stroke={company.textOnPrimary}
                strokeWidth="2.2"
                strokeOpacity="0.9"
              />

              {/* Left Laurel Wreath */}
              <g fill={company.textOnPrimary} opacity="0.96">
                <path d="M126 84 C112 72, 108 50, 118 28" fill="none" stroke={company.textOnPrimary} strokeWidth="2.2" strokeLinecap="round" />
                <ellipse cx="115" cy="34" rx="6.5" ry="3" transform="rotate(-38 115 34)" />
                <ellipse cx="122" cy="39" rx="6" ry="2.8" transform="rotate(24 122 39)" />
                <ellipse cx="109" cy="46" rx="6.8" ry="3" transform="rotate(-24 109 46)" />
                <ellipse cx="118" cy="51" rx="6.2" ry="2.8" transform="rotate(32 118 51)" />
                <ellipse cx="107" cy="59" rx="6.8" ry="3" transform="rotate(-12 107 59)" />
                <ellipse cx="117" cy="64" rx="6.2" ry="2.8" transform="rotate(38 117 64)" />
                <ellipse cx="110" cy="72" rx="6.8" ry="3" transform="rotate(8 110 72)" />
                <ellipse cx="121" cy="76" rx="6.2" ry="2.8" transform="rotate(48 121 76)" />
                <ellipse cx="117" cy="83" rx="6.5" ry="2.9" transform="rotate(24 117 83)" />
              </g>

              {/* Right Laurel Wreath */}
              <g fill={company.textOnPrimary} opacity="0.96" transform="translate(340, 0) scale(-1, 1)">
                <path d="M126 84 C112 72, 108 50, 118 28" fill="none" stroke={company.textOnPrimary} strokeWidth="2.2" strokeLinecap="round" />
                <ellipse cx="115" cy="34" rx="6.5" ry="3" transform="rotate(-38 115 34)" />
                <ellipse cx="122" cy="39" rx="6" ry="2.8" transform="rotate(24 122 39)" />
                <ellipse cx="109" cy="46" rx="6.8" ry="3" transform="rotate(-24 109 46)" />
                <ellipse cx="118" cy="51" rx="6.2" ry="2.8" transform="rotate(32 118 51)" />
                <ellipse cx="107" cy="59" rx="6.8" ry="3" transform="rotate(-12 107 59)" />
                <ellipse cx="117" cy="64" rx="6.2" ry="2.8" transform="rotate(38 117 64)" />
                <ellipse cx="110" cy="72" rx="6.8" ry="3" transform="rotate(8 110 72)" />
                <ellipse cx="121" cy="76" rx="6.2" ry="2.8" transform="rotate(48 121 76)" />
                <ellipse cx="117" cy="83" rx="6.5" ry="2.9" transform="rotate(24 117 83)" />
              </g>

              <text
                x="170"
                y="74"
                textAnchor="middle"
                fill={company.textOnPrimary}
                fontFamily="Inter, 'Segoe UI', Roboto, Arial, sans-serif"
                fontSize="50"
                fontWeight="900"
                letterSpacing="-1"
              >
                30
              </text>
              <text
                x="170"
                y="108"
                textAnchor="middle"
                fill={company.textOnPrimary}
                fontFamily="Inter, 'Segoe UI', Roboto, Arial, sans-serif"
                fontSize="14.5"
                fontWeight="700"
                letterSpacing="0.3"
              >
                30 años respaldando la
              </text>
              <text
                x="170"
                y="128"
                textAnchor="middle"
                fill={company.textOnPrimary}
                fontFamily="Inter, 'Segoe UI', Roboto, Arial, sans-serif"
                fontSize="14.5"
                fontWeight="700"
                letterSpacing="0.3"
              >
                industria colombiana.
              </text>
            </svg>
          </div>
        </div>

        {/* 7. BOTTOM 3 HORIZONTAL CARDS */}
        <div
          data-pdf-block="true"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.15fr 1fr',
            gap: '10px',
            marginTop: 'auto',
            paddingTop: '2px'
          }}
        >
          {/* Card 1: Bancolombia */}
          <div
            style={{
              border: `1.5px solid ${company.borderColor}`,
              borderRadius: '10px',
              padding: '10px 12px',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <SolidCircleIcon
              type="bank"
              bgColor={company.primaryColor}
              iconColor={company.textOnPrimary}
              size={42}
            />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '8.5px',
                  fontWeight: 900,
                  color: '#0F172A',
                  lineHeight: 1.2,
                  marginBottom: '2px'
                }}
              >
                PARA PAGOS, FAVOR CONSIGNAR EN:
              </div>
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: 900,
                  color: company.accentTextOnLight,
                  lineHeight: 1.2
                }}
              >
                BANCOLOMBIA
              </div>
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#334155', lineHeight: 1.25 }}>
                Cuenta de Ahorros
              </div>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 900,
                  color: '#0F172A',
                  letterSpacing: '0.03em',
                  marginTop: '1px',
                  ...TABULAR
                }}
              >
                {company.bankAccountNumber}
              </div>
            </div>
          </div>

          {/* Card 2: Cordialmente / Firma */}
          <div
            style={{
              border: `1.5px solid ${company.borderColor}`,
              borderRadius: '10px',
              padding: '8px 12px',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              textAlign: 'center'
            }}
          >
            <div
              style={{
                fontSize: '9.5px',
                fontWeight: 900,
                letterSpacing: '0.05em',
                color: '#334155',
                alignSelf: 'flex-start'
              }}
            >
              CORDIALMENTE,
            </div>

            <div
              style={{
                height: isSingleItem ? '62px' : '56px',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {sigSrc ? (
                <img
                  src={sigSrc}
                  alt={`Firma ${advisor.name}`}
                  style={{
                    maxHeight: isSingleItem ? '60px' : '54px',
                    maxWidth: '195px',
                    objectFit: 'contain',
                    display: 'block'
                  }}
                />
              ) : (
                <div
                  style={{
                    fontStyle: 'italic',
                    fontSize: '16px',
                    color: '#64748B',
                    fontFamily: 'Georgia, serif'
                  }}
                >
                  {advisor.name}
                </div>
              )}
            </div>

            <div style={{ width: '100%' }}>
              <div
                style={{
                  fontSize: '11.5px',
                  fontWeight: 900,
                  color: '#0F172A',
                  textTransform: 'uppercase',
                  lineHeight: 1.2
                }}
              >
                {advisor.name}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 900,
                  color: company.accentTextOnLight,
                  marginTop: '1px',
                  ...TABULAR
                }}
              >
                Cel. {formatPhoneDisplay(company.phone)}
              </div>
            </div>
          </div>

          {/* Card 3: Trust Seal */}
          <div
            style={{
              border: `1.5px solid ${company.borderColor}`,
              borderRadius: '10px',
              padding: '10px 12px',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <SolidCircleIcon
              type="truck"
              bgColor={company.primaryColor}
              iconColor={company.textOnPrimary}
              size={42}
            />
            <div
              style={{
                fontSize: '10.8px',
                fontWeight: 800,
                color: '#0F172A',
                lineHeight: 1.32
              }}
            >
              Suministro confiable, calidad garantizada y compromiso con el cliente.
            </div>
          </div>
        </div>

        {/* 8. ROUNDED CORPORATE FOOTER BAR */}
        <div
          data-pdf-block="true"
          style={{
            backgroundColor: company.primaryColor,
            color: company.textOnPrimary,
            borderRadius: '10px',
            padding: '9px 18px',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '11px',
            fontWeight: 700
          }}
        >
          {footerItems.map((item, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <div
                  style={{
                    width: '1px',
                    height: '16px',
                    backgroundColor: company.textOnPrimary,
                    opacity: 0.35
                  }}
                />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', ...TABULAR }}>
                <FooterIcon type={item.icon} color={company.textOnPrimary} />
                <span>{item.text}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Bottom Decorative Twisted Wire-Mesh Band */}
      <div
        data-pdf-block="true"
        style={{
          width: '100%',
          height: '44px',
          overflow: 'hidden',
          background: `linear-gradient(180deg, #FFFFFF 0%, ${company.softBg} 100%)`
        }}
      >
        <svg
          width="816"
          height="44"
          viewBox="0 0 816 44"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'block', width: '100%', height: '44px' }}
        >
          <g
            fill="none"
            stroke={company.accentTextOnLight}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.82"
          >
            {Array.from({ length: 35 }).map((_, col) => {
              const x = col * 24;
              return (
                <g key={col}>
                  <path d={`M ${x} 11 L ${x + 12} 2 L ${x + 24} 11 L ${x + 12} 20 Z`} />
                  <ellipse cx={x + 12} cy="2" rx="1.6" ry="2.2" fill="#FFFFFF" />
                  <ellipse cx={x} cy="11" rx="1.6" ry="2.6" fill="#FFFFFF" />
                  <path d={`M ${x} 33 L ${x + 12} 24 L ${x + 24} 33 L ${x + 12} 42 Z`} />
                  <ellipse cx={x + 12} cy="22" rx="1.6" ry="2.6" fill="#FFFFFF" />
                  <ellipse cx={x} cy="33" rx="1.6" ry="2.6" fill="#FFFFFF" />
                  <ellipse cx={x + 12} cy="42" rx="1.6" ry="2.2" fill="#FFFFFF" />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
});

export default QuotePdfTemplate;
