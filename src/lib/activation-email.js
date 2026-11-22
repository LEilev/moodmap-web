const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export async function sendActivationEmail({ email, link, deliveryId, env = process.env, fetcher = fetch }) {
  if (!env.RESEND_API_KEY) throw new Error("Email is not configured");
  const target = new URL(link);
  if (target.origin !== "https://moodmap-app.com" || target.pathname !== "/activate") throw new Error("Invalid activation destination");
  const response = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": deliveryId },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      from: "MoodMap <noreply@moodmap-app.com>", to: email,
      subject: "Open your MoodMap Premium+ access",
      text: `Open this link on your phone to activate your MoodMap web purchase: ${link}\n\nThe link expires in 24 hours. Use the latest version of MoodMap. Need help? support@moodmap-app.com`,
      html: `<p>Hi there,</p><p>Open this link on your phone to activate your MoodMap web purchase.</p><p><a href="${escapeHtml(link)}">Open MoodMap</a></p><p>This link expires in 24 hours. Use the latest version of MoodMap.</p><p>Need help? <a href="mailto:support@moodmap-app.com">support@moodmap-app.com</a></p>`,
    }),
  });
  return response.ok;
}
