const API_BASE = '/api';

export async function encryptDoubleDES(plaintext, k1, k2) {
  const res = await fetch(`${API_BASE}/encrypt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plaintext, k1, k2 }),
  });
  return res.json();
}

export async function decryptDoubleDES(ciphertext, k1, k2) {
  const res = await fetch(`${API_BASE}/decrypt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plaintext: ciphertext, k1, k2 }),
  });
  return res.json();
}

export async function runMITMAttack(plaintext, ciphertext) {
  const res = await fetch(`${API_BASE}/mitm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ plaintext, ciphertext }),
  });
  return res.json();
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
