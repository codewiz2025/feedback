const questions = {
  website_quality: "Overall webpage/product quality",
  website_structure: "Webpage structure and organisation",
  website_design: "Visual design and appearance",
  ease_of_use: "Ease of use and navigation",
  mobile_experience: "Mobile and responsive experience",
  functionality: "Features and functionality",
  loading_speed: "Loading speed and performance",
  understanding_requirements: "Understanding and meeting requirements",
  communication: "Communication clarity and helpfulness",
  response_time: "Response time",
  updates: "Progress updates",
  professionalism: "Representative professionalism and formality",
  respect_courtesy: "Respect, courtesy and patience",
  delivery_time: "Project delivery time",
  value: "Value for money"
};
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
const clean = value => typeof value === "string" ? value.trim().slice(0, 3000) : "";

export default async (request) => {
  if (request.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed." }), { status: 405, headers: { "Content-Type": "application/json", "Allow": "POST" } });
  try {
    const body = await request.json();
    // Quietly accept automated honeypot submissions without sending email.
    if (body.website) return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    const { RESEND_API_KEY, FEEDBACK_TO, RESEND_FROM } = process.env;
    if (!RESEND_API_KEY || !FEEDBACK_TO || !RESEND_FROM) {
      return new Response(JSON.stringify({ error: "The feedback email service is not configured yet. Please try again later." }), { status: 500, headers: { "Content-Type": "application/json" } });
    }
    const services = Array.isArray(body.service) ? body.service.filter(value => typeof value === "string" && value.trim()).slice(0, 10) : [];
    if (!body.ratings || !services.length || Object.keys(questions).some(key => !/^[1-5]$/.test(String(body.ratings[key] || "")))) {
      return new Response(JSON.stringify({ error: "Please provide a service and all 15 valid ratings." }), { status: 400, headers: { "Content-Type": "application/json" } });
    }
    const name = clean(body.customerName) || "Not provided";
    const email = clean(body.customerEmail) || "Not provided";
    const service = services.map(clean).join(", ");
    const ratings = Object.entries(questions).map(([key, label]) => `<tr><td style="padding:10px;border-bottom:1px solid #e7ebf0">${escapeHtml(label)}</td><td style="padding:10px;border-bottom:1px solid #e7ebf0;text-align:center;font-weight:700">${Number(body.ratings[key])}/5</td></tr>`).join("");
    const sections = [
      ["What they liked most", body.likedMost],
      ["What should improve", body.improvements],
      ["Other comments", body.additionalComments]
    ].map(([label, value]) => `<h3 style="margin:22px 0 6px">${label}</h3><p style="white-space:pre-wrap;margin:0;color:#435064">${escapeHtml(clean(value) || "No response")}</p>`).join("");
    const html = `<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;color:#182536"><div style="background:#101b2b;padding:24px;border-radius:12px 12px 0 0;color:#fff"><h1 style="margin:0;font-size:22px">JayTech Digitals</h1><p style="margin:8px 0 0;color:#62e6c1">New customer feedback received</p></div><div style="padding:24px;border:1px solid #e7ebf0;border-top:0"><p><b>Name:</b> ${escapeHtml(name)}</p><p><b>Email:</b> ${escapeHtml(email)}</p><p><b>Service:</b> ${escapeHtml(service)}</p><h2 style="font-size:18px;margin-top:28px">Ratings</h2><table style="width:100%;border-collapse:collapse;font-size:13px">${ratings}</table>${sections}<p style="margin-top:25px;font-size:12px;color:#788596">Follow-up permission: ${body.permissionToFollowUp === "yes" ? "Yes" : "No"}</p></div></div>`;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: RESEND_FROM, to: [FEEDBACK_TO], subject: `New JayTech feedback — ${service}`, html, reply_to: body.permissionToFollowUp === "yes" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined })
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("Resend error:", response.status, detail);
      return new Response(JSON.stringify({ error: "We couldn't deliver your feedback right now. Please try again later." }), { status: 502, headers: { "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Feedback function error:", error);
    return new Response(JSON.stringify({ error: "Invalid request. Please try again." }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
};