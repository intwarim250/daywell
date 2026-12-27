import { auth } from '@/src/lib/firebase';

export async function postAuthedJson<T>(url: string, body: unknown): Promise<T> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in again to use Daywell AI features.');
  }

  const idToken = await currentUser.getIdToken();
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === 'string' && data.error.trim()
        ? data.error
        : 'Unable to complete this request right now.';
    throw new Error(message);
  }

  return data as T;
}
