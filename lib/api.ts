export const BACKEND_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '/api/proxy';

export async function fetchPackages() {
  const response = await fetch(`${BACKEND_BASE_URL}/api/packages`);

  if (!response.ok) {
    throw new Error('Failed to fetch packages from backend');
  }

  return response.json();
}

export async function createBackendPackage(payload: any) {
  const response = await fetch(`${BACKEND_BASE_URL}/api/packages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error || 'Failed to create package');
  }

  return response.json();
}

export async function updateBackendPackage(id: string, payload: any) {
  const response = await fetch(`${BACKEND_BASE_URL}/api/packages/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error || 'Failed to update package');
  }

  return response.json();
}

export async function deleteBackendPackage(id: string) {
  const response = await fetch(`${BACKEND_BASE_URL}/api/packages/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error || 'Failed to delete package');
  }

  return response.json();
}

export async function createRazorpayOrder(payload: { amount: number; currency?: string; receipt?: string; notes?: Record<string, string>; }) {
  const response = await fetch(`${BACKEND_BASE_URL}/api/payment/order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || 'Failed to create Razorpay order');
  }

  return response.json();
}

export async function verifyRazorpayPayment(payload: any) {
  const response = await fetch(`${BACKEND_BASE_URL}/api/payment/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || 'Payment verification failed');
  }

  return response.json();
}
