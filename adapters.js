/* ThermoScanAI PRO BIM - adaptateurs logiciels.
   Contrat commun : probe(), connect(), read(), calibrate(), disconnect().
   Aucun accès Bluetooth, Wi-Fi, WebSerial ou SDK fabricant n'est prétendu. */

import { DEVICE_TYPES } from './devices.js';

export const ADAPTER_MODES = ['simulation', 'file'];
export const ADAPTER_LIMITS = 'Adaptateurs logiciels uniquement : simulation déterministe ou fichier local. Aucune liaison matérielle directe.';

function adapterError(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}

function isoToday() { return new Date().toISOString().slice(0, 10); }
function addOneYear(date) {
  const d = new Date(date + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) throw adapterError('INVALID_DATE', 'Date invalide.');
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

function csvLine(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

export function parseAdapterContent(content, format = 'auto') {
  const text = String(content ?? '').replace(/^\uFEFF/, '').trim();
  if (!text) return [];
  let fmt = format;
  if (!fmt || fmt === 'auto') fmt = (text.startsWith('{') || text.startsWith('[')) ? 'json' : 'csv';
  if (fmt === 'json') {
    let parsed;
    try { parsed = JSON.parse(text); } catch { throw adapterError('INVALID_JSON', 'Contenu JSON invalide.'); }
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.rows)) return parsed.rows;
    if (parsed && Array.isArray(parsed.measurements)) return parsed.measurements;
    if (parsed && Array.isArray(parsed.devices)) return parsed.devices;
    if (parsed && typeof parsed === 'object') return [parsed];
    throw adapterError('INVALID_JSON', 'Le JSON doit contenir un objet ou un tableau.');
  }
  if (fmt === 'ndjson') {
    const rows = [];
    text.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      try { rows.push(JSON.parse(line)); } catch { throw adapterError('INVALID_NDJSON', 'Ligne NDJSON invalide: ' + (i + 1)); }
    });
    return rows;
  }
  if (fmt === 'csv') {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];
    const headers = csvLine(lines[0]).map(h => h.trim().toLowerCase());
    const canon = { deviceid: 'deviceId', agentid: 'agentId', calibrationdate: 'calibrationDate', calibrationdue: 'calibrationDue', imagename: 'imageName' };
    return lines.slice(1).map(line => {
      const cols = csvLine(line);
      const row = {};
      headers.forEach((h, i) => { row[canon[h] || h] = (cols[i] ?? '').trim(); });
      return row;
    });
  }
  throw adapterError('INVALID_FORMAT', 'Format de fichier non pris en charge: ' + fmt);
}

function ensureConnected(connected) {
  if (!connected) throw adapterError('ADAPTER_NOT_CONNECTED', 'Adaptateur non connecté : appelez connect() avant read() ou calibrate().');
}

export function createAdapter(mode, options = {}) {
  if (mode === 'simulation') {
    let connected = false;
    return {
      mode,
      hardware: false,
      async probe() {
        return { ok: true, mode, hardware: false, message: 'Simulation logicielle déterministe. Aucun appareil physique.' };
      },
      async connect() {
        connected = true;
        return { ok: true, state: 'connected', simulated: true };
      },
      async read(params = {}) {
        ensureConnected(connected);
        const typeId = params.typeId || params.deviceType || params.device?.type;
        const type = DEVICE_TYPES.find(t => t.id === typeId);
        if (!type) throw adapterError('UNKNOWN_DEVICE_TYPE', 'Type d appareil inconnu.');
        const date = params.date || isoToday();
        if (type.unit === 'image') {
          return { ok: true, rows: [{ value: null, unit: 'image', proof: 'image', date, simulated: true, note: 'Simulation de preuve visuelle - aucune image reelle.' }] };
        }
        const min = Number.isFinite(type.min) ? type.min : 0;
        const max = Number.isFinite(type.max) ? type.max : 100;
        const value = Math.round(((min + max) / 2) * 1000) / 1000;
        return { ok: true, rows: [{ value, unit: type.unit, proof: 'déclaré', date, simulated: true, note: 'Simulation logicielle - valeur non mesurée sur site.' }] };
      },
      async calibrate(params = {}) {
        ensureConnected(connected);
        const performedAt = params.performedAt || isoToday();
        const dueAt = params.dueAt || addOneYear(performedAt);
        return { performedAt, dueAt, operator: params.operator || 'simulation', simulated: true, note: 'Simulation - ne remplace pas une calibration réelle.' };
      },
      async disconnect() {
        connected = false;
        return { ok: true, state: 'disconnected' };
      }
    };
  }
  if (mode === 'file') {
    let connected = false;
    let cached = [];
    const format = options.format || 'auto';
    return {
      mode,
      hardware: false,
      async probe() {
        const rows = parseAdapterContent(options.content || '', format);
        return { ok: true, mode, hardware: false, rows: rows.length, message: 'Lecture de fichier local. Aucune lecture capteur.' };
      },
      async connect() {
        cached = parseAdapterContent(options.content || '', format);
        if (!cached.length) throw adapterError('EMPTY_FILE', 'Fichier vide ou sans ligne exploitable.');
        connected = true;
        return { ok: true, state: 'connected', rows: cached.length };
      },
      async read(params = {}) {
        ensureConnected(connected);
        const limit = Number(params.limit);
        const rows = Number.isFinite(limit) && limit > 0 ? cached.slice(0, limit) : cached.slice();
        return { ok: true, rows: rows.map(r => ({ ...r, source: 'file' })) };
      },
      async calibrate(params = {}) {
        ensureConnected(connected);
        if (!params.performedAt || !params.dueAt) throw adapterError('MISSING_CALIBRATION_FIELDS', 'performedAt et dueAt sont requis pour un fichier.');
        return { performedAt: params.performedAt, dueAt: params.dueAt, operator: params.operator || '', source: 'file', simulated: false };
      },
      async disconnect() {
        connected = false;
        cached = [];
        return { ok: true, state: 'disconnected' };
      }
    };
  }
  throw adapterError('UNKNOWN_ADAPTER_MODE', 'Mode d adaptateur inconnu: ' + mode);
}

export function adapterCapabilities() {
  return { modes: ADAPTER_MODES.slice(), hardware: false, limitations: ADAPTER_LIMITS };
}
