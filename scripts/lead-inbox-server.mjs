import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const host = process.env.CRM_LEADS_HOST || "127.0.0.1";
const port = Number(process.env.CRM_LEADS_PORT || 5190);
const storageDir = path.join(root, "storage");
const leadsPath = path.join(storageDir, "landing-leads.json");

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization"
  });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

async function readLeads() {
  try {
    const data = await readFile(leadsPath, "utf8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLeads(leads) {
  await mkdir(storageDir, { recursive: true });
  await writeFile(leadsPath, `${JSON.stringify(leads, null, 2)}\n`, "utf8");
}

function normalizeLead(payload) {
  const sourceLead = payload?.lead || payload || {};
  const now = new Date().toISOString();
  const id = String(sourceLead.id || `landing-${randomUUID()}`);

  return {
    id,
    razao_social: String(sourceLead.razao_social || sourceLead.company || "").trim(),
    nome: String(sourceLead.nome || sourceLead.name || "").trim(),
    cpf_cnpj: String(sourceLead.cpf_cnpj || "").trim(),
    telefone: String(sourceLead.telefone || sourceLead.phone || "").trim(),
    cidade: String(sourceLead.cidade || sourceLead.city || "").trim(),
    segmento: String(sourceLead.segmento || sourceLead.segment || "").trim(),
    email: String(sourceLead.email || "").trim(),
    origem: String(sourceLead.origem || sourceLead.source || payload?.source || "Landing Page Colenorte").trim(),
    status: "new",
    received_at: sourceLead.received_at || now,
    imported_at: null
  };
}

async function handleCreateLead(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, message: "JSON invalido." });
    return;
  }

  const lead = normalizeLead(payload);
  if (!lead.razao_social || !lead.nome || !lead.email) {
    sendJson(res, 422, { ok: false, message: "Lead sem dados minimos." });
    return;
  }

  const leads = await readLeads();
  const exists = leads.some(item => item.id === lead.id);
  const nextLeads = exists
    ? leads.map(item => item.id === lead.id ? { ...item, ...lead, status: item.status || "new" } : item)
    : [lead, ...leads];

  await writeLeads(nextLeads);
  sendJson(res, 201, { ok: true, lead });
}

async function handleListLeads(url, res) {
  const status = url.searchParams.get("status");
  const leads = await readLeads();
  const filtered = status ? leads.filter(lead => lead.status === status) : leads;
  sendJson(res, 200, { ok: true, leads: filtered });
}

async function handleMarkImported(url, res) {
  const match = url.pathname.match(/^\/api\/leads\/([^/]+)\/imported$/);
  const id = decodeURIComponent(match?.[1] || "");

  if (!id) {
    sendJson(res, 404, { ok: false, message: "Lead nao encontrado." });
    return;
  }

  const leads = await readLeads();
  let found = false;
  const nextLeads = leads.map(lead => {
    if (lead.id !== id) return lead;
    found = true;
    return { ...lead, status: "imported", imported_at: new Date().toISOString() };
  });

  if (!found) {
    sendJson(res, 404, { ok: false, message: "Lead nao encontrado." });
    return;
  }

  await writeLeads(nextLeads);
  sendJson(res, 200, { ok: true });
}

const server = createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") {
      sendJson(res, 204, {});
      return;
    }

    const url = new URL(req.url || "/", `http://${req.headers.host || `${host}:${port}`}`);

    if (url.pathname === "/health") {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (url.pathname === "/api/leads" && req.method === "GET") {
      await handleListLeads(url, res);
      return;
    }

    if (url.pathname === "/api/leads" && req.method === "POST") {
      await handleCreateLead(req, res);
      return;
    }

    if (/^\/api\/leads\/[^/]+\/imported$/.test(url.pathname) && req.method === "POST") {
      await handleMarkImported(url, res);
      return;
    }

    sendJson(res, 404, { ok: false, message: "Rota nao encontrada." });
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { ok: false, message: "Erro interno no inbox do CRM." });
  }
});

server.listen(port, host, () => {
  console.log(`CRM lead inbox: http://${host}:${port}`);
  console.log(`Recebendo leads em: http://${host}:${port}/api/leads`);
});
