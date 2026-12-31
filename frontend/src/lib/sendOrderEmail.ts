import api from '@/lib/axios';

export interface EmailSendResult {
  sent: boolean;
  message: string;
}

/**
 * Browser fallback sender for Web3Forms.
 * Called ONLY when the backend could not reach Web3Forms directly
 * (for example, due to a server-side Cloudflare 403 challenge).
 */
export async function sendOrderEmailFallback(
  payload: Record<string, string> | null | undefined,
  reportToken: string | null | undefined
): Promise<EmailSendResult> {
  let result: EmailSendResult;

  if (!payload?.access_key) {
    result = {
      sent: false,
      message: 'Order notification payload or Web3Forms access key is missing.'
    };
  } else {
    try {
      console.info('Submitting order email to Web3Forms from browser...');
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000)
      });

      const responseText = await response.text();
      console.info(`Web3Forms browser response: HTTP ${response.status}`, responseText.slice(0, 300));
      let providerResult: { success?: boolean; message?: string };
      try {
        providerResult = JSON.parse(responseText);
      } catch {
        const message =
          response.status === 403 && /cloudflare|just a moment/i.test(responseText)
            ? 'Web3Forms returned HTTP 403 Cloudflare challenge; provider did not accept the notification.'
            : `Web3Forms returned HTTP ${response.status}: ${responseText.slice(0, 180) || 'non-JSON response'}`;
        throw new Error(message);
      }

      if (!response.ok || !providerResult.success) {
        throw new Error(providerResult.message || `Web3Forms returned HTTP ${response.status}.`);
      }

      result = {
        sent: true,
        message: providerResult.message || 'Web3Forms accepted the order notification.'
      };
    } catch (error) {
      result = {
        sent: false,
        message: error instanceof Error ? error.message : 'Unknown Web3Forms request error.'
      };
      console.error('Order email fallback failed:', result.message);
    }
  }

  if (reportToken) {
    try {
      await api.post('/orders/notification-result', {
        reportToken,
        status: result.sent ? 'sent' : 'failed',
        message: result.message
      });
    } catch (error) {
      console.error('Order email result was not recorded by the backend:', error);
    }
  }

  return result;
}
