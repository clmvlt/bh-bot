const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const { AttachmentBuilder } = require('discord.js');

const CARD_WIDTH = 1060;
const CARD_HEIGHT = 195;
const CARD_MARGIN = 16;
const PADDING = 36;
const ICON_SIZE = 96;

// ─── Couleurs ──────────────────────────────────────────────────────────────
const COLORS = {
  bg: '#0a0a0a',
  cardBg: '#111111',
  cardBorder: '#1a1a1a',
  accent: '#22c55e',
  accentDim: 'rgba(34, 197, 94, 0.15)',
  accentGlow: 'rgba(34, 197, 94, 0.08)',
  red: '#ef4444',
  redDim: 'rgba(239, 68, 68, 0.15)',
  white: '#f0f0f0',
  textSecondary: '#71717a',
  textMuted: '#3f3f46',
  separator: '#1c1c1c',
  progressBg: '#1a1a1a',
  progressFill: '#22c55e'
};

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

async function loadServerIcon(iconBase64) {
  if (!iconBase64) return null;
  try {
    // Strip data URI prefix if present (e.g. "data:image/png;base64,...")
    const raw = iconBase64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(raw, 'base64');
    return await loadImage(buffer);
  } catch (err) {
    console.warn('[ServerImage] Impossible de charger l\'icône:', err.message);
    return null;
  }
}

function drawServerCard(ctx, server, x, y, iconImage) {
  // Card background
  drawRoundedRect(ctx, x, y, CARD_WIDTH, CARD_HEIGHT, 16);
  ctx.fillStyle = COLORS.cardBg;
  ctx.fill();

  // Subtle border
  ctx.strokeStyle = server.online ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.15)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Left accent bar
  const barGradient = ctx.createLinearGradient(x, y, x, y + CARD_HEIGHT);
  if (server.online) {
    barGradient.addColorStop(0, '#22c55e');
    barGradient.addColorStop(1, '#16a34a');
  } else {
    barGradient.addColorStop(0, '#ef4444');
    barGradient.addColorStop(1, '#b91c1c');
  }
  drawRoundedRect(ctx, x, y, 5, CARD_HEIGHT, 2);
  ctx.fillStyle = barGradient;
  ctx.fill();

  // ─── Icon / Logo ─────────────────────────────────────────────────────
  const contentX = x + 24;
  const iconY = y + (CARD_HEIGHT - ICON_SIZE) / 2;

  if (iconImage) {
    // Circular clip for icon
    ctx.save();
    ctx.beginPath();
    ctx.arc(contentX + ICON_SIZE / 2, iconY + ICON_SIZE / 2, ICON_SIZE / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(iconImage, contentX, iconY, ICON_SIZE, ICON_SIZE);
    ctx.restore();

    // Subtle ring around icon
    ctx.beginPath();
    ctx.arc(contentX + ICON_SIZE / 2, iconY + ICON_SIZE / 2, ICON_SIZE / 2 + 1, 0, Math.PI * 2);
    ctx.strokeStyle = server.online ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // Placeholder circle
    ctx.beginPath();
    ctx.arc(contentX + ICON_SIZE / 2, iconY + ICON_SIZE / 2, ICON_SIZE / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1a1a';
    ctx.fill();
    ctx.strokeStyle = COLORS.textMuted;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Initials
    ctx.fillStyle = COLORS.textSecondary;
    ctx.font = 'bold 32px Arial, sans-serif';
    const initials = server.name.substring(0, 2).toUpperCase();
    const initialsWidth = ctx.measureText(initials).width;
    ctx.fillText(initials, contentX + (ICON_SIZE - initialsWidth) / 2, iconY + ICON_SIZE / 2 + 11);
  }

  // ─── Text content ────────────────────────────────────────────────────
  const textX = contentX + ICON_SIZE + 24;
  const rightBoxWidth = 190;
  const textMaxWidth = CARD_WIDTH - ICON_SIZE - rightBoxWidth - 100;

  // Server name (use hostname if available, fallback to env key)
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 26px Arial, sans-serif';
  let displayName = (server.hostname || server.name).toUpperCase();
  while (ctx.measureText(displayName).width > textMaxWidth && displayName.length > 5) {
    displayName = displayName.substring(0, displayName.length - 4) + '...';
  }
  ctx.fillText(displayName, textX, y + 40);

  // Server description
  if (server.projectDescription) {
    ctx.font = '15px Arial, sans-serif';
    ctx.fillStyle = COLORS.textSecondary;
    let desc = server.projectDescription;
    while (ctx.measureText(desc).width > textMaxWidth && desc.length > 5) {
      desc = desc.substring(0, desc.length - 4) + '...';
    }
    ctx.fillText(desc, textX, y + 64);
  }

  // Status badge + connect code (row)
  const badgeY = y + 80;
  const badgeText = server.online ? 'EN LIGNE' : 'HORS LIGNE';
  ctx.font = 'bold 13px Arial, sans-serif';
  const badgeWidth = ctx.measureText(badgeText).width + 20;

  drawRoundedRect(ctx, textX, badgeY, badgeWidth, 24, 5);
  ctx.fillStyle = server.online ? COLORS.accentDim : COLORS.redDim;
  ctx.fill();

  ctx.fillStyle = server.online ? COLORS.accent : COLORS.red;
  ctx.fillText(badgeText, textX + 10, badgeY + 17);

  if (server.connectCode) {
    ctx.font = '15px Arial, sans-serif';
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText(`connect ${server.connectCode}`, textX + badgeWidth + 14, badgeY + 17);
  }

  // Bottom info line
  const infoY = y + 130;
  ctx.font = '14px Arial, sans-serif';

  if (server.online) {
    const infoParts = [];
    if (server.gameType) infoParts.push(server.gameType);
    if (server.mapName) infoParts.push(server.mapName);
    if (server.fxServerVersion) {
      const ver = server.fxServerVersion.split(' ')[1] || server.fxServerVersion;
      infoParts.push(`FX ${ver}`);
    }
    if (server.onesyncEnabled) infoParts.push('OneSync');
    if (server.enforcedGameBuild) infoParts.push(`Build ${server.enforcedGameBuild}`);

    if (infoParts.length > 0) {
      ctx.fillStyle = COLORS.textMuted;
      ctx.fillText(infoParts.join('  ·  '), textX, infoY);
    }

    // Hostname subtitle (if hostname differs from name)
    if (server.hostname && server.hostname.toUpperCase() !== server.name.toUpperCase()) {
      ctx.font = '13px Arial, sans-serif';
      ctx.fillStyle = COLORS.textMuted;
      ctx.fillText(server.name.toUpperCase(), textX, y + 152);
    }
  } else {
    ctx.fillStyle = COLORS.textMuted;
    ctx.fillText('Serveur actuellement indisponible', textX, infoY);
  }

  // ─── Right side: player count box ──────────────────────────────────
  const boxWidth = rightBoxWidth;
  const boxHeight = CARD_HEIGHT - 30;
  const boxX = x + CARD_WIDTH - boxWidth - 20;
  const boxY = y + 15;

  drawRoundedRect(ctx, boxX, boxY, boxWidth, boxHeight, 12);

  if (server.online) {
    ctx.fillStyle = COLORS.accentGlow;
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Player count
    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 36px Arial, sans-serif';
    const playerText = `${server.currentPlayers ?? 0}`;
    const playerTextWidth = ctx.measureText(playerText).width;
    ctx.fillText(playerText, boxX + (boxWidth - playerTextWidth) / 2, boxY + 44);

    // Max label
    ctx.fillStyle = COLORS.textSecondary;
    ctx.font = '15px Arial, sans-serif';
    const maxText = `/ ${server.maxPlayers ?? '?'} joueurs`;
    const maxWidth = ctx.measureText(maxText).width;
    ctx.fillText(maxText, boxX + (boxWidth - maxWidth) / 2, boxY + 66);

    // Progress bar
    const barPadding = 20;
    const barWidth = boxWidth - barPadding * 2;
    const barHeight = 8;
    const barX = boxX + barPadding;
    const pBarY = boxY + 82;
    const fillRatio = server.maxPlayers ? Math.min((server.currentPlayers ?? 0) / server.maxPlayers, 1) : 0;

    // Bar background
    drawRoundedRect(ctx, barX, pBarY, barWidth, barHeight, 4);
    ctx.fillStyle = COLORS.progressBg;
    ctx.fill();

    // Bar fill
    if (fillRatio > 0) {
      const fillWidth = Math.max(barWidth * fillRatio, 8);
      drawRoundedRect(ctx, barX, pBarY, fillWidth, barHeight, 4);
      const fillColor = fillRatio > 0.8 ? COLORS.red : fillRatio > 0.5 ? '#eab308' : COLORS.accent;
      ctx.fillStyle = fillColor;
      ctx.fill();
    }

    // Ping below bar
    if (server.responseTimeMs !== null && server.responseTimeMs !== undefined) {
      const pingColor = server.responseTimeMs < 50 ? COLORS.accent : server.responseTimeMs < 100 ? '#eab308' : COLORS.red;
      ctx.fillStyle = pingColor;
      ctx.font = '13px Arial, sans-serif';
      const pingText = `${server.responseTimeMs}ms`;
      const pingWidth = ctx.measureText(pingText).width;
      ctx.fillText(pingText, boxX + (boxWidth - pingWidth) / 2, pBarY + 26);
    }
  } else {
    ctx.fillStyle = COLORS.redDim;
    ctx.fill();

    ctx.fillStyle = COLORS.red;
    ctx.font = 'bold 20px Arial, sans-serif';
    const offText = 'OFFLINE';
    const offWidth = ctx.measureText(offText).width;
    ctx.fillText(offText, boxX + (boxWidth - offWidth) / 2, boxY + boxHeight / 2 + 7);
  }
}

async function generateServerImage(data) {
  // Preload icons (API icon, then local fallback by server name)
  const icons = await Promise.all(
    data.servers.map(async (s) => {
      const icon = await loadServerIcon(s.icon);
      if (icon) return icon;
      // Fallback: load local <name>.png (e.g. poursuite.png, dev.png)
      try {
        return await loadImage(path.join(__dirname, '..', '..', `${s.name}.png`));
      } catch {
        return null;
      }
    })
  );

  const headerHeight = 90;
  const footerHeight = 40;
  const totalCardsHeight = data.servers.length * (CARD_HEIGHT + CARD_MARGIN) - CARD_MARGIN;
  const totalHeight = PADDING + headerHeight + totalCardsHeight + footerHeight + PADDING;

  const canvas = createCanvas(CARD_WIDTH + PADDING * 2, totalHeight);
  const ctx = canvas.getContext('2d');

  // ─── Background ──────────────────────────────────────────────────────
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle gradient overlay
  const bgGradient = ctx.createLinearGradient(0, 0, 0, totalHeight);
  bgGradient.addColorStop(0, 'rgba(34, 197, 94, 0.03)');
  bgGradient.addColorStop(0.5, 'transparent');
  bgGradient.addColorStop(1, 'rgba(34, 197, 94, 0.02)');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // ─── Header ──────────────────────────────────────────────────────────
  const headerY = PADDING;

  // Title
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('SERVEURS', PADDING, headerY + 36);

  // Accent on "FIVEM"
  const titleWidth = ctx.measureText('SERVEURS ').width;
  ctx.fillStyle = COLORS.accent;
  ctx.fillText('FIVEM', PADDING + titleWidth, headerY + 36);

  // Stats summary (right-aligned)
  const onlineCount = data.servers.filter(s => s.online).length;
  const totalPlayers = data.servers
    .filter(s => s.online)
    .reduce((acc, s) => acc + (s.currentPlayers ?? 0), 0);

  ctx.font = '16px Arial, sans-serif';
  ctx.fillStyle = COLORS.textSecondary;
  const statsText = `${onlineCount}/${data.servers.length} en ligne  ·  ${totalPlayers} joueur(s)`;
  const statsWidth = ctx.measureText(statsText).width;
  ctx.fillText(statsText, PADDING + CARD_WIDTH - statsWidth, headerY + 36);

  // Separator line
  ctx.fillStyle = COLORS.separator;
  ctx.fillRect(PADDING, headerY + 60, CARD_WIDTH, 1);

  // ─── Server cards ────────────────────────────────────────────────────
  let currentY = headerY + headerHeight;
  for (let i = 0; i < data.servers.length; i++) {
    drawServerCard(ctx, data.servers[i], PADDING, currentY, icons[i]);
    currentY += CARD_HEIGHT + CARD_MARGIN;
  }

  // ─── Footer ──────────────────────────────────────────────────────────
  const footerY = totalHeight - PADDING - 8;

  ctx.font = '13px Arial, sans-serif';
  ctx.fillStyle = COLORS.textMuted;
  const timestamp = new Date(data.timestamp).toLocaleString('fr-FR', {
    timeZone: 'Europe/Paris',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
  ctx.fillText(`Dernière mise à jour: ${timestamp}`, PADDING, footerY);

  return canvas.toBuffer('image/png');
}

async function createImageAttachment(data) {
  const buffer = await generateServerImage(data);
  return new AttachmentBuilder(buffer, { name: `server-status-${Date.now()}.png` });
}

module.exports = { generateServerImage, createImageAttachment };
