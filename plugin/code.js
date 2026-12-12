/* Built by A11yGuard build.mjs — Do not edit directly */
(function () {
  var A11Y_CONFIG = {
  "productName": "A11yGuard — WCAG 2.2 & ADA Accessibility Auditor",
  "version": "1.0.0",
  "priceUsd": 29,
  "gumroadProductId": "RXi4MQFsh9nQSrcFa4so8A==",
  "gumroadCheckoutUrl": "https://edisonlight744.gumroad.com/l/omiuh",
  "figmaCommunityUrl": "https://www.figma.com/community",
  "supportEmail": "edisons200518@gmail.com"
};

  var A11yWcag = (function () {
/**
 * A11yGuard — Core WCAG 2.2 & ADA Accessibility Engine
 * Pure, zero-dependency module shared between tests, Figma plugin build, and web app.
 */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function rgb01To255(rgb) {
  return {
    r: Math.round(clamp(rgb.r, 0, 1) * 255),
    g: Math.round(clamp(rgb.g, 0, 1) * 255),
    b: Math.round(clamp(rgb.b, 0, 1) * 255)
  };
}

function rgb255To01(rgb) {
  return {
    r: clamp(rgb.r, 0, 255) / 255,
    g: clamp(rgb.g, 0, 255) / 255,
    b: clamp(rgb.b, 0, 255) / 255
  };
}

function rgbToHex(rgb) {
  const { r, g, b } = rgb01To255(rgb);
  const toHex = (n) => n.toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex) {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return rgb255To01({
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  });
}

function compositeOver(fg, bg, alpha = 1) {
  const a = clamp(alpha, 0, 1);
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a)
  };
}

function relativeLuminance(rgb) {
  const toLinear = (c) => {
    const v = clamp(c, 0, 1);
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const R = toLinear(rgb.r);
  const G = toLinear(rgb.g);
  const B = toLinear(rgb.b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function contrastRatio(fg, bg) {
  const L1 = relativeLuminance(fg);
  const L2 = relativeLuminance(bg);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function isLargeText(fontSizePx, fontWeight = 400) {
  const size = Number(fontSizePx) || 0;
  const weight = Number(fontWeight) || 400;
  return size >= 24 || (size >= 18.66 && weight >= 700);
}

function evaluateContrast(fg, bg, options = {}) {
  const {
    kind = 'text', // 'text' | 'ui'
    fontSizePx = 16,
    fontWeight = 400,
    fgAlpha = 1
  } = options;

  const effectiveFg = fgAlpha < 1 ? compositeOver(fg, bg, fgAlpha) : fg;
  const ratio = contrastRatio(effectiveFg, bg);

  if (kind === 'ui') {
    const aaMin = 3.0;
    return {
      ratio: Number(ratio.toFixed(2)),
      aaMin,
      aaaMin: 4.5,
      passAA: ratio >= aaMin,
      passAAA: ratio >= 4.5,
      criterion: 'WCAG 2.2 SC 1.4.11 (Non-text Contrast)',
      severity: ratio < aaMin ? 'critical' : 'pass'
    };
  }

  const large = isLargeText(fontSizePx, fontWeight);
  const aaMin = large ? 3.0 : 4.5;
  const aaaMin = large ? 4.5 : 7.0;

  return {
    ratio: Number(ratio.toFixed(2)),
    largeText: large,
    aaMin,
    aaaMin,
    passAA: ratio >= aaMin,
    passAAA: ratio >= aaaMin,
    criterion: ratio < aaMin
      ? 'WCAG 2.2 SC 1.4.3 (Contrast Minimum AA)'
      : 'WCAG 2.2 SC 1.4.6 (Contrast Enhanced AAA)',
    severity: ratio < aaMin ? 'critical' : ratio < aaaMin ? 'warning' : 'pass'
  };
}

function rgbToHsl(rgb) {
  const r = clamp(rgb.r, 0, 1);
  const g = clamp(rgb.g, 0, 1);
  const b = clamp(rgb.b, 0, 1);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h, s, l };
}

function hslToRgb(hsl) {
  const { h, s, l } = hsl;
  if (s === 0) {
    return { r: l, g: l, b: l };
  }
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3),
    g: hue2rgb(p, q, h),
    b: hue2rgb(p, q, h - 1 / 3)
  };
}

/**
 * Finds the nearest brand-preserving color (same hue & saturation, adjusted lightness)
 * that meets or exceeds targetRatio against bgRgb.
 */
function findAccessibleColor(fgRgb, bgRgb, targetRatio = 4.5) {
  const currentRatio = contrastRatio(fgRgb, bgRgb);
  if (currentRatio >= targetRatio) {
    return {
      rgb: fgRgb,
      hex: rgbToHex(fgRgb),
      ratio: Number(currentRatio.toFixed(2)),
      changed: false
    };
  }

  const baseHsl = rgbToHsl(fgRgb);
  const candidates = [];

  // Search darker branch [0, baseHsl.l]
  if (contrastRatio(hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: 0 }), bgRgb) >= targetRatio) {
    let lo = 0;
    let hi = baseHsl.l;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const c = hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: mid });
      if (contrastRatio(c, bgRgb) >= targetRatio) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    const rgb = hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: lo });
    candidates.push({ rgb, delta: Math.abs(baseHsl.l - lo) });
  }

  // Search lighter branch [baseHsl.l, 1]
  if (contrastRatio(hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: 1 }), bgRgb) >= targetRatio) {
    let lo = baseHsl.l;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const c = hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: mid });
      if (contrastRatio(c, bgRgb) >= targetRatio) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    const rgb = hslToRgb({ h: baseHsl.h, s: baseHsl.s, l: hi });
    candidates.push({ rgb, delta: Math.abs(hi - baseHsl.l) });
  }

  // Fallback to pure black or white if target ratio cannot be reached at current saturation
  if (candidates.length === 0) {
    const black = { r: 0, g: 0, b: 0 };
    const white = { r: 1, g: 1, b: 1 };
    const best = contrastRatio(black, bgRgb) >= contrastRatio(white, bgRgb) ? black : white;
    return {
      rgb: best,
      hex: rgbToHex(best),
      ratio: Number(contrastRatio(best, bgRgb).toFixed(2)),
      changed: true
    };
  }

  candidates.sort((a, b) => a.delta - b.delta);
  const chosen = candidates[0].rgb;
  // Quantize to 8-bit hex and verify ratio doesn't dip below target due to rounding
  let chosenRgb = hexToRgb(rgbToHex(chosen));
  let chosenRatio = contrastRatio(chosenRgb, bgRgb);
  if (chosenRatio < targetRatio) {
    const bgLum = relativeLuminance(bgRgb);
    const step = bgLum > 0.5 ? -0.01 : 0.01;
    let l = rgbToHsl(chosenRgb).l;
    for (let i = 0; i < 20 && chosenRatio < targetRatio; i++) {
      l = clamp(l + step, 0, 1);
      chosenRgb = hexToRgb(rgbToHex(hslToRgb({ h: baseHsl.h, s: baseHsl.s, l })));
      chosenRatio = contrastRatio(chosenRgb, bgRgb);
    }
  }

  return {
    rgb: chosenRgb,
    hex: rgbToHex(chosenRgb),
    ratio: Number(chosenRatio.toFixed(2)),
    changed: true
  };
}

function evaluateTargetSize(width, height) {
  const w = Math.round(Number(width) || 0);
  const h = Math.round(Number(height) || 0);
  const minSide = Math.min(w, h);

  if (minSide < 24) {
    return {
      width: w,
      height: h,
      passAA: false,
      passMobile: false,
      criterion: 'WCAG 2.2 SC 2.5.8 (Target Size Minimum 24x24px)',
      severity: 'critical',
      message: `Interactive target is ${w}x${h}px (below WCAG 2.2 AA minimum 24x24px).`
    };
  }
  if (minSide < 44) {
    return {
      width: w,
      height: h,
      passAA: true,
      passMobile: false,
      criterion: 'Apple HIG / WCAG AAA Touch Target (44x44px)',
      severity: 'warning',
      message: `Target is ${w}x${h}px — passes WCAG AA (24px) but below 44x44px mobile touch guideline.`
    };
  }
  return {
    width: w,
    height: h,
    passAA: true,
    passMobile: true,
    criterion: 'WCAG 2.2 SC 2.5.8 (Target Size)',
    severity: 'pass',
    message: `Target size ${w}x${h}px meets touch standards.`
  };
}

function evaluateTypography(fontSizePx, lineHeightPx) {
  const issues = [];
  const size = Number(fontSizePx) || 0;
  const lh = Number(lineHeightPx) || 0;

  if (size > 0 && size < 12) {
    issues.push({
      criterion: 'Readability Best Practice (Minimum Font Size)',
      severity: 'warning',
      message: `Text size ${size.toFixed(1)}px is below 12px and may be hard to read on mobile or low-vision screens.`
    });
  }
  if (size > 0 && lh > 0 && lh / size < 1.2) {
    issues.push({
      criterion: 'WCAG 2.2 SC 1.4.12 (Text Spacing / Line Height)',
      severity: 'warning',
      message: `Line height ${(lh / size).toFixed(2)}x (${lh.toFixed(1)}px) is tight; aim for at least 1.4x-1.5x for body copy.`
    });
  }
  return issues;
}

function isLikelyInteractiveName(name = '') {
  return /\b(btn|button|cta|icon|link|tab|toggle|switch|checkbox|radio|input|field|chip|close|menu|back|submit|action|fab)\b/i.test(
    String(name)
  );
}

function computeScore(issues, totalChecks) {
  const checks = Math.max(1, Number(totalChecks) || 1);
  const criticalCount = issues.filter((i) => i.severity === 'critical').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  const penalty = (criticalCount * 12 + warningCount * 3) / Math.max(1, checks / 4);
  const score = Math.round(clamp(100 - penalty, 0, 100));

  let grade = 'F';
  if (score >= 95 && criticalCount === 0) grade = 'A+';
  else if (score >= 90 && criticalCount === 0) grade = 'A';
  else if (score >= 80) grade = 'B';
  else if (score >= 65) grade = 'C';
  else if (score >= 50) grade = 'D';

  return {
    score,
    grade,
    criticalCount,
    warningCount,
    passedChecks: Math.max(0, checks - criticalCount - warningCount),
    totalChecks: checks
  };
}

    return { clamp, rgb01To255, rgb255To01, rgbToHex, hexToRgb, compositeOver, relativeLuminance, contrastRatio, isLargeText, evaluateContrast, rgbToHsl, hslToRgb, findAccessibleColor, evaluateTargetSize, evaluateTypography, isLikelyInteractiveName, computeScore };
  })();

  var A11yReport = (function () {
/**
 * A11yGuard — Client-Ready WCAG 2.2 / ADA Audit Report Generator (HTML/PDF & CSV)
 */

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeCsv(str) {
  const s = String(str == null ? '' : str);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function generateAuditCsv(report) {
  const headers = [
    'Severity',
    'Category',
    'Criterion',
    'Layer Name',
    'Path',
    'Current Ratio',
    'Required Ratio',
    'Foreground Hex',
    'Background Hex',
    'Suggested Fix Hex',
    'Details'
  ];
  const rows = [headers.join(',')];
  for (const issue of report.issues || []) {
    rows.push(
      [
        issue.severity,
        issue.category,
        issue.criterion,
        issue.nodeName,
        issue.path || '',
        issue.ratio != null ? `${issue.ratio}:1` : '',
        issue.requiredRatio != null ? `${issue.requiredRatio}:1` : '',
        issue.fgHex || '',
        issue.bgHex || '',
        issue.suggestedHex || '',
        issue.message || ''
      ]
        .map(escapeCsv)
        .join(',')
    );
  }
  return rows.join('\n');
}

function generateAuditHtmlReport(report) {
  const summary = report.summary || {
    score: 100,
    grade: 'A+',
    criticalCount: 0,
    warningCount: 0,
    passedChecks: 0,
    totalChecks: 0
  };
  const generatedAt = report.generatedAt || new Date().toISOString().slice(0, 10);
  const scopeLabel = report.scopeLabel || 'Selected Frame';
  const fileName = report.fileName || 'Figma Design File';

  const rowsHtml = (report.issues || [])
    .map((issue) => {
      const badgeColor =
        issue.severity === 'critical'
          ? '#dc2626'
          : issue.severity === 'warning'
            ? '#d97706'
            : '#16a34a';
      const swatchHtml =
        issue.fgHex && issue.bgHex
          ? `<div class="swatches">
              <span class="chip" style="background:${escapeHtml(issue.bgHex)};color:${escapeHtml(issue.fgHex)}">Aa ${escapeHtml(issue.fgHex)}</span>
              ${
                issue.suggestedHex
                  ? `<span class="arrow">-></span>
                     <span class="chip pass" style="background:${escapeHtml(issue.bgHex)};color:${escapeHtml(issue.suggestedHex)}">Aa ${escapeHtml(issue.suggestedHex)}</span>`
                  : ''
              }
            </div>`
          : '—';

      return `<tr>
        <td><span class="badge" style="background:${badgeColor}">${escapeHtml(issue.severity.toUpperCase())}</span></td>
        <td><strong>${escapeHtml(issue.nodeName)}</strong><div class="path">${escapeHtml(issue.path || '')}</div></td>
        <td>${escapeHtml(issue.criterion)}</td>
        <td>${issue.ratio != null ? `<strong>${escapeHtml(issue.ratio)}:1</strong><div class="path">Min ${escapeHtml(issue.requiredRatio)}:1</div>` : '—'}</td>
        <td>${swatchHtml}</td>
        <td>${escapeHtml(issue.message || '')}</td>
      </tr>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>WCAG 2.2 Accessibility Audit — ${escapeHtml(fileName)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px; }
  .sheet { max-width: 1080px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 32px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06); }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px; }
  .brand { font-size: 13px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #2563eb; }
  h1 { margin: 6px 0 4px; font-size: 24px; }
  .meta { color: #475569; font-size: 13px; }
  .score-box { text-align: center; background: #0f172a; color: #ffffff; border-radius: 12px; padding: 14px 22px; min-width: 130px; }
  .score-num { font-size: 32px; font-weight: 800; line-height: 1; }
  .score-sub { font-size: 12px; opacity: 0.8; margin-top: 4px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 26px; }
  .kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
  .kpi-label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; }
  .kpi-val { font-size: 24px; font-weight: 800; margin-top: 4px; }
  .crit { color: #dc2626; }
  .warn { color: #d97706; }
  .ok { color: #16a34a; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; background: #f1f5f9; color: #334155; padding: 10px 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #cbd5e1; }
  td { padding: 12px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  .badge { display: inline-block; color: #fff; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 999px; }
  .path { font-size: 11px; color: #64748b; margin-top: 3px; }
  .swatches { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .chip { display: inline-block; padding: 3px 7px; border-radius: 6px; border: 1px solid rgba(15,23,42,0.18); font-family: monospace; font-size: 11px; font-weight: 700; }
  .arrow { color: #64748b; font-weight: 700; }
  .footer { margin-top: 28px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 14px; display: flex; justify-content: space-between; }
  @media print { body { background: #fff; padding: 0; } .sheet { border: none; box-shadow: none; padding: 12px; } .no-print { display: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">A11yGuard · WCAG 2.2 &amp; ADA Audit Report</div>
        <h1>${escapeHtml(fileName)}</h1>
        <div class="meta">Scope: ${escapeHtml(scopeLabel)} · Generated: ${escapeHtml(generatedAt)}</div>
      </div>
      <div class="score-box">
        <div class="score-num">${summary.score}/100</div>
        <div class="score-sub">Grade ${escapeHtml(summary.grade)}</div>
      </div>
    </div>

    <div class="grid">
      <div class="kpi"><div class="kpi-label">Total Checks</div><div class="kpi-val">${summary.totalChecks}</div></div>
      <div class="kpi"><div class="kpi-label">Critical (AA Fail)</div><div class="kpi-val crit">${summary.criticalCount}</div></div>
      <div class="kpi"><div class="kpi-label">Warnings (AAA / UX)</div><div class="kpi-val warn">${summary.warningCount}</div></div>
      <div class="kpi"><div class="kpi-label">Passed</div><div class="kpi-val ok">${summary.passedChecks}</div></div>
    </div>

    ${
      (report.issues || []).length === 0
        ? '<p style="padding:20px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;color:#166534;font-weight:600;">All audited layers passed WCAG 2.2 AA contrast, target-size, and readability checks.</p>'
        : `<table>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Layer</th>
                <th>WCAG Criterion</th>
                <th>Contrast</th>
                <th>Current -> Suggested Fix</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>`
    }

    <div class="footer">
      <span>Generated with A11yGuard Pro for Figma · Automated WCAG 2.2 AA/AAA Design Audit</span>
      <span>Note: Automated checks cover visual contrast, target sizes, and typography; pair with manual keyboard/screen-reader testing for full ADA compliance.</span>
    </div>
  </div>
</body>
</html>`;
}

    return { generateAuditCsv, generateAuditHtmlReport };
  })();

/* global figma, __html__, A11yWcag, A11yReport, A11Y_CONFIG */

var FREE_FIX_LIMIT = 3;
var STORAGE_PRO_KEY = 'a11yguard_pro_license_v1';
var STORAGE_FREE_FIXES_KEY = 'a11yguard_free_fixes_used_v1';
var ANNOTATION_GROUP_NAME = 'A11yGuard Audit Annotations';

var state = {
  isPro: false,
  licenseKey: '',
  freeFixesUsed: 0,
  targetLevel: 'AA',
  lastReport: null
};

figma.showUI(__html__, { width: 420, height: 640, themeColors: true });

function getSolidPaintColor(fills) {
  if (!Array.isArray(fills)) return null;
  for (var i = fills.length - 1; i >= 0; i--) {
    var paint = fills[i];
    if (paint && paint.visible !== false && paint.type === 'SOLID' && paint.color) {
      var opacity = typeof paint.opacity === 'number' ? paint.opacity : 1;
      if (opacity > 0.01) {
        return { color: paint.color, opacity: opacity };
      }
    }
  }
  return null;
}

function getPageDefaultBg() {
  var bg = getSolidPaintColor(figma.currentPage.backgrounds);
  if (bg) return bg.color;
  return { r: 1, g: 1, b: 1 };
}

function resolveEffectiveBackground(node) {
  var chain = [];
  var current = node.parent;
  while (current && current.type !== 'PAGE' && current.type !== 'DOCUMENT') {
    if ('fills' in current) {
      var solid = getSolidPaintColor(current.fills);
      if (solid) {
        var nodeOpacity = typeof current.opacity === 'number' ? current.opacity : 1;
        chain.push({ color: solid.color, alpha: solid.opacity * nodeOpacity });
      }
    }
    current = current.parent;
  }

  var base = getPageDefaultBg();
  for (var i = chain.length - 1; i >= 0; i--) {
    base = A11yWcag.compositeOver(chain[i].color, base, chain[i].alpha);
  }
  return base;
}

function getNodePath(node) {
  var parts = [];
  var current = node.parent;
  while (current && current.type !== 'PAGE' && current.type !== 'DOCUMENT') {
    parts.unshift(current.name);
    current = current.parent;
  }
  return parts.join(' / ');
}

function getTextFontWeight(textNode) {
  try {
    if (textNode.fontWeight && typeof textNode.fontWeight === 'number') {
      return textNode.fontWeight;
    }
    if (textNode.fontName && typeof textNode.fontName === 'object' && textNode.fontName.style) {
      var style = String(textNode.fontName.style).toLowerCase();
      if (style.indexOf('black') !== -1) return 900;
      if (style.indexOf('extrabold') !== -1) return 800;
      if (style.indexOf('bold') !== -1) return 700;
      if (style.indexOf('semibold') !== -1 || style.indexOf('demibold') !== -1) return 600;
      if (style.indexOf('medium') !== -1) return 500;
    }
  } catch (e) {
    // ignore mixed fontWeight
  }
  return 400;
}

function getTextFontSize(textNode) {
  try {
    if (typeof textNode.fontSize === 'number') return textNode.fontSize;
    if (textNode.characters && textNode.characters.length > 0) {
      var rangeSize = textNode.getRangeFontSize(0, 1);
      if (typeof rangeSize === 'number') return rangeSize;
    }
  } catch (e) {
    // ignore
  }
  return 16;
}

function getLineHeightPx(textNode, fontSize) {
  try {
    var lh = textNode.lineHeight;
    if (lh && typeof lh === 'object') {
      if (lh.unit === 'PIXELS') return lh.value;
      if (lh.unit === 'PERCENT') return (fontSize * lh.value) / 100;
    }
  } catch (e) {
    // ignore mixed line height
  }
  return 0;
}

function scanNodes(roots, scopeLabel, targetLevel) {
  var issues = [];
  var totalChecks = 0;
  var visited = 0;
  var MAX_NODES = 2500;

  function walk(node) {
    if (!node || visited >= MAX_NODES) return;
    if (node.visible === false) return;
    if (node.name === ANNOTATION_GROUP_NAME) return;
    visited++;

    if (node.type === 'TEXT') {
      var textFill = getSolidPaintColor(node.fills);
      if (textFill) {
        totalChecks++;
        var bg = resolveEffectiveBackground(node);
        var fontSize = getTextFontSize(node);
        var fontWeight = getTextFontWeight(node);
        var nodeOpacity = typeof node.opacity === 'number' ? node.opacity : 1;
        var fgAlpha = textFill.opacity * nodeOpacity;
        var evalRes = A11yWcag.evaluateContrast(textFill.color, bg, {
          kind: 'text',
          fontSizePx: fontSize,
          fontWeight: fontWeight,
          fgAlpha: fgAlpha
        });

        var required = targetLevel === 'AAA' ? evalRes.aaaMin : evalRes.aaMin;
        var passesSelected = targetLevel === 'AAA' ? evalRes.passAAA : evalRes.passAA;

        if (!passesSelected) {
          var fix = A11yWcag.findAccessibleColor(textFill.color, bg, required);
          issues.push({
            id: 'contrast:' + node.id,
            nodeId: node.id,
            nodeName: node.name || 'Text Layer',
            path: getNodePath(node),
            category: 'contrast',
            severity: evalRes.passAA ? 'warning' : 'critical',
            criterion: evalRes.criterion,
            ratio: evalRes.ratio,
            requiredRatio: required,
            fgHex: A11yWcag.rgbToHex(textFill.color),
            bgHex: A11yWcag.rgbToHex(bg),
            suggestedHex: fix.hex,
            suggestedRatio: fix.ratio,
            fixable: true,
            message:
              'Text contrast is ' +
              evalRes.ratio +
              ':1 (requires ' +
              required +
              ':1 for ' +
              (evalRes.largeText ? 'large' : 'normal') +
              ' text at ' +
              targetLevel +
              ').'
          });
        }

        // Typography readability check
        var lhPx = getLineHeightPx(node, fontSize);
        var typeIssues = A11yWcag.evaluateTypography(fontSize, lhPx);
        totalChecks++;
        for (var t = 0; t < typeIssues.length; t++) {
          issues.push({
            id: 'type:' + node.id + ':' + t,
            nodeId: node.id,
            nodeName: node.name || 'Text Layer',
            path: getNodePath(node),
            category: 'typography',
            severity: typeIssues[t].severity,
            criterion: typeIssues[t].criterion,
            fixable: false,
            message: typeIssues[t].message
          });
        }
      }
    }

    // Interactive target size & non-text UI contrast check
    var isComponentLike =
      node.type === 'INSTANCE' ||
      node.type === 'COMPONENT' ||
      node.type === 'FRAME' ||
      node.type === 'RECTANGLE' ||
      node.type === 'VECTOR';

    if (isComponentLike && A11yWcag.isLikelyInteractiveName(node.name)) {
      if (typeof node.width === 'number' && typeof node.height === 'number') {
        totalChecks++;
        var sizeRes = A11yWcag.evaluateTargetSize(node.width, node.height);
        if (sizeRes.severity !== 'pass') {
          issues.push({
            id: 'size:' + node.id,
            nodeId: node.id,
            nodeName: node.name,
            path: getNodePath(node),
            category: 'target-size',
            severity: sizeRes.severity,
            criterion: sizeRes.criterion,
            fixable: false,
            message: sizeRes.message
          });
        }
      }

      if ('fills' in node && node.type !== 'FRAME') {
        var uiFill = getSolidPaintColor(node.fills);
        if (uiFill) {
          totalChecks++;
          var uiBg = resolveEffectiveBackground(node);
          var uiOpacity = typeof node.opacity === 'number' ? node.opacity : 1;
          var uiEval = A11yWcag.evaluateContrast(uiFill.color, uiBg, {
            kind: 'ui',
            fgAlpha: uiFill.opacity * uiOpacity
          });
          if (!uiEval.passAA) {
            var uiFix = A11yWcag.findAccessibleColor(uiFill.color, uiBg, 3.0);
            issues.push({
              id: 'ui-contrast:' + node.id,
              nodeId: node.id,
              nodeName: node.name,
              path: getNodePath(node),
              category: 'contrast',
              severity: 'critical',
              criterion: uiEval.criterion,
              ratio: uiEval.ratio,
              requiredRatio: 3.0,
              fgHex: A11yWcag.rgbToHex(uiFill.color),
              bgHex: A11yWcag.rgbToHex(uiBg),
              suggestedHex: uiFix.hex,
              suggestedRatio: uiFix.ratio,
              fixable: true,
              message:
                'UI component contrast is ' +
                uiEval.ratio +
                ':1 (requires at least 3.0:1 against background).'
            });
          }
        }
      }
    }

    if ('children' in node && Array.isArray(node.children)) {
      for (var c = 0; c < node.children.length; c++) {
        walk(node.children[c]);
      }
    }
  }

  for (var r = 0; r < roots.length; r++) {
    walk(roots[r]);
  }

  // Sort critical first, then warnings
  issues.sort(function (a, b) {
    if (a.severity === b.severity) return 0;
    return a.severity === 'critical' ? -1 : 1;
  });

  var summary = A11yWcag.computeScore(issues, totalChecks);
  return {
    fileName: figma.root.name || 'Figma File',
    pageName: figma.currentPage.name || 'Page 1',
    scopeLabel: scopeLabel,
    targetLevel: targetLevel,
    generatedAt: new Date().toISOString().slice(0, 10),
    nodesScanned: visited,
    summary: summary,
    issues: issues
  };
}

function applyColorFixToNode(nodeId, suggestedHex) {
  var node = figma.getNodeById(nodeId);
  if (!node || !('fills' in node) || !Array.isArray(node.fills)) return false;
  var newRgb = A11yWcag.hexToRgb(suggestedHex);
  var clonedFills = [];
  var updated = false;

  for (var i = 0; i < node.fills.length; i++) {
    var paint = node.fills[i];
    if (!updated && paint && paint.visible !== false && paint.type === 'SOLID') {
      clonedFills.push({
        type: 'SOLID',
        color: { r: newRgb.r, g: newRgb.g, b: newRgb.b },
        opacity: 1,
        visible: true
      });
      updated = true;
    } else {
      clonedFills.push(paint);
    }
  }

  if (updated) {
    node.fills = clonedFills;
    if (typeof node.opacity === 'number' && node.opacity < 1) {
      node.opacity = 1;
    }
  }
  return updated;
}

function clearAnnotations() {
  var existing = figma.currentPage.findAll(function (n) {
    return n.name === ANNOTATION_GROUP_NAME;
  });
  for (var i = 0; i < existing.length; i++) {
    existing[i].remove();
  }
  return existing.length;
}

async function drawAnnotations(issues) {
  clearAnnotations();
  if (!issues || issues.length === 0) return 0;

  var fontLoaded = { family: 'Inter', style: 'Bold' };
  try {
    await figma.loadFontAsync(fontLoaded);
  } catch (e) {
    fontLoaded = { family: 'Roboto', style: 'Bold' };
    try {
      await figma.loadFontAsync(fontLoaded);
    } catch (e2) {
      return 0;
    }
  }

  var created = [];
  var limit = Math.min(issues.length, 40);
  for (var i = 0; i < limit; i++) {
    var issue = issues[i];
    var target = figma.getNodeById(issue.nodeId);
    if (!target || !target.absoluteBoundingBox) continue;

    var box = target.absoluteBoundingBox;
    var badge = figma.createFrame();
    badge.name = 'A11y #' + (i + 1) + ' — ' + issue.nodeName;
    badge.layoutMode = 'HORIZONTAL';
    badge.primaryAxisSizingMode = 'AUTO';
    badge.counterAxisSizingMode = 'AUTO';
    badge.paddingLeft = 8;
    badge.paddingRight = 8;
    badge.paddingTop = 4;
    badge.paddingBottom = 4;
    badge.cornerRadius = 6;
    badge.fills = [
      {
        type: 'SOLID',
        color: issue.severity === 'critical'
          ? { r: 0.86, g: 0.15, b: 0.15 }
          : { r: 0.85, g: 0.47, b: 0.02 }
      }
    ];

    var label = figma.createText();
    label.fontName = fontLoaded;
    label.fontSize = 11;
    label.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
    label.characters =
      issue.ratio != null
        ? 'WCAG ' + issue.ratio + ':1 -> ' + (issue.suggestedHex || 'Fix')
        : issue.category.toUpperCase() + ': ' + issue.severity.toUpperCase();

    badge.appendChild(label);
    badge.x = box.x;
    badge.y = box.y - 26;
    figma.currentPage.appendChild(badge);
    created.push(badge);
  }

  if (created.length > 0) {
    var group = figma.group(created, figma.currentPage);
    group.name = ANNOTATION_GROUP_NAME;
  }
  return created.length;
}

function sendState() {
  figma.ui.postMessage({
    type: 'init-state',
    state: {
      isPro: state.isPro,
      licenseKeyMasked: state.licenseKey ? state.licenseKey.slice(0, 6) + '...' : '',
      freeFixesUsed: state.freeFixesUsed,
      freeFixLimit: FREE_FIX_LIMIT,
      targetLevel: state.targetLevel,
      config: A11Y_CONFIG
    }
  });
}

async function init() {
  try {
    var savedLicense = await figma.clientStorage.getAsync(STORAGE_PRO_KEY);
    if (savedLicense && savedLicense.key) {
      state.isPro = true;
      state.licenseKey = savedLicense.key;
    }
    var savedFixes = await figma.clientStorage.getAsync(STORAGE_FREE_FIXES_KEY);
    if (typeof savedFixes === 'number') {
      state.freeFixesUsed = savedFixes;
    }
  } catch (e) {
    // ignore storage read error
  }
  sendState();
}

figma.ui.onmessage = async function (msg) {
  if (!msg || !msg.type) return;

  if (msg.type === 'set-target-level') {
    state.targetLevel = msg.level === 'AAA' ? 'AAA' : 'AA';
    sendState();
    return;
  }

  if (msg.type === 'scan-selection') {
    var selection = figma.currentPage.selection;
    if (!selection || selection.length === 0) {
      figma.ui.postMessage({
        type: 'toast',
        level: 'warn',
        text: 'Select a frame or layer in Figma first, or use Scan Full Page (Pro).'
      });
      return;
    }
    var roots = state.isPro ? selection : [selection[0]];
    var truncatedNote =
      !state.isPro && selection.length > 1
        ? ' (Free scans 1 frame; Pro scans all ' + selection.length + ' selected frames)'
        : '';
    var report = scanNodes(
      roots,
      roots.length === 1 ? 'Frame: ' + roots[0].name + truncatedNote : roots.length + ' Selected Frames',
      state.targetLevel
    );
    state.lastReport = report;
    figma.ui.postMessage({ type: 'scan-result', report: report });
    return;
  }

  if (msg.type === 'scan-page') {
    var pageRoots = figma.currentPage.children.filter(function (n) {
      return n.visible !== false && n.name !== ANNOTATION_GROUP_NAME;
    });
    if (!state.isPro) {
      figma.ui.postMessage({
        type: 'pro-required',
        feature: 'Full Page Audit',
        detail:
          'This page has ' +
          pageRoots.length +
          ' top-level layers. Unlock A11yGuard Pro ($' +
          A11Y_CONFIG.priceUsd +
          ' one-time) to audit entire pages, batch-fix contrast, and export client PDF reports.'
      });
      return;
    }
    var pageReport = scanNodes(pageRoots, 'Full Page: ' + figma.currentPage.name, state.targetLevel);
    state.lastReport = pageReport;
    figma.ui.postMessage({ type: 'scan-result', report: pageReport });
    return;
  }

  if (msg.type === 'focus-node') {
    var targetNode = figma.getNodeById(msg.nodeId);
    if (targetNode) {
      figma.currentPage.selection = [targetNode];
      figma.viewport.scrollAndZoomIntoView([targetNode]);
    }
    return;
  }

  if (msg.type === 'fix-issue') {
    if (!state.isPro && state.freeFixesUsed >= FREE_FIX_LIMIT) {
      figma.ui.postMessage({
        type: 'pro-required',
        feature: 'Unlimited 1-Click Auto-Fix',
        detail:
          'You have used all ' +
          FREE_FIX_LIMIT +
          ' free auto-fixes. Unlock A11yGuard Pro ($' +
          A11Y_CONFIG.priceUsd +
          ' one-time) for unlimited fixes and Fix-All.'
      });
      return;
    }

    var ok = applyColorFixToNode(msg.nodeId, msg.suggestedHex);
    if (ok) {
      if (!state.isPro) {
        state.freeFixesUsed += 1;
        await figma.clientStorage.setAsync(STORAGE_FREE_FIXES_KEY, state.freeFixesUsed);
      }
      sendState();
      figma.ui.postMessage({
        type: 'issue-fixed',
        issueId: msg.issueId,
        suggestedHex: msg.suggestedHex
      });
      figma.notify('Fixed contrast to ' + msg.suggestedHex + ' (Ctrl+Z to undo)');
    } else {
      figma.ui.postMessage({
        type: 'toast',
        level: 'warn',
        text: 'Could not modify this layer (it may be locked or use a gradient fill).'
      });
    }
    return;
  }

  if (msg.type === 'fix-all') {
    if (!state.isPro) {
      figma.ui.postMessage({
        type: 'pro-required',
        feature: 'Batch Fix All Contrast',
        detail:
          'Batch Fix All fixes every failing text and UI color in one click while keeping your brand hue. Available in A11yGuard Pro ($' +
          A11Y_CONFIG.priceUsd +
          ' one-time).'
      });
      return;
    }
    if (!state.lastReport) return;
    var count = 0;
    for (var i = 0; i < state.lastReport.issues.length; i++) {
      var iss = state.lastReport.issues[i];
      if (iss.fixable && iss.suggestedHex) {
        if (applyColorFixToNode(iss.nodeId, iss.suggestedHex)) count++;
      }
    }
    figma.notify('Auto-fixed ' + count + ' contrast issues (Ctrl+Z to undo)');
    figma.ui.postMessage({ type: 'fix-all-done', fixedCount: count });
    return;
  }

  if (msg.type === 'annotate-canvas') {
    if (!state.isPro) {
      figma.ui.postMessage({
        type: 'pro-required',
        feature: 'Canvas Audit Badges',
        detail:
          'Drop removable red/amber WCAG callout tags directly on your canvas for developer handoff. Included in A11yGuard Pro ($' +
          A11Y_CONFIG.priceUsd +
          ' one-time).'
      });
      return;
    }
    if (!state.lastReport) return;
    var drawn = await drawAnnotations(state.lastReport.issues);
    figma.notify('Added ' + drawn + ' WCAG badges to canvas');
    return;
  }

  if (msg.type === 'clear-annotations') {
    var removed = clearAnnotations();
    figma.notify(removed > 0 ? 'Cleared A11yGuard badges' : 'No audit badges found');
    return;
  }

  if (msg.type === 'export-report') {
    if (!state.isPro) {
      figma.ui.postMessage({
        type: 'pro-required',
        feature: 'Client PDF / HTML & CSV Reports',
        detail:
          'Export client-ready WCAG 2.2 compliance reports (HTML/PDF & CSV) with Accessibility Score and hex fixes. Included in A11yGuard Pro ($' +
          A11Y_CONFIG.priceUsd +
          ' one-time).'
      });
      return;
    }
    if (!state.lastReport) return;
    if (msg.format === 'csv') {
      var csv = A11yReport.generateAuditCsv(state.lastReport);
      figma.ui.postMessage({
        type: 'download-file',
        filename: 'a11yguard-audit-' + state.lastReport.generatedAt + '.csv',
        mime: 'text/csv;charset=utf-8',
        content: csv
      });
    } else {
      var html = A11yReport.generateAuditHtmlReport(state.lastReport);
      figma.ui.postMessage({
        type: 'download-file',
        filename: 'a11yguard-report-' + state.lastReport.generatedAt + '.html',
        mime: 'text/html;charset=utf-8',
        content: html
      });
    }
    return;
  }

  if (msg.type === 'save-license') {
    state.isPro = true;
    state.licenseKey = String(msg.key || '');
    await figma.clientStorage.setAsync(STORAGE_PRO_KEY, {
      key: state.licenseKey,
      activatedAt: new Date().toISOString()
    });
    sendState();
    figma.notify('A11yGuard Pro unlocked! Thank you.');
    return;
  }

  if (msg.type === 'clear-license') {
    state.isPro = false;
    state.licenseKey = '';
    await figma.clientStorage.deleteAsync(STORAGE_PRO_KEY);
    sendState();
    figma.notify('License removed from this device.');
  }
};

init();

})();
