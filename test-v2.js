/* Dhakira v2 tests — run: node test-v2.js */
const fs = require("fs"), assert = require("assert");
const htmlFile = fs.existsSync(__dirname + "/index.html") ? "/index.html" : "/dhakira.html";
const html = fs.readFileSync(__dirname + htmlFile, "utf8");
function extract(id) {
  const m = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>'));
  assert(m, "script " + id + " found"); return m[1];
}
global.window = globalThis;
eval(extract("dhakira-core"));
eval(extract("dhakira-v2-logic"));
const Core = globalThis.DhakiraCore, V2 = globalThis.DhakiraV2;
let passed = 0;
function ok(cond, name) { assert(cond, name); passed++; console.log("✓", name); }

(async () => {
  /* capture: long paste splits, tags, title */
  const para = "حساس الخزان يقيس مستوى الماء في الخزان بدقة، والمضخة تعمل عند انخفاض المستوى. ".repeat(12);
  const longText = [para, para.replace(/الخزان/g, "الماء"), para].join("\n\n");
  const chunks = V2.splitLongText(longText, 900);
  ok(chunks.length >= 3, "long paste splits into chunks: " + chunks.length);
  ok(chunks.every(c => c.length <= 950), "chunks within limit");
  ok(V2.autoTags(longText).length > 0, "auto tags extracted: " + V2.autoTags(longText).join("، "));
  ok(V2.inferTitle("عنوان المقال\nبقية النص") === "عنوان المقال", "title inferred");

  /* captured text is searchable with source */
  const mem = chunks.map((c, i) => ({ id: "cap" + i, title: "مقال الخزان (" + (i + 1) + ")",
    type: "text", date: "2026-12-17", source: "مقال قرأته", tags: V2.autoTags(longText), body: c }));
  const res = Core.search("حساس الخزان والمضخة", mem, Core.LIBRARY, 5);
  ok(res.found && res.results[0].origin === "personal", "question after capture answered from capture");

  /* forgetting reminders: 7 and 30 days */
  const today = "2026-12-17";
  const mems = [
    { id: "a", title: "قبل أسبوع", date: "2026-12-10", body: "x" },
    { id: "b", title: "قبل شهر", date: "2026-11-17", body: "x" },
    { id: "c", title: "أمس", date: "2026-12-16", body: "x" },
    { id: "d", title: "قبل سنة", date: "2025-12-17", body: "x" }];
  const due = V2.dueMemories(mems, today);
  ok(due.length === 3 && due[0].label === "قبل أسبوع" && due[1].label === "قبل شهر",
     "due memories 7/30/365 days: " + due.map(d => d.label).join("، "));

  /* vault: create, wrong password, right password, recovery, reseal */
  const payload = { memories: mem, meta: { lastBackup: null } };
  const created = await V2.createVault("عبارة مرور طويلة آمنة 2026", payload);
  ok(created.vault.encrypted && !JSON.stringify(created.vault).includes("حساس الخزان"),
     "vault ciphertext contains no plaintext");
  ok(/^[0-9A-F]{4}(-[0-9A-F]{4}){7}$/.test(created.recoveryKey), "recovery key format");
  let wrongFailed = false;
  try { await V2.unlockVault(created.vault, "كلمة خاطئة تماماً", false); } catch (e) { wrongFailed = true; }
  ok(wrongFailed, "wrong password opens nothing");
  const opened = await V2.unlockVault(created.vault, "عبارة مرور طويلة آمنة 2026", false);
  ok(opened.payload.memories.length === mem.length, "right password unlocks all memories");
  const byRecovery = await V2.unlockVault(created.vault, created.recoveryKey.toLowerCase(), true);
  ok(byRecovery.dekRaw === opened.dekRaw, "recovery key unlocks same vault");
  let wrongRec = false;
  try { await V2.unlockVault(created.vault, "AAAA-BBBB-CCCC-DDDD-EEEE-FFFF-0000-1111", true); } catch (e) { wrongRec = true; }
  ok(wrongRec, "wrong recovery key opens nothing");
  const payload2 = { memories: mem.concat([{ id: "new", title: "جديدة", date: today, body: "ذكرى بعد القفل" }]),
    meta: { lastBackup: today } };
  const sealed = await V2.sealVault(created.vault, opened.dekRaw, payload2);
  const reopened = await V2.unlockVault(sealed, "عبارة مرور طويلة آمنة 2026", false);
  ok(reopened.payload.memories.length === mem.length + 1, "resealed vault keeps wraps, new memory inside");

  /* encrypted export round-trip = vault JSON */
  const exported = JSON.stringify(sealed);
  const imported = JSON.parse(exported);
  const imp = await V2.unlockVault(imported, created.recoveryKey, true);
  ok(imp.payload.meta.lastBackup === today, "encrypted export/import round-trip");

  /* security hardening */
  ok(V2.sanitizeUrl("javascript:alert(1)") === "", "javascript: URL rejected");
  ok(V2.sanitizeUrl("data:text/html,<script>") === "", "data: URL rejected");
  ok(V2.sanitizeUrl("https://example.com/a?b=1") !== "", "https URL kept");
  const evil = V2.normalizeMemory({ title: "<img src=x onerror=alert(1)>", body: "نص", type: "hack",
    date: "not-a-date", url: "javascript:alert(1)", tags: "not-array", pinned: "yes" });
  ok(evil && evil.url === "" && evil.type === "note" && evil.date === "" && Array.isArray(evil.tags),
     "malicious import normalized");
  ok(V2.normalizeMemory(null) === null && V2.normalizeMemory({ title: "", body: "" }) === null,
     "empty import rejected");
  ok(html.includes("Content-Security-Policy") && html.includes("default-src 'none'"), "CSP present");
  const externalHosts = [...html.matchAll(/https:\/\/([a-z0-9.*-]+)/gi)].map(m => m[1].toLowerCase())
    .filter(h => h !== "example.com");
  ok(externalHosts.every(h => ["cdn.jsdelivr.net", "huggingface.co", "*.hf.co"].includes(h)),
     "only pinned optional-engine hosts referenced: " + [...new Set(externalHosts)].join(", "));
  ok(!/\u0633\u0648\u0631\u064a|\u0644\u0647\u062c/.test(html), "Arabic only wording in UI and code");

  /* media: mandatory review gate */
  ok(!V2.canSaveMediaReview({ title: "لقطة", text: "نص", reviewed: false }), "media cannot save before review confirmation");
  ok(!V2.canSaveMediaReview({ title: "لقطة", text: "  ", reviewed: true }), "media cannot save with empty text");
  ok(V2.canSaveMediaReview({ title: "لقطة", text: "نص مراجع", reviewed: true }), "media saves only after review");

  /* media: attachment hardening */
  const thumb = "data:image/jpeg;base64," + Buffer.from("fake-jpeg-bytes").toString("base64");
  const imgMem = V2.normalizeMemory({ title: "لقطة حساس الخزان", body: "يقيس حساس الموجات المسافة إلى سطح الماء",
    type: "image", origin: "image", reviewed: true, date: "2026-12-17", source: "لقطة شاشة",
    tags: ["صورة", "حساس"], attachment: { kind: "image", thumb, name: "shot.png", mime: "image/png" } });
  ok(imgMem && imgMem.type === "image" && imgMem.attachment.thumb === thumb && imgMem.reviewed,
     "image memory keeps validated thumbnail");
  ok(V2.normalizeMemory({ title: "خبيثة", body: "نص", type: "image",
       attachment: { kind: "image", thumb: "data:image/svg+xml;base64,PHN2Zz4=", name: "x.svg" } })?.attachment === null,
     "SVG thumbnail rejected");
  ok(V2.sanitizeAttachment({ kind: "image", thumb: "https://evil.example/x.png" }) === null,
     "external thumbnail URL rejected");
  const audioMem = V2.normalizeMemory({ title: "تسجيل اجتماع الخميس", body: "موعد الاجتماع يوم الخميس الساعة العاشرة",
    type: "audio", origin: "audio", reviewed: true, date: "2026-12-17", source: "تسجيل صوتي",
    tags: ["صوت", "اجتماع"], attachment: { kind: "audio", name: "rec.webm", mime: "audio/webm", duration: 42 } });
  ok(audioMem && audioMem.type === "audio" && audioMem.attachment.thumb === "", "audio memory keeps transcript, no audio blob");

  /* media memories are searchable with source, and encrypted at rest */
  const imgRes = Core.search("حساس الموجات سطح الماء", [imgMem], [], 5);
  ok(imgRes.found && imgRes.results[0].item.source === "لقطة شاشة", "image memory found by reviewed text with source");
  const audRes = Core.search("اجتماع الخميس العاشرة", [audioMem], [], 5);
  ok(audRes.found && audRes.results[0].item.type === "audio", "audio transcript found by search");
  const mediaVault = await V2.createVault("عبارة مرور طويلة آمنة 2026",
    { memories: [imgMem, audioMem], meta: {} });
  ok(!JSON.stringify(mediaVault.vault).includes("حساس الموجات") &&
     !JSON.stringify(mediaVault.vault).includes(thumb.slice(30, 60)),
     "image text and thumbnail encrypted in vault");
  ok(html.includes('id="review-confirm"') && html.includes('id="review-save"') &&
     html.includes("مراجعة إلزامية قبل الحفظ"), "mandatory review UI present");
  ok(created.vault.iterations >= 600000, "PBKDF2 iterations >= 600k");

  console.log("\n" + passed + " passed, 0 failed");
})().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
