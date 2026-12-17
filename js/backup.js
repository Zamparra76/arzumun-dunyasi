// Yedekleme: kayıtlar küçük bir metin dosyası olarak paylaşılır (Dosyalar, Notlar, WhatsApp...)
// ve aynı dosya ya da metinle geri yüklenir. Telefon değişirse kayıplar olmaz.
import { S, save, load } from './state.js';

const $ = id => document.getElementById(id);
const stamp = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const text = () => JSON.stringify({ app: 'arzumun-dunyasi', saved: new Date().toISOString(), data: S });

function say(msg) { $('bMsg').textContent = msg; }

export function initBackup(onRestore) {
  $('bSave').onclick = async () => {
    const name = `arzumun-dunyasi-yedek-${stamp()}.json`, body = text();
    try {
      const file = new File([body], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Arzum\'un Dünyası yedeği' });
        return say('Yedek paylaşıldı. Güvenli bir yere kaydettiğinden emin ol.');
      }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' })); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      say('Yedek dosyası indirildi.');
    } catch (e) {
      try { await navigator.clipboard.writeText(body); say('Yedek metni panoya kopyalandı. Notlar\'a yapıştırıp sakla.'); }
      catch (e2) { say('Yedek alınamadı.'); }
    }
  };
  $('bFile').onchange = async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    restore(await f.text(), onRestore); e.target.value = '';
  };
  $('bPaste').onclick = async () => {
    let t = '';
    try { t = await navigator.clipboard.readText(); } catch (e) {}
    if (!t) return say('Panoda yedek metni bulunamadı. Dosyadan yüklemeyi dene.');
    restore(t, onRestore);
  };
}

function restore(raw, onRestore) {
  try {
    const j = JSON.parse(raw), data = j && j.data ? j.data : j;
    if (!data || typeof data.days !== 'object') throw 0;
    load(data); save(); onRestore();
    say('Yedek geri yüklendi.');
  } catch (e) { say('Bu dosya bir yedek gibi görünmüyor.'); }
}
