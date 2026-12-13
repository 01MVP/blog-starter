const DEFAULT_SEQUENZY_API_URL = "https://api.sequenzy.com/api/v1/transactional/send";

export interface SequenzyEmailPayload {
  from: string;
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function sendViaSequenzy(
  payload: SequenzyEmailPayload,
  options: { apiKey: string; apiUrl?: string },
): Promise<{ emailSendId?: string }> {
  const endpoint = options.apiUrl?.trim() || DEFAULT_SEQUENZY_API_URL;
  const body = payload.html ?? `<pre>${escapeHtml(payload.text)}</pre>`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      authorization: `Bearer ${options.apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: payload.from,
      to: payload.to,
      subject: payload.subject,
      body,
    }),
  });

  const data = (await response.json().catch(() => null)) as {
    success?: boolean;
    emailSendId?: string;
    error?: string;
  } | null;

  if (!response.ok || data?.success === false) {
    throw new Error(`Sequenzy returned ${response.status}: ${data?.error ?? "Request failed"}`);
  }

  return { emailSendId: data?.emailSendId };
}
