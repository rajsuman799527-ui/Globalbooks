// POST /api/submit  -> saves a lead into Cloudflare D1
export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ error: "bad json" }, 400); }

  const name = String(d.name || "").trim().slice(0, 100);
  const email = String(d.email || "").trim().toLowerCase().slice(0, 150);
  const age = parseInt(d.age, 10);
  const language = d.language === "hindi" ? "hindi" : "english";

  if (name.length < 2 || !(age >= 5 && age <= 100) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return json({ error: "invalid input" }, 400);
  }
  await env.DB.prepare("INSERT INTO downloads (name, age, email, language) VALUES (?, ?, ?, ?)")
    .bind(name, age, email, language).run();
  return json({ ok: true });
}

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
