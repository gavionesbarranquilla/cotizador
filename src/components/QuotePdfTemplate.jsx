import React, { forwardRef } from 'react';
import { getAdvisorById, getCategoryById, getCompanyById } from '../data/catalog';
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
} from '../utils/formatters';
import { buildDefaultProductIllustration } from '../utils/imageHelpers';

function CheckIcon({ color }) {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, marginTop: '2px' }}
    >
      <circle cx="8" cy="8" r="7" fill={color} fillOpacity="0.14" />
      <path
        d="M4.5 8.2L6.9 10.6L11.6 5.6"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClientFieldIcon({ type, color }) {
  if (type === 'user') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" />
        <path
          d="M4 20C4 16.6863 7.13401 14 12 14C16.866 14 20 16.6863 20 20"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === 'map') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <path
          d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z"
          stroke={color}
          strokeWidth="2"
        />
        <circle cx="12" cy="10" r="2.5" stroke={color} strokeWidth="2" />
      </svg>
    );
  }
  if (type === 'calendar') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <rect x="3" y="5" width="18" height="16" rx="2" stroke={color} strokeWidth="2" />
        <path d="M8 3V7M16 3V7M3 10H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <path
        d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M14 2V8H20M8 13H16M8 17H13" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function BankIcon({ color }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 10H21L12 4L3 10Z" stroke={color} strokeWidth="1.9" strokeLinejoin="round" />
      <path
        d="M5 10V18M9.5 10V18M14.5 10V18M19 10V18M3 18H21M2 21H22"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TruckIcon({ color }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M2 6H14V16H2V6Z"
        stroke={color}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M14 9H18.5L22 12.5V16H14V9Z"
        stroke={color}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="17.5" r="2.2" fill="#FFFFFF" stroke={color} strokeWidth="1.9" />
      <circle cx="17.5" cy="17.5" r="2.2" fill="#FFFFFF" stroke={color} strokeWidth="1.9" />
    </svg>
  );
}

function PhoneFooterIcon({ color }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <path
        d="M22 16.92V19.92C22 20.97 21.15 21.82 20.1 21.82C10.56 21.24 2.76 13.44 2.18 3.9C2.18 2.85 3.03 2 4.08 2H7.08C8.01 2 8.8 2.67 8.95 3.59L9.45 6.67C9.57 7.42 9.21 8.17 8.56 8.56L6.86 9.57C8.26 12.37 10.63 14.74 13.43 16.14L14.44 14.44C14.83 13.79 15.58 13.43 16.33 13.55L19.41 14.05C20.33 14.2 21 14.99 21 15.92L22 16.92Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const QuotePdfTemplate = forwardRef(function QuotePdfTemplate(
  { quote, assetsMap = {}, publicAssetsMap = {}, companyExtras = {} },
  ref
) {
  const company = getCompanyById(quote.companyId);
  const advisor = getAdvisorById(quote.advisorId);
  const totals = computeQuoteTotals(quote.items || []);
  const extras = companyExtras[company.id] || {};

  const resolveAsset = (key) => {
    if (!key) return null;
    return assetsMap[key]?.dataUrl || publicAssetsMap[key] || null;
  };

  const logoSrc = resolveAsset(company.logoAssetKey);
  const sigSrc = resolveAsset(advisor.signatureAssetKey);

  const items = quote.items || [];
  const compactMode = items.length >= 4;

  const cond = quote.conditions || {};
  const conditionBullets = [
    { label: 'Forma de pago', value: cond.paymentTerms || '70% de anticipo y 30% de saldo contra entrega.' },
    { label: 'Tiempo de entrega', value: cond.deliveryTime || 'A convenir' },
    { label: 'Flete / transporte', value: cond.freight || 'No incluido' },
    { label: 'Validez de la oferta', value: cond.validity || '15 días calendario' },
    { label: 'Garantía', value: cond.warranty || '1 año' }
  ];

  const footerParts = [
    { label: 'Tel / WhatsApp', value: formatPhoneDisplay(company.phone) },
    extras.email?.trim() ? { label: 'Correo', value: extras.email.trim() } : null,
    extras.address?.trim() ? { label: 'Dirección', value: extras.address.trim() } : null,
    extras.website?.trim() ? { label: 'Web', value: extras.website.trim() } : null
  ].filter(Boolean);

  return (
    <div
      ref={ref}
      id="quote-pdf-sheet"
      style={{
        width: '816px',
        minHeight: '1056px',
        backgroundColor: '#FFFFFF',
        color: '#1E293B',
        fontFamily: "'Inter', 'Segoe UI', Roboto, Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top Corporate Accent Strip */}
      <div style={{ height: '8px', backgroundColor: company.primaryColor, width: '100%' }} />

      {/* Main Content Wrapper */}
      <div
        style={{
          flex: 1,
          padding: compactMode ? '18px 34px 14px 34px' : '24px 36px 18px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: compactMode ? '11px' : '15px',
          boxSizing: 'border-box'
        }}
      >
        {/* 1. HEADER: Logo left + Title & Consecutive Pill right */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '20px',
              paddingBottom: '12px'
            }}
          >
            {/* Brand Logo + Company Name Lockup */}
            <div style={{ flex: '1 1 56%', display: 'flex', alignItems: 'center', gap: '15px' }}>
              {logoSrc ? (
                <>
                  <img
                    src={logoSrc}
                    alt={company.name}
                    style={{
                      height: '86px',
                      maxWidth: '210px',
                      width: 'auto',
                      objectFit: 'contain',
                      borderRadius: '10px',
                      display: 'block',
                      flexShrink: 0
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontSize: '18px',
                        fontWeight: 900,
                        letterSpacing: '0.02em',
                        color: company.accentTextOnLight,
                        lineHeight: 1.15
                      }}
                    >
                      {company.name}
                    </div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: '#64748B',
                        marginTop: '4px'
                      }}
                    >
                      Tel / WhatsApp: {formatPhoneDisplay(company.phone)}
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '10px',
                      backgroundColor: company.primaryColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M3 7L8 3L13 7L18 3L21 7M3 13L8 9L13 13L18 9L21 13M3 19L8 15L13 19L18 15L21 19"
                        stroke={company.textOnPrimary}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '18px',
                        fontWeight: 800,
                        letterSpacing: '0.02em',
                        color: company.accentTextOnLight,
                        lineHeight: 1.15
                      }}
                    >
                      {company.name}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#64748B',
                        marginTop: '2px'
                      }}
                    >
                      Tel / WhatsApp: {formatPhoneDisplay(company.phone)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: COTIZACIÓN + Pill (explicit marginBottom for crisp html2canvas spacing) */}
            <div
              style={{
                flex: '0 0 auto',
                textAlign: 'right'
              }}
            >
              <div
                style={{
                  fontSize: '27px',
                  fontWeight: 900,
                  letterSpacing: '0.06em',
                  color: company.accentTextOnLight,
                  lineHeight: 1.15,
                  marginBottom: '10px',
                  display: 'block'
                }}
              >
                COTIZACIÓN
              </div>
              <div
                style={{
                  backgroundColor: company.primaryColor,
                  color: company.textOnPrimary,
                  fontSize: '12.5px',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  lineHeight: 1.25,
                  padding: '6px 16px 7px 16px',
                  borderRadius: '999px',
                  display: 'inline-block',
                  whiteSpace: 'nowrap'
                }}
              >
                No. {quote.consecutive || '20261213-001'}
              </div>
            </div>
          </div>

          {/* Slogan Band */}
          <div
            style={{
              backgroundColor: company.softBg,
              borderLeft: `4px solid ${company.primaryColor}`,
              borderTop: `1px solid ${company.borderColor}`,
              borderRight: `1px solid ${company.borderColor}`,
              borderBottom: `1px solid ${company.borderColor}`,
              borderRadius: '6px',
              padding: '6px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 700,
                color: company.accentTextOnLight,
                letterSpacing: '0.02em'
              }}
            >
              {company.slogan}
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: '#475569'
              }}
            >
              {company.name}
            </span>
          </div>
        </div>

        {/* 2. CLIENT DATA BOX */}
        <div
          style={{
            backgroundColor: '#F8FAFC',
            border: `1px solid ${company.borderColor}`,
            borderRadius: '8px',
            padding: '11px 15px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            rowGap: '8px',
            columnGap: '20px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <ClientFieldIcon type="user" color={company.accentTextOnLight} />
            <div style={{ fontSize: '11.5px', lineHeight: 1.3 }}>
              <span style={{ color: '#64748B', fontWeight: 600 }}>Cliente: </span>
              <span style={{ color: '#0F172A', fontWeight: 700 }}>
                {quote.clientName?.trim() || 'Por definir'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <ClientFieldIcon type="map" color={company.accentTextOnLight} />
            <div style={{ fontSize: '11.5px', lineHeight: 1.3 }}>
              <span style={{ color: '#64748B', fontWeight: 600 }}>Ciudad / Destino: </span>
              <span style={{ color: '#0F172A', fontWeight: 700 }}>
                {quote.clientCity?.trim() || 'Barranquilla'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <ClientFieldIcon type="calendar" color={company.accentTextOnLight} />
            <div style={{ fontSize: '11.5px', lineHeight: 1.3 }}>
              <span style={{ color: '#64748B', fontWeight: 600 }}>Fecha: </span>
              <span style={{ color: '#0F172A', fontWeight: 700 }}>
                {formatSpanishDate(quote.date)}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <ClientFieldIcon type="file" color={company.accentTextOnLight} />
            <div style={{ fontSize: '11.5px', lineHeight: 1.3 }}>
              <span style={{ color: '#64748B', fontWeight: 600 }}>Asunto: </span>
              <span style={{ color: '#0F172A', fontWeight: 700 }}>
                {quote.subject?.trim() || 'Suministro de mallas y gaviones'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. GREETING */}
        <div style={{ fontSize: '11.5px', color: '#334155', lineHeight: 1.45 }}>
          Estimado{' '}
          <strong style={{ color: '#0F172A' }}>
            {quote.clientName?.trim() || 'Cliente'}
          </strong>
          : Atendiendo su solicitud, nos permitimos presentar la siguiente cotización, de acuerdo
          con las condiciones y especificaciones indicadas.
        </div>

        {/* 4. ITEMS TABLE */}
        <div
          style={{
            border: `1px solid ${company.borderColor}`,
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
              <tr style={{ backgroundColor: company.primaryColor, color: company.textOnPrimary }}>
                <th
                  style={{
                    width: '34px',
                    padding: '8px 4px',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textAlign: 'center',
                    letterSpacing: '0.03em'
                  }}
                >
                  ÍTEM
                </th>
                <th
                  style={{
                    width: '164px',
                    padding: '8px 6px',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textAlign: 'center',
                    letterSpacing: '0.03em'
                  }}
                >
                  PRODUCTO
                </th>
                <th
                  style={{
                    padding: '8px 10px',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textAlign: 'left',
                    letterSpacing: '0.03em'
                  }}
                >
                  DESCRIPCIÓN
                </th>
                <th
                  style={{
                    width: '50px',
                    padding: '8px 4px',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textAlign: 'center',
                    letterSpacing: '0.03em'
                  }}
                >
                  UNIDAD
                </th>
                <th
                  style={{
                    width: '50px',
                    padding: '8px 4px',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textAlign: 'center',
                    letterSpacing: '0.03em'
                  }}
                >
                  CANT.
                </th>
                <th
                  style={{
                    width: '92px',
                    padding: '8px 8px',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textAlign: 'right',
                    letterSpacing: '0.03em'
                  }}
                >
                  V. UNITARIO
                </th>
                <th
                  style={{
                    width: '102px',
                    padding: '8px 10px',
                    fontSize: '9.5px',
                    fontWeight: 800,
                    textAlign: 'right',
                    letterSpacing: '0.03em'
                  }}
                >
                  V. TOTAL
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

                return (
                  <tr
                    key={item.id || idx}
                    style={{
                      backgroundColor: idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF',
                      borderTop: '1px solid #E2E8F0'
                    }}
                  >
                    <td
                      style={{
                        padding: compactMode ? '7px 4px' : '10px 4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: company.accentTextOnLight,
                        textAlign: 'center',
                        verticalAlign: 'middle'
                      }}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </td>

                    <td
                      style={{
                        padding: compactMode ? '6px' : '8px',
                        textAlign: 'center',
                        verticalAlign: 'middle'
                      }}
                    >
                      <div
                        style={{
                          width: compactMode ? '136px' : '148px',
                          height: compactMode ? '90px' : '104px',
                          margin: '0 auto',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          border: `1.5px solid ${company.borderColor}`,
                          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.1)',
                          backgroundColor: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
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
                        padding: compactMode ? '7px 8px' : '9px 10px',
                        verticalAlign: 'middle'
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11.2px',
                          fontWeight: 800,
                          color: '#0F172A',
                          lineHeight: 1.25,
                          marginBottom: '4px'
                        }}
                      >
                        {title}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {bullets.map((b, bIdx) => (
                          <div
                            key={bIdx}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '5px',
                              fontSize: '10px',
                              color: '#334155',
                              lineHeight: 1.3
                            }}
                          >
                            <CheckIcon color={company.accentTextOnLight} />
                            <span>{b}</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td
                      style={{
                        padding: '8px 4px',
                        fontSize: '10.5px',
                        fontWeight: 600,
                        color: '#475569',
                        textAlign: 'center',
                        verticalAlign: 'middle'
                      }}
                    >
                      {unitDisplay}
                    </td>

                    <td
                      style={{
                        padding: '8px 4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#0F172A',
                        textAlign: 'center',
                        verticalAlign: 'middle'
                      }}
                    >
                      {formatNumberCO(metrics.qty, 2)}
                    </td>

                    <td
                      style={{
                        padding: '8px 8px',
                        fontSize: '10.8px',
                        fontWeight: 600,
                        color: '#334155',
                        textAlign: 'right',
                        verticalAlign: 'middle',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {formatCOP(metrics.unitPrice)}
                    </td>

                    <td
                      style={{
                        padding: '8px 10px',
                        fontSize: '11px',
                        fontWeight: 800,
                        color: '#0F172A',
                        textAlign: 'right',
                        verticalAlign: 'middle',
                        whiteSpace: 'nowrap'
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

        {/* 5. TOTALS + COMMERCIAL CONDITIONS */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '16px'
          }}
        >
          {/* Commercial Conditions Box */}
          <div
            style={{
              flex: '1 1 56%',
              backgroundColor: '#F8FAFC',
              border: `1px solid ${company.borderColor}`,
              borderRadius: '8px',
              padding: '10px 13px'
            }}
          >
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 800,
                letterSpacing: '0.04em',
                color: company.accentTextOnLight,
                marginBottom: '6px',
                borderBottom: `1px solid ${company.borderColor}`,
                paddingBottom: '4px'
              }}
            >
              CONDICIONES COMERCIALES
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {conditionBullets.map((c, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '6px',
                    fontSize: '10.3px',
                    lineHeight: 1.3,
                    color: '#334155'
                  }}
                >
                  <CheckIcon color={company.accentTextOnLight} />
                  <div>
                    <strong style={{ color: '#0F172A' }}>{c.label}:</strong> {c.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Box (Right-aligned) */}
          <div
            style={{
              flex: '0 0 285px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}
          >
            <div
              style={{
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '9px 14px',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11.5px',
                  color: '#475569'
                }}
              >
                <span style={{ fontWeight: 600 }}>Subtotal</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>
                  {formatCOP(totals.subtotal)}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11.5px',
                  color: '#475569',
                  borderTop: '1px dashed #E2E8F0',
                  paddingTop: '6px'
                }}
              >
                <span style={{ fontWeight: 600 }}>IVA (19%)</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>
                  {formatCOP(totals.iva)}
                </span>
              </div>
            </div>

            {/* Highlighted Total Box */}
            <div
              style={{
                backgroundColor: company.primaryColor,
                color: company.textOnPrimary,
                borderRadius: '8px',
                padding: '10px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}
            >
              <div
                style={{
                  fontSize: '9.5px',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  opacity: 0.9
                }}
              >
                TOTAL COTIZADO
              </div>
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 900,
                  letterSpacing: '0.01em',
                  textAlign: 'right'
                }}
              >
                {formatCOPFull(totals.total)}
              </div>
            </div>
          </div>
        </div>

        {/* 6. BOTTOM 3-CARD ROW */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.15fr 1fr',
            gap: '12px',
            marginTop: 'auto',
            paddingTop: '4px'
          }}
        >
          {/* Card 1: Datos Bancarios */}
          <div
            style={{
              border: `1px solid ${company.borderColor}`,
              borderRadius: '8px',
              padding: '11px 12px',
              backgroundColor: '#FAFBFD',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '5px'
            }}
          >
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '999px',
                backgroundColor: company.softBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <BankIcon color={company.accentTextOnLight} />
            </div>
            <div
              style={{
                fontSize: '9.5px',
                fontWeight: 800,
                letterSpacing: '0.05em',
                color: company.accentTextOnLight
              }}
            >
              DATOS BANCARIOS
            </div>
            <div style={{ fontSize: '10.3px', color: '#334155', lineHeight: 1.3 }}>
              {company.bankAccountType}
            </div>
            <div
              style={{
                fontSize: '12.5px',
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '0.03em'
              }}
            >
              {company.bankAccountNumber}
            </div>
          </div>

          {/* Card 2: Cordialmente / Firma */}
          <div
            style={{
              border: `1px solid ${company.borderColor}`,
              borderRadius: '8px',
              padding: '10px 14px',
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
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: company.accentTextOnLight
              }}
            >
              CORDIALMENTE
            </div>

            <div
              style={{
                height: '66px',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '4px 0'
              }}
            >
              {sigSrc ? (
                <img
                  src={sigSrc}
                  alt={`Firma ${advisor.name}`}
                  style={{
                    maxHeight: '64px',
                    maxWidth: '200px',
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

            <div
              style={{
                width: '85%',
                borderTop: `1.5px solid ${company.borderColor}`,
                paddingTop: '5px'
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A' }}>
                {advisor.name}
              </div>
              <div style={{ fontSize: '9.8px', color: '#64748B', fontWeight: 600 }}>
                {advisor.role} · Tel: {formatPhoneDisplay(company.phone)}
              </div>
            </div>
          </div>

          {/* Card 3: Truck / Trust Seal */}
          <div
            style={{
              border: `1px solid ${company.borderColor}`,
              borderRadius: '8px',
              padding: '11px 12px',
              backgroundColor: '#FAFBFD',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '6px'
            }}
          >
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '999px',
                backgroundColor: company.softBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <TruckIcon color={company.accentTextOnLight} />
            </div>
            <div
              style={{
                fontSize: '10.3px',
                fontWeight: 700,
                color: '#1E293B',
                lineHeight: 1.35
              }}
            >
              Suministro confiable, calidad garantizada y compromiso con el cliente.
            </div>
          </div>
        </div>
      </div>

      {/* 7. SOLID CORPORATE FOOTER */}
      <div
        style={{
          backgroundColor: company.primaryColor,
          color: company.textOnPrimary,
          padding: '11px 32px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '16px',
          fontSize: '10.5px',
          fontWeight: 700
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <PhoneFooterIcon color={company.textOnPrimary} />
          <span>
            {footerParts[0].label}: {footerParts[0].value}
          </span>
        </div>
        {footerParts.slice(1).map((part, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ opacity: 0.6 }}>|</span>
            <span>
              {part.label}: {part.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

export default QuotePdfTemplate;
