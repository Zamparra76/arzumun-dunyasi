// Kayıtlar: hangi gün hangi vakit kılındı. Sadece sayılar tutulur,
// böylece yeni aşamalar eklemek eski kayıtları bozmaz.
export const VAKIT = ['Sabah', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
const KEY = 'minik-gezegen.v1';

export const S = { days: {}, sim: 0, readHadis: 0, sound: true };

export const todayKey = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
export function load(data) {
  let j = data && data.days ? data : null;
  if (!j) try { j = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (j && j.days) { S.days = j.days; S.sim = j.sim | 0; S.readHadis = j.readHadis | 0; S.sound = j.sound !== false; }
}

export const total = () => S.sim * 5 + Object.values(S.days).reduce((a, d) => a + d.filter(Boolean).length, 0);
export const dayCount = () => S.sim + Object.values(S.days).filter(d => d.some(Boolean)).length;
export const today = () => S.days[todayKey()] || [0, 0, 0, 0, 0];
// Bugün kaçıncı gün: bugün henüz vakit işaretlenmediyse de bugünü sayar.
export const currentDay = () => dayCount() + (today().some(Boolean) ? 0 : 1);
export const markHadisRead = day => { S.readHadis = day; };

export function toggle(k) {
  const key = todayKey();
  const d = S.days[key] || (S.days[key] = [0, 0, 0, 0, 0]);
  d[k] = d[k] ? 0 : 1;
}
export function addSim(n) { S.sim += n; }
export function reset() { S.days = {}; S.sim = 0; S.readHadis = 0; }
