// GET /api/leads?token=YOUR_ADMIN_TOKEN -> downloads all leads as CSV
export async function onRequestGet({ request, env }) {
  const token = new URL(request.url).searchParams.get("token");
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return new Response("Unauthorized", { status: 401 });

  const { results } = await env.DB.prepare("SELECT * FROM downloads ORDER BY id DESC").all();
  const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["id,name,age,email,language,created_at",
    ...results.map(r => [r.id, r.name, r.age, r.email, r.language, r.created_at].map(esc).join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=leads.csv" } });
}
