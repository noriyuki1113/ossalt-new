/**
 * GitHub/Licensee SPDX is a hint, not a product-scope decision. Discovery checks
 * the selected root file for conspicuous conflicts; no machine decision is ever
 * sufficient for adding/changing a catalog license.
 */
const MAX_BYTES = 128 * 1024;
const ROOT_LICENSE = /^(?:licen[cs]e|copying)(?:\.(?:md|txt|rst))?$/i;
const cleanLine = (line) => line.trim().replace(/^#{1,6}\s+|^\*{1,2}|\*{1,2}$/g, "").trim();
const headings = [
  [/^MIT License$/i, /^MIT$/i],
  [/^BSD (?:2[- ]Clause|Simplified) License$/i, /^BSD-2-Clause$/i],
  [/^BSD (?:3[- ]Clause|New|Revised) License$/i, /^BSD-3-Clause$/i],
  [/^Apache License(?:[ ,]+(?:Version )?2\.0)?$/i, /^Apache-2\.0$/i],
  [/^GNU GENERAL PUBLIC LICENSE$/i, /^GPL-[123]\.0(?:-only|-or-later)?$/i],
  [/^GNU AFFERO GENERAL PUBLIC LICENSE$/i, /^AGPL-3\.0(?:-only|-or-later)?$/i],
  [/^GNU LESSER GENERAL PUBLIC LICENSE$/i, /^LGPL-(?:2\.1|3\.0)(?:-only|-or-later)?$/i],
  [/^Mozilla Public License(?:[, ]+(?:Version )?2\.0)?$/i, /^MPL-2\.0$/i],
];
const SCOPE_MARKER = /\b(?:different licen[cs]es?\b(?! terms and conditions for use, reproduction, or distribution of Your modifications)|separate licen[cs]es?|dual[- ]licen[cs](?:e|ed|ing)|multi[- ]licen[cs](?:e|ed|ing)|license exceptions?|licen[cs]ing exceptions?|root licen[cs]e|unless otherwise (?:noted|specified|stated)|the remainder of (?:the|this) (?:code|repository|project)|third[- ]party notices|licen[cs]es? (?:by|per) (?:directory|component)|additional (?:licen[cs]ing |license )?terms|additional permissions under|commercial licen[cs]e|Commons Clause|with the exception of (?:files|directories|folders)|licensed under (?:different|other)|PolyForm\b|Business Source License|Elastic License|Sustainable Use License|Functional Source License|Server Side Public License)\b/i;

export function hasGitHubSpdxHint(value) {
  return typeof value === "string" && /^[\w.+-]{1,96}$/.test(value) &&
    !/^(?:NOASSERTION|NONE|OTHER)$/i.test(value);
}

/** Inspect complete small root-file contents selected by GitHub's license API. */
export function assessGitHubLicense(rawSpdx, file) {
  if (!hasGitHubSpdxHint(rawSpdx)) return { spdx: null, scope: "missing-hint" };
  if (!file || !ROOT_LICENSE.test(file.path ?? "") || file.encoding !== "base64" ||
      typeof file.content !== "string" || !Number.isSafeInteger(file.size) ||
      file.size < 1 || file.size > MAX_BYTES) return { spdx: null, scope: "missing-root-evidence" };
  const encoded = file.content.replace(/\s/g, "");
  if (encoded.length > Math.ceil(MAX_BYTES / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    return { spdx: null, scope: "missing-root-evidence" };
  }
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.length !== file.size) return { spdx: null, scope: "missing-root-evidence" };
  let body;
  try { body = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch {
    return { spdx: null, scope: "missing-root-evidence" };
  }
  if (body.includes("\0")) return { spdx: null, scope: "missing-root-evidence" };
  const lines = body.split(/\r?\n/).map(cleanLine).filter(Boolean);
  const found = lines.flatMap((line, i) => headings.filter(([re]) => re.test(line)).map(([re, spdx]) => ({ i, spdx })));
  const declared = [...body.matchAll(/SPDX-License-Identifier:\s*([^\r\n]+)/gi)].map((m) => m[1].trim());
  if (found.length > 1 || SCOPE_MARKER.test(body) ||
      declared.some((spdx) => spdx.toLowerCase() !== rawSpdx.toLowerCase())) {
    return { spdx: null, scope: "mixed-or-restricted" };
  }
  if (file.license?.spdx_id?.toLowerCase() !== rawSpdx.toLowerCase() ||
      found.length !== 1 || found[0].i > 5 || !found[0].spdx.test(rawSpdx)) {
    return { spdx: null, scope: "scope-unconfirmed" };
  }
  // Still a provisional signal: root files alone cannot certify other directories
  // or package/release differences. Only an editorial review can confirm scope.
  return { spdx: rawSpdx, scope: "root-hint-only" };
}

/** Add-tool gate: fresh requests need a recorded editorial decision and evidence. */
export function getReviewedLicense(patch, today = new Date().toISOString().slice(0, 10)) {
  if (typeof patch?.license !== "string" || !patch.license.trim() || /^(?:NOASSERTION|NONE|OTHER)$/i.test(patch.license.trim())) return null;
  const evidence = patch.license_evidence;
  const date = evidence?.checked_at;
  const parsed = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
  if (!parsed || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || date > today) return null;
  let url;
  try { url = new URL(evidence.source_url); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  return {
    license: patch.license.trim(),
    license_source: "manual",
    ...(typeof patch.license_note === "string" && patch.license_note.trim() ? { license_note: patch.license_note } : {}),
    license_evidence: { source_url: url.href, checked_at: date },
  };
}
