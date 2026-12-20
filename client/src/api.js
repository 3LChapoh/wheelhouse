export const WHATSAPP = '254700000000';
export const api = (path) => fetch('/api' + path).then(r => { if (!r.ok) throw new Error('Request failed'); return r.json(); });
export const kes = n => 'KES ' + Number(n || 0).toLocaleString('en-KE');
export const icon = t => ({ car: '🚗', motorbike: '🏍️', bicycle: '🚲' }[t] || '🚘');
