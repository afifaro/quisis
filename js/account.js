/* account.js — profil guru wajib, batas perangkat, kuota, panel admin, unggah gambar (R2) */
const ACC = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FV = () => firebase.firestore.FieldValue, ref = uid => db.collection('users').doc(uid);
  const DID = (() => { let d = localStorage.getItem('qzDevice'); if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)); localStorage.setItem('qzDevice', d); } return d; })();
  const label = () => { const u = navigator.userAgent, os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Perangkat', br = /Edg/.test(u) ? 'Edge' : /Chrome/.test(u) ? 'Chrome' : /Firefox/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : 'Browser'; return `${os} • ${br}`; };
  const entry = () => ({ id: DID, label: label(), ts: Date.now() });
  let U = null, CFG = { promo: false, defQuiz: 3, defImg: 5, maxDevices: 2, defMapel: 1, defKelas: 1, payInfo: '', workHours: '', waNumber: '', waTemplate: 'Halo Admin, saya {nama} dari {sekolah} ({email}). {alasan}. Mohon info paket akses dan cara pembayarannya. Terima kasih.', tarif: '' }, ADMIN = false, busy = false, adminInit = false;

  const WA_ICON = '<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#25D366"/><path d="M16 6.5a9.5 9.5 0 0 0-8.1 14.4L6.5 25.5l4.8-1.3A9.5 9.5 0 1 0 16 6.5z" fill="none" stroke="#fff" stroke-width="2"/><path d="M12.3 11.2c.3-.5.6-.5.9-.5h.5c.2 0 .4 0 .5.4l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.7 1.2 1.7 2.1 3 2.700.2.1.4.1.5-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .5-.2 1.100-.7 1.500-.7.6-1.600.7-2.600.4-2.900-.9-5.200-3-6.400-5.700-.4-.9-.2-1.800.4-2.500z" fill="#fff"/></svg>';
  const fill = (t, reason) => String(t || '').replace(/\{nama\}/g, (U && (U.teacherName || U.displayName)) || '-').replace(/\{sekolah\}/g, (U && U.school) || '-').replace(/\{email\}/g, (U && U.email) || '-').replace(/\{alasan\}/g, reason || 'Saya ingin menanyakan akses');
  const waNum = n => { let d = String(n || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); return d; };
  const waLink = reason => { const n = waNum(CFG.waNumber); return n ? `https://wa.me/${n}?text=${encodeURIComponent(fill(CFG.waTemplate, reason))}` : ''; };
  const waBtn = (reason, cls = '') => { const l = waLink(reason); return l ? `<a href="${l}" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold rounded-xl px-4 py-2.5 text-sm ${cls}"><span class="bg-white rounded-full leading-none">${WA_ICON}</span>Hubungi Admin via WhatsApp</a>` : '<p class="text-xs text-rose-600">Kontak WhatsApp admin belum diatur.</p>'; };
  function limit(title, msg, reason) {
    const tarif = (CFG.tarif || '').trim();
    ov(`<h3 class="text-lg font-extrabold text-slate-800">${esc(title)}</h3><p class="text-sm text-slate-600">${esc(msg)}</p>${tarif ? `<div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3"><p class="text-[11px] font-extrabold uppercase text-emerald-800 mb-1">Tarif Akses</p><p class="text-sm whitespace-pre-line text-slate-700">${esc(tarif)}</p></div>` : ''}${waBtn(reason, 'w-full')}<button id="acc-x" class="w-full py-2 text-xs text-slate-500">Tutup</button>`);
    $('acc-x').onclick = closeOv;
  }
  const fmt = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(2) + ' MB' : (n / 1073741824).toFixed(3) + ' GB';
  const brandOf = u => (u && (ADMIN || u.plan === 'paid')) ? { title: (u.brandTitle || u.school || '').trim(), tagline: (u.brandTagline || '').trim(), logo: u.brandLogo || '' } : null;
  const BR = {};
  function applyBrand(b) {
    ['brand-t1', 'brand-t2', 'brand-s2', 'hsub', 'brand-f'].forEach(i => { const e = $(i); if (e && !(i in BR)) BR[i] = e.textContent; });
    const lg = $('brand-logo'); if (lg) { if (!('logo' in BR)) BR.logo = lg.innerHTML; lg.innerHTML = b && b.logo ? `<img src="${esc(b.logo)}" alt="" class="w-full h-full object-cover">` : BR.logo; }
    const t = b && b.title, sg = b && b.tagline, set = (i, v) => { const e = $(i); if (e) e.textContent = v || BR[i]; };
    set('brand-t1', t); set('brand-t2', t); set('brand-s2', sg); set('hsub', sg);
    const f = $('brand-f'); if (f) f.textContent = (t || sg) ? `© ${new Date().getFullYear()} ${t || 'Platform Kuis Interaktif'}${sg ? ' — ' + sg : ''}` : BR['brand-f'];
    document.title = t ? `${t} - Evaluasi Pembelajaran` : 'Platform Kuis Interaktif - Evaluasi Pembelajaran';
  }
  function brandCard() {
    const host = $('tab-rpt'); if (!host || !U) return; let c = $('brand-card');
    if (!c) { c = document.createElement('div'); c.id = 'brand-card'; c.className = 'bg-white p-4 rounded-xl border space-y-3'; host.appendChild(c); }
    const head = '<h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-700">🏷️ Judul & Teks Aplikasi</h4>';
    if (!(ADMIN || U.plan === 'paid')) { c.innerHTML = `${head}<p class="text-xs text-slate-500">Fitur akun berbayar: judul "Platform Kuis Interaktif" diganti nama sekolah Anda, dan teks "CSV pemisah backslash + AI Generator + Analisis Excel" diganti kalimat sendiri, misalnya alamat sekolah. Tampil juga di halaman siswa.</p>${waBtn('Saya ingin mengaktifkan akun berbayar / kustom judul aplikasi', 'w-full')}`; return; }
    const inp = (id, lb, v, ph) => `<div><label class="block text-[11px] font-bold text-slate-600 mb-1">${lb}</label><input id="${id}" value="${esc(v)}" placeholder="${esc(ph)}" class="w-full px-3 py-2 rounded-lg border text-sm"></div>`;
    c.innerHTML = `${head}${inp('br-t', 'Judul aplikasi (kosong = nama sekolah dari profil)', U.brandTitle || '', U.school)}${inp('br-s', 'Teks di bawah judul (mis. alamat sekolah)', U.brandTagline || '', 'Jl. Merdeka No. 1, Bandung')}<div><label class="block text-[11px] font-bold text-slate-600 mb-1">Logo di samping judul (maks. 100 KB, bawaan: logo aplikasi)</label><div class="flex items-center gap-2 flex-wrap"><div id="br-pv" class="w-10 h-10 rounded-xl bg-amber-300 flex items-center justify-center overflow-hidden border"></div><label class="px-3 py-1.5 bg-sky-100 text-sky-800 rounded-lg text-[11px] font-bold cursor-pointer">Unggah Logo<input id="br-file" type="file" accept="image/*" class="hidden"></label><button type="button" id="br-def" class="px-3 py-1.5 bg-slate-100 rounded-lg text-[11px] font-bold">Pakai logo bawaan</button></div></div><button id="br-save" class="px-4 py-2 bg-brand-700 text-white font-bold rounded-xl text-xs">💾 Simpan Tampilan</button>`;
    let logoUrl = U.brandLogo || ''; const pv = () => { $('br-pv').innerHTML = logoUrl ? `<img src="${esc(logoUrl)}" class="w-full h-full object-cover">` : '📝'; }; pv();
    $('br-def').onclick = () => { logoUrl = ''; pv(); };
    $('br-file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; showL('Mengunggah logo...');
      try { const blob = await shrink(f, 100 * 1024, [256, 192, 128, 96]), r = await fetch('/api/upload?kind=logo', { method: 'POST', headers: { authorization: 'Bearer ' + await auth.currentUser.getIdToken(true), 'x-device-id': DID, 'content-type': blob.type }, body: blob }), j = await r.json(); if (!r.ok) throw new Error(j.error || 'Gagal unggah logo'); logoUrl = j.url; pv(); toast('Logo terunggah. Klik Simpan Tampilan.', 'success'); }
      catch (er) { toast(er.message, 'error'); } finally { hideL(); } };
    $('br-save').onclick = async () => { try { await ref(auth.currentUser.uid).update({ brandTitle: $('br-t').value.trim(), brandTagline: $('br-s').value.trim(), brandLogo: logoUrl }); await load(auth.currentUser.uid); applyBrand(brandOf(U)); toast('Tampilan tersimpan', 'success'); } catch (e) { toast('Gagal: ' + e.message, 'error'); } };
  }
  function waTexts() {   // teks siap pakai untuk WhatsApp Business, dibuat dari pengaturan panel Admin
    const app = location.host || 'kuis', tr = (CFG.tarif || '').trim() || '[isi tarif di panel Admin]', pay = (CFG.payInfo || '').trim() || '[isi info pembayaran di panel Admin]', hrs = (CFG.workHours || '').trim() || '[isi jam kerja di panel Admin]';
    return [
      ['Pesan Sambutan', 'Alat bisnis → Pesan sambutan', `Halo 👋 Terima kasih sudah menghubungi Admin Platform Kuis (${app}).\nMohon sertakan: *nama*, *sekolah*, *email Gmail* yang dipakai login, dan kebutuhan Anda (tambah kuota / perangkat / mapel-kelas / akun berbayar).\nKami membalas pada jam kerja: ${hrs}.`],
      ['Pesan di Luar Jam Kerja', 'Alat bisnis → Pesan jauh', `Terima kasih, pesan Anda sudah kami terima 🙏\nSaat ini admin sedang di luar jam kerja (${hrs}). Kami akan membalas secepatnya.\nAgar lebih cepat, sertakan nama, sekolah, dan email Gmail Anda.`],
      ['/tarif', 'Balasan cepat', `*Tarif Akses*\n${tr}\n\n*Pembayaran*\n${pay}\n\nSetelah membayar, kirim bukti transfer beserta email Gmail yang dipakai login. Akses diaktifkan pada jam kerja (${hrs}).`],
      ['/akses', 'Balasan cepat', `*Akses Terbatas (gratis)*\n• ${CFG.defQuiz} link soal\n• ${CFG.defImg} unggah gambar (total semua kuis)\n• ${CFG.maxDevices} perangkat per akun\n• ${CFG.defMapel} mata pelajaran & ${CFG.defKelas} kelas\nSiswa bebas tanpa batas.${CFG.promo ? '\n\n🎉 Saat ini sedang *MODE PROMO*: link dan unggah gambar tanpa batas untuk guru yang profilnya lengkap.' : ''}\n\nUntuk menambah akses, ketik /tarif.`],
      ['/kuota', 'Balasan cepat', `Kuota link soal / unggah gambar akun Anda sudah habis (batas gratis: ${CFG.defQuiz} link dan ${CFG.defImg} gambar).\nKuota tidak bertambah otomatis. Silakan pilih paket di bawah, lalu kami tambahkan kuota akun Anda.\n\n${tr}\n\nMohon kirim email Gmail Anda.`],
      ['/perangkat', 'Balasan cepat', `Satu akun dibatasi ${CFG.maxDevices} perangkat. Perangkat tambahan perlu izin admin.\nMohon kirim: *email Gmail* dan *jenis perangkat* (mis. Android – Chrome). Setelah kami izinkan, buka aplikasi lalu tekan "Cek lagi".`],
      ['/profil', 'Balasan cepat', `Data profil dikunci demi keamanan. Perubahan nama sekolah / nama guru / NIP dan penambahan mapel atau kelas hanya bisa dilakukan admin.\nAkun gratis dibatasi ${CFG.defMapel} mapel dan ${CFG.defKelas} kelas; penambahan mengikuti paket (ketik /tarif).\nMohon kirim data baru beserta email Gmail Anda.`],
      ['/duplikat', 'Balasan cepat', `Pendaftaran profil ditolak karena profil yang sama (nama guru + sekolah, atau NIP) sudah terdaftar di akun Gmail lain. Satu profil hanya untuk satu akun.\nJika Anda ingin pindah akun, kirim email Gmail lama dan baru beserta identitas guru. Admin akan membantu memindahkannya.`],
      ['/kustom', 'Balasan cepat', `Fitur kustom judul aplikasi (nama sekolah), teks alamat, dan logo (maks. 100 KB) tersedia untuk *akun berbayar*.\nKetik /tarif untuk melihat paket.`],
      ['/aktif', 'Balasan cepat', `Akses Anda sudah diaktifkan ✅\nSilakan keluar lalu masuk lagi (atau muat ulang halaman) agar perubahan terbaca. Terima kasih 🙏`],
      ['/terima', 'Balasan cepat', `Terima kasih sudah menggunakan Platform Kuis 🙏 Semoga bermanfaat untuk kegiatan belajar mengajar. Jika ada kendala, silakan hubungi kami lagi.`]
    ];
  }
  async function load(uid) {
    const [u, c, a] = await Promise.all([ref(uid).get(), db.collection('config').doc('app').get().catch(() => null), db.collection('admins').doc(uid).get().catch(() => null)]);
    if (c && c.exists) CFG = { ...CFG, ...c.data() }; ADMIN = !!(a && a.exists); U = u.exists ? u.data() : null; return U;
  }
  /* ---------- overlay ---------- */
  function ov(html) {
    let o = $('acc-ov'); if (!o) { o = document.createElement('div'); o.id = 'acc-ov'; o.className = 'fixed inset-0 z-[200] bg-slate-900/70 flex items-center justify-center p-4'; document.body.appendChild(o); }
    o.innerHTML = `<div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-3">${html}</div>`; return o;
  }
  const closeOv = () => { const o = $('acc-ov'); if (o) o.remove(); };
  function block(title, msg, reason) {
    ov(`<h3 class="text-lg font-extrabold text-slate-800">${esc(title)}</h3><p class="text-sm text-slate-600">${esc(msg)}</p>${waBtn(reason || 'Saya perlu bantuan akses akun', 'w-full')}<div class="flex gap-2"><button id="acc-re" class="flex-1 py-2.5 bg-brand-700 text-white font-bold rounded-xl text-sm">Cek lagi</button><button id="acc-out" class="flex-1 py-2.5 bg-slate-100 font-bold rounded-xl text-sm">Keluar</button></div>`);
    $('acc-re').onclick = () => gate(); $('acc-out').onclick = async () => { await auth.signOut(); closeOv(); location.reload(); };
  }
  const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''), dig = x => String(x || '').replace(/[^0-9]/g, '');
  const keysOf = (school, name, nip) => ['n_' + norm(name) + '_' + norm(school)].concat(dig(nip) ? ['p_' + dig(nip)] : []);
  const list = x => String(x || '').split(/[,;\n]/).map(v => v.trim()).filter(Boolean);
  function profileForm() {
    const mM = U.maxMapel || 1, mK = U.maxKelas || 1;
    const f = (id, lb, v, ph) => `<div><label class="block text-[11px] font-bold text-slate-600 mb-1">${lb}</label><input id="${id}" value="${esc(v)}" placeholder="${ph || ''}" class="w-full px-3 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-brand-500"></div>`;
    ov(`<h3 class="text-lg font-extrabold text-slate-800">Lengkapi Profil Guru</h3><p class="text-xs text-slate-500">Wajib diisi sebelum membuat soal. Satu profil hanya untuk satu akun Gmail. Akun ini dibatasi <b>${mM} mata pelajaran</b> dan <b>${mK} kelas</b>. Setelah disimpan, profil terkunci: perubahan dan penambahan mapel/kelas memerlukan izin admin.</p>${f('pf-school', 'Nama Sekolah *', U.school)}${f('pf-name', 'Nama Guru *', U.teacherName || U.displayName)}${f('pf-nip', 'NIP (jika ada)', U.nip, 'Kosongkan bila tidak ada')}<div><label class="block text-[11px] font-bold text-slate-600 mb-1">Jenis Guru *</label><select id="pf-role" class="w-full px-3 py-2.5 rounded-xl border text-sm bg-white"><option value="guru_mapel">Guru Mata Pelajaran</option><option value="guru_kelas">Guru Kelas</option></select></div><div id="pf-mapel-box">${f('pf-mapel', 'Mata Pelajaran yang diampu *', (U.mapel || []).join(', '), mM > 1 ? 'Pisahkan dengan koma (maks ' + mM + ')' : 'Contoh: Matematika')}</div>${f('pf-kelas', 'Kelas yang diampu *', (U.kelas || []).join(', '), mK > 1 ? 'Pisahkan dengan koma (maks ' + mK + ')' : 'Contoh: 6A atau VII-B')}<div id="pf-err"></div><button id="pf-save" class="w-full py-3 bg-brand-700 text-white font-bold rounded-xl">Simpan & Lanjut</button><button id="acc-out" class="w-full py-2 text-xs text-slate-500">Keluar</button>`);
    $('pf-role').onchange = () => $('pf-mapel-box').classList.toggle('hidden', $('pf-role').value === 'guru_kelas');
    $('acc-out').onclick = async () => { await auth.signOut(); closeOv(); location.reload(); };
    $('pf-save').onclick = async () => {
      const school = $('pf-school').value.trim(), name = $('pf-name').value.trim(), nip = $('pf-nip').value.trim(), role = $('pf-role').value;
      const mapel = role === 'guru_mapel' ? list($('pf-mapel').value) : [], kelas = list($('pf-kelas').value);
      if (!school || !name) { toast('Nama sekolah dan nama guru wajib diisi!', 'warn'); return; }
      if (role === 'guru_mapel' && !mapel.length) { toast('Isi minimal satu mata pelajaran!', 'warn'); return; }
      if (!kelas.length) { toast('Isi kelas yang diampu!', 'warn'); return; }
      const uid = auth.currentUser.uid, keys = keysOf(school, name, nip), err = $('pf-err');
      const box = (t, why) => { err.innerHTML = `<div class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-2">${t}${waBtn(why, 'w-full')}</div>`; };
      if (mapel.length > mM || kelas.length > mK) { box(`<b>Melebihi batas akun.</b> Akun ini hanya boleh ${mM} mata pelajaran dan ${mK} kelas. Untuk menambah, hubungi admin.`, 'Saya ingin menambah jumlah mapel/kelas di akun saya'); return; }
      const dup = () => box('<b>Pendaftaran profil ditolak.</b> Profil dengan nama guru + sekolah yang sama (atau NIP yang sama) sudah terdaftar pada akun Gmail lain. Satu profil hanya untuk satu akun.', 'Pendaftaran profil saya ditolak karena sudah terdaftar di akun lain: ' + name + ' / ' + school);
      try {
        const snaps = await Promise.all(keys.map(k => db.collection('profileKeys').doc(k).get()));
        if (snaps.some(s => s.exists && s.data().uid !== uid)) { dup(); return; }
        const b = db.batch(); b.update(ref(uid), { school, teacherName: name, nip, displayName: name, role, mapel, kelas, profileDone: true });
        keys.forEach((k, i) => { if (!snaps[i].exists) b.set(db.collection('profileKeys').doc(k), { uid, ts: FV().serverTimestamp() }); });
        await b.commit();
        toast('Profil tersimpan!', 'success'); closeOv(); await load(uid); setup();
      } catch (e) { if (/permission|already exists/i.test(e.message)) dup(); else toast('Gagal menyimpan: ' + e.message, 'error'); }
    };
  }
  /* ---------- gerbang akses ---------- */
  async function gate() {
    const user = auth.currentUser; if (!user || busy) return; busy = true;
    try {
      await load(user.uid);
      if (!U) {
        await ref(user.uid).set({ uid: user.uid, email: user.email || '', displayName: user.displayName || '', school: '', teacherName: user.displayName || '', nip: '', profileDone: false, status: 'active', quotaQuiz: CFG.defQuiz, quotaImg: CFG.defImg, maxDevices: CFG.maxDevices, maxMapel: CFG.defMapel, maxKelas: CFG.defKelas, usedQuiz: 0, usedImg: 0, devices: [entry()], pending: [], createdAt: FV().serverTimestamp() });
        await load(user.uid);
      }
      if (!ADMIN) {
        if (U.status !== 'active') return block('Akun dinonaktifkan', 'Akun Anda dinonaktifkan oleh admin. Hubungi admin untuk mengaktifkan kembali.', 'Akun saya dinonaktifkan, mohon dibantu mengaktifkan kembali');
        if (!U.devices.some(d => d.id === DID)) {
          if (U.devices.length < U.maxDevices) { await ref(user.uid).update({ devices: FV().arrayUnion(entry()) }); await load(user.uid); }
          else { if (!(U.pending || []).some(d => d.id === DID)) await ref(user.uid).update({ pending: FV().arrayUnion(entry()) });
            return block('Batas perangkat tercapai', `Akun ini sudah dipakai di ${U.maxDevices} perangkat. Perangkat ini (${label()}) menunggu izin admin.`, 'Perangkat baru saya (' + label() + ') menunggu izin admin'); }
        }
      }
      if (!U.profileDone) return profileForm();
      closeOv(); setup();
    } catch (e) { toast('Gagal memuat akun: ' + e.message, 'error'); } finally { busy = false; }
  }
  const quizLeft = () => CFG.promo || ADMIN ? '∞' : Math.max(0, U.quotaQuiz - U.usedQuiz), imgLeft = () => CFG.promo || ADMIN ? '∞' : Math.max(0, U.quotaImg - U.usedImg);
  function bar() {
    const d = $('s-dash'); if (!d || !U) return; let b = $('acc-bar');
    if (!b) { b = document.createElement('div'); b.id = 'acc-bar'; b.className = 'text-[11px] font-semibold rounded-xl px-3 py-2 border'; d.prepend(b); }
    b.className = 'text-[11px] font-semibold rounded-xl px-3 py-2 border ' + (CFG.promo ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800');
    const t = `${CFG.promo ? '🎉 MODE PROMO — akses tanpa batas' : '🔒 Akses terbatas'} • Link soal: ${U.usedQuiz}/${CFG.promo || ADMIN ? '∞' : U.quotaQuiz} • Gambar: ${U.usedImg}/${CFG.promo || ADMIN ? '∞' : U.quotaImg} • Perangkat: ${U.devices.length}/${U.maxDevices}${ADMIN ? ' • ADMIN' : ''}`, l = waLink('');
    b.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2"><span>${esc(t)}</span>${l ? `<a href="${l}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 bg-[#25D366] text-white rounded-lg pl-1 pr-2.5 py-1 font-bold"><span class="bg-white rounded-full leading-none">${WA_ICON}</span>Hubungi Admin</a>` : ''}</div>`;
  }
  function setup() { bar(); applyScope(); brandCard(); applyBrand(brandOf(U)); if (typeof RPT !== 'undefined') RPT.showProfile(U && { school: U.school, teacher: U.teacherName, nip: U.nip, role: U.role, mapel: U.mapel, kelas: U.kelas, maxMapel: U.maxMapel || 1, maxKelas: U.maxKelas || 1 }); if (ADMIN && !adminInit) initAdmin(); updImg(); }
  const profKelas = () => (U && U.profileDone && !ADMIN) ? (U.kelas || []) : [];
  const classAllowed = c => { const k = profKelas().map(norm); return !k.length || k.includes(norm(c)) || norm(c) === 'umum'; };
  function applyScope() {   // sinkronkan form kuis dengan profil: 1 mapel / 1 kelas untuk akun gratis
    if (!U || !U.profileDone || ADMIN) return;
    const sj = $('i-subj'), cl = $('i-cls'), tg = $('i-target'), mp = U.mapel || [], kl = U.kelas || [];
    if (sj && U.role === 'guru_mapel' && mp.length) { if (mp.length === 1) { sj.value = mp[0]; sj.readOnly = true; sj.title = 'Mapel dikunci sesuai profil'; } else if (!mp.some(m => norm(m) === norm(sj.value))) sj.value = mp[0]; sj.classList.add('bg-slate-100'); }
    if (cl && kl.length) { if (kl.length === 1) { cl.value = kl[0]; cl.readOnly = true; cl.title = 'Kelas dikunci sesuai profil'; } else if (!cl.value.trim()) cl.value = kl.join(', '); cl.classList.add('bg-slate-100'); if (tg && !tg.value.trim()) tg.value = 'Kelas ' + kl.join(', '); }
  }
  const scopeIssue = () => {
    if (ADMIN || !U || !U.profileDone) return '';
    if (U.role === 'guru_mapel' && (U.mapel || []).length) { const sj = norm(($('i-subj') || {}).value); if (sj && !(U.mapel).some(m => norm(m) === sj)) return `Mata pelajaran "${$('i-subj').value.trim()}" tidak ada di profil Anda (${U.mapel.join(', ')}).`; }
    if ((U.kelas || []).length) { const ks = list(($('i-cls') || {}).value).filter(c => c.toLowerCase() !== 'umum'); const bad = ks.filter(c => !U.kelas.map(norm).includes(norm(c))); if (bad.length) return `Kelas ${bad.join(', ')} tidak ada di profil Anda (${U.kelas.join(', ')}).`; }
    return '';
  };
  async function canPublish() {
    const u = auth.currentUser; if (!u) return false; await load(u.uid);
    if (!U || !U.profileDone || (!ADMIN && (U.status !== 'active' || !U.devices.some(d => d.id === DID)))) { await gate(); return false; }
    applyScope(); const sc = scopeIssue(); if (sc) { limit('Di luar cakupan profil', sc + ' Menambah mapel atau kelas memerlukan izin admin.', 'Saya ingin menambah mapel/kelas: ' + sc); return false; }
    if (!ADMIN && !CFG.promo && U.usedQuiz >= U.quotaQuiz) { limit('Kuota link soal habis', `Anda sudah memakai ${U.usedQuiz} dari ${U.quotaQuiz} link soal. Hubungi admin untuk menambah akses.`, `Kuota link soal saya habis (${U.usedQuiz}/${U.quotaQuiz}), saya ingin menambah akses`); return false; }
    return true;
  }
  async function refresh() { if (auth.currentUser) { await load(auth.currentUser.uid); bar(); updImg(); } }

  /* ---------- gambar soal ---------- */
  function updImg() {
    const box = $('simg-box'); if (!box || !U) return; const q = typeof PQ !== 'undefined' && PQ[eIdx];
    $('simg-pv').innerHTML = q && q.img ? `<img src="${esc(q.img)}" class="max-h-28 rounded-lg border mb-1">` : '';
    $('simg-rm').classList.toggle('hidden', !(q && q.img)); $('simg-posbox').classList.toggle('hidden', !(q && q.img)); if (q && q.img) $('simg-pos').value = q.imgPos || 'atas'; $('simg-info').textContent = `Maks. 200 KB/gambar • Sisa unggah: ${imgLeft()}${CFG.promo || ADMIN ? '' : ' dari ' + U.quotaImg}`;
  }
  const IMG_MAX = 200 * 1024;   // batas unggah gambar: 200 KB
  async function shrink(file, limit = IMG_MAX, dims = [1280, 1024, 800, 640, 480]) {
    const bm = await createImageBitmap(file);
    for (const dim of dims) {
      const sc = Math.min(1, dim / Math.max(bm.width, bm.height)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(bm.width * sc)); cv.height = Math.max(1, Math.round(bm.height * sc));
      cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height);
      for (const t of ['image/webp', 'image/jpeg']) for (const qy of [.8, .65, .5, .4]) { const b = await new Promise(r => cv.toBlob(r, t, qy)); if (b && b.type === t && b.size <= limit - 4096) return b; }
    }
    throw new Error(`Gambar tidak bisa dikecilkan hingga di bawah ${Math.round(limit / 1024)} KB. Gunakan gambar yang lebih sederhana.`);
  }
  async function upload(file) {
    await refresh(); if (!ADMIN && !CFG.promo && U.usedImg >= U.quotaImg) { limit('Kuota unggah gambar habis', `Anda sudah memakai ${U.usedImg} dari ${U.quotaImg} unggahan gambar. Hubungi admin untuk menambah akses.`, `Kuota unggah gambar saya habis (${U.usedImg}/${U.quotaImg}), saya ingin menambah akses`); return; }
    showL('Mengunggah gambar...');
    try { const blob = await shrink(file), r = await fetch('/api/upload', { method: 'POST', headers: { authorization: 'Bearer ' + await auth.currentUser.getIdToken(true), 'x-device-id': DID, 'content-type': blob.type }, body: blob }), j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Gagal unggah'); PQ[eIdx].img = j.url; toast('Gambar terunggah', 'success');
    } catch (e) { if (/kuota|perangkat|dinonaktifkan/i.test(e.message)) limit('Akses dibatasi', e.message + '.', 'Saya terkendala: ' + e.message); else toast(e.message, 'error'); } finally { hideL(); await refresh(); }
  }
  function initImgUI() {
    const sq = $('sq'); if (!sq || $('simg-box')) return;
    sq.parentElement.insertAdjacentHTML('beforeend', '<div id="simg-box" class="mt-2 space-y-1"><div id="simg-pv"></div><div class="flex items-center gap-2 flex-wrap"><label class="px-3 py-1.5 bg-sky-100 text-sky-800 rounded-lg text-[11px] font-bold cursor-pointer">🖼️ Tambah / Ganti Gambar<input id="simg-file" type="file" accept="image/*" class="hidden"></label><button id="simg-rm" type="button" class="hidden px-3 py-1.5 bg-rose-100 text-rose-700 rounded-lg text-[11px] font-bold">Hapus gambar</button><span id="simg-info" class="text-[10px] text-slate-500"></span></div><div id="simg-posbox" class="hidden flex items-center gap-2 flex-wrap text-[11px]"><label class="font-bold text-slate-600">Posisi gambar</label><select id="simg-pos" class="px-2 py-1 rounded-lg border bg-white"><option value="atas">Atas (teks di bawah)</option><option value="bawah">Bawah (teks di atas)</option><option value="kiri">Kiri (teks di kanan)</option><option value="kanan">Kanan (teks di kiri)</option><option value="tengah">Tengah (teks atas &amp; bawah)</option><option value="sisi">Tengah (teks kiri &amp; kanan)</option></select><span class="text-slate-500">Untuk posisi tengah, pindahkan penanda {gambar} ke tempat gambar di teks soal.</span></div></div>');
    $('simg-file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) upload(f); };
    $('simg-file').onclick = e => { if (U && !ADMIN && !CFG.promo && U.usedImg >= U.quotaImg) { e.preventDefault(); limit('Kuota unggah gambar habis', `Anda sudah memakai ${U.usedImg} dari ${U.quotaImg} unggahan gambar. Hubungi admin untuk menambah akses.`, `Kuota unggah gambar saya habis (${U.usedImg}/${U.quotaImg}), saya ingin menambah akses`); } };
    $('simg-pos').onchange = () => { const q = PQ[eIdx]; q.imgPos = $('simg-pos').value; if ((q.imgPos === 'tengah' || q.imgPos === 'sisi') && !$('sq').value.includes('{gambar}')) { $('sq').value = $('sq').value.trim() + '\n{gambar}\n'; toast('Pindahkan penanda {gambar} ke posisi gambar yang diinginkan di teks soal.', 'info'); } };
    $('simg-rm').onclick = () => { delete PQ[eIdx].img; updImg(); };
  }
  /* ---------- panel admin ---------- */
  async function initAdmin() {
    adminInit = true; const tabs = document.querySelector('.gt').parentElement, host = $('tab-stat').parentElement;
    const tb = document.createElement('button'); tb.className = 'gt px-4 py-3 text-xs font-bold border-b-[3px] border-transparent text-slate-500 whitespace-nowrap transition'; tb.textContent = '🛡️ Admin'; tabs.appendChild(tb);
    const pn = document.createElement('div'); pn.id = 'tab-admin'; pn.className = 'gtc hidden space-y-4'; host.appendChild(pn);
    tb.onclick = () => { document.querySelectorAll('.gt').forEach(x => { x.classList.remove('border-brand-600', 'text-brand-800', 'bg-white'); x.classList.add('border-transparent', 'text-slate-500'); }); tb.classList.add('border-brand-600', 'text-brand-800', 'bg-white'); document.querySelectorAll('.gtc').forEach(x => x.classList.add('hidden')); pn.classList.remove('hidden'); renderAdmin(); };
  }
  async function renderAdmin() {
    const pn = $('tab-admin'); pn.innerHTML = '<p class="text-sm text-slate-400">Memuat...</p>';
    try {
      const snap = await db.collection('users').get(), us = []; snap.forEach(d => us.push(d.data())); us.sort((a, b) => (a.school || '').localeCompare(b.school || '') || (a.teacherName || '').localeCompare(b.teacherName || ''));
      const nipCount = {}; us.forEach(u => { if (u.nip) nipCount[u.nip] = (nipCount[u.nip] || 0) + 1; });
      const inp = (id, lb, v) => `<div><label class="block text-[10px] font-bold text-slate-600">${lb}</label><input id="${id}" type="number" min="0" value="${v}" class="w-24 px-2 py-1.5 border rounded-lg text-sm"></div>`;
      let h = `<div class="bg-white border rounded-xl p-4 space-y-3"><h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-700">⚙️ Mode Akses</h4><label class="flex items-center gap-2 text-sm font-bold"><input type="checkbox" id="ad-promo" ${CFG.promo ? 'checked' : ''}> 🎉 Mode Promo (semua guru yang profilnya lengkap: akses tanpa batas)</label><div class="flex flex-wrap gap-3 items-end">${inp('ad-q', 'Kuota link soal (default)', CFG.defQuiz)}${inp('ad-i', 'Kuota gambar (default)', CFG.defImg)}${inp('ad-d', 'Maks perangkat (default)', CFG.maxDevices)}${inp('ad-m', 'Maks mapel (default)', CFG.defMapel)}${inp('ad-k', 'Maks kelas (default)', CFG.defKelas)}${inp('ad-gb', 'Kapasitas storage (GB)', CFG.storageGB || 10)}<button id="ad-save" class="px-4 py-2 bg-brand-700 text-white font-bold rounded-lg text-xs">💾 Simpan</button></div><p class="text-[10px] text-slate-500">Default hanya berlaku untuk pendaftar baru. Pengguna lama diubah lewat tombol "Atur" pada tabelnya.</p></div>`;
      h += `<div class="bg-white border rounded-xl p-4 space-y-3"><h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-700">📞 Kontak WhatsApp, Templat Pesan & Tarif</h4><div><label class="block text-[10px] font-bold text-slate-600">Nomor WhatsApp Admin</label><input id="ad-wa" value="${esc(CFG.waNumber)}" placeholder="08123456789 atau 628123456789" class="w-full px-3 py-2 border rounded-lg text-sm"></div><div><label class="block text-[10px] font-bold text-slate-600">Templat pesan (variabel: {nama} {sekolah} {email} {alasan})</label><textarea id="ad-wat" rows="3" class="w-full px-3 py-2 border rounded-lg text-sm">${esc(CFG.waTemplate)}</textarea></div><div><label class="block text-[10px] font-bold text-slate-600">Tarif akses (satu paket per baris)</label><textarea id="ad-tarif" rows="4" placeholder="Paket 1 bulan - Rp ...&#10;Paket 1 semester - Rp ..." class="w-full px-3 py-2 border rounded-lg text-sm">${esc(CFG.tarif)}</textarea></div><div class="grid sm:grid-cols-2 gap-3"><div><label class="block text-[10px] font-bold text-slate-600">Info pembayaran (rekening / e-wallet)</label><textarea id="ad-pay" rows="2" placeholder="BCA 123456789 a.n. Nama" class="w-full px-3 py-2 border rounded-lg text-sm">${esc(CFG.payInfo)}</textarea></div><div><label class="block text-[10px] font-bold text-slate-600">Jam kerja admin</label><textarea id="ad-hours" rows="2" placeholder="Senin–Jumat 08.00–16.00 WIB" class="w-full px-3 py-2 border rounded-lg text-sm">${esc(CFG.workHours)}</textarea></div></div><div class="flex flex-wrap gap-2"><button id="ad-wa-save" class="px-4 py-2 bg-brand-700 text-white font-bold rounded-lg text-xs">💾 Simpan Kontak & Tarif</button><button id="ad-wa-test" class="px-4 py-2 bg-[#25D366] text-white font-bold rounded-lg text-xs">Uji Tautan WA</button></div></div>`;
      h += `<details class="bg-white border rounded-xl p-4"><summary class="cursor-pointer text-xs font-extrabold uppercase tracking-wider text-slate-700">💬 Teks Siap Pakai WhatsApp Business (dibuat dari pengaturan di atas)</summary><p class="text-[11px] text-slate-500 my-2">Salin ke aplikasi WhatsApp Business: <b>Alat bisnis → Pesan sambutan / Pesan jauh / Balasan cepat</b>. Setelah mengubah tarif, kuota default, atau info pembayaran, simpan lalu salin ulang teks yang berubah.</p><div class="space-y-3">${waTexts().map((w, i) => `<div class="border rounded-lg p-2"><div class="flex items-center justify-between gap-2 mb-1"><div><span class="font-bold text-sm">${esc(w[0])}</span> <span class="text-[10px] text-slate-400">${esc(w[1])}</span></div><button data-a="cpwa" data-t="wat-${i}" class="px-2 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold">📋 Salin</button></div><textarea id="wat-${i}" readonly rows="${Math.min(9, 2 + w[2].split('\n').length)}" class="w-full px-2 py-1 border rounded text-xs bg-slate-50">${esc(w[2])}</textarea></div>`).join('')}</div></details>`;
      const total = us.reduce((a, u) => a + (u.usedBytes || 0), 0), imgs = us.reduce((a, u) => a + (u.usedImg || 0), 0), cap = (CFG.storageGB || 10) * 1073741824, pct = total / cap * 100;
      h += `<div class="bg-white border rounded-xl p-4 space-y-2"><h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-700">💾 Kapasitas Penyimpanan Gambar (R2)</h4><div class="flex justify-between text-sm"><span>Terpakai <b>${fmt(total)}</b> dari <b>${CFG.storageGB || 10} GB</b></span><b>${pct.toFixed(2)}%</b></div><div class="h-3 bg-slate-200 rounded-full overflow-hidden"><div class="h-full ${pct >= 95 ? 'bg-rose-600' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-600'}" style="width:${Math.min(100, pct).toFixed(2)}%"></div></div><p class="text-[11px] text-slate-500">Sisa ${fmt(Math.max(0, cap - total))} • perkiraan ±${Math.floor(Math.max(0, cap - total) / 204800).toLocaleString('id-ID')} gambar lagi (asumsi 200 KB/gambar) • total ${imgs} unggahan${imgs ? ', rata-rata ' + fmt(Math.round(total / imgs)) : ''}. Hanya unggahan sejak fitur ini aktif yang terhitung; gambar yang diganti/dihapus tetap memakai ruang.</p></div>`;
      h += `<div class="flex items-center gap-2"><input id="ad-find" placeholder="Cari nama / sekolah / email..." class="flex-1 px-3 py-2 border rounded-xl text-sm"><span class="text-xs font-bold text-slate-500">${us.length} pengguna</span></div><div class="overflow-x-auto"><table class="w-full text-xs border-collapse" id="ad-tbl"><thead><tr class="bg-emerald-100"><th class="border p-1.5 text-left">Guru / Sekolah</th><th class="border p-1.5">Status</th><th class="border p-1.5">Link</th><th class="border p-1.5">Gambar</th><th class="border p-1.5">Storage</th><th class="border p-1.5 text-left">Perangkat</th><th class="border p-1.5">Aksi</th></tr></thead><tbody>`;
      us.forEach(u => { const pend = u.pending || [];
        h += `<tr class="align-top" data-s="${esc((u.teacherName + ' ' + u.school + ' ' + u.email).toLowerCase())}"><td class="border p-1.5"><b>${esc(u.teacherName || u.displayName)}</b>${u.plan === 'paid' ? ' <span class="px-1.5 rounded bg-amber-100 text-amber-800 font-bold">BERBAYAR</span>' : ''}${u.profileDone ? '' : ' <span class="text-rose-600">(profil belum lengkap)</span>'}<br>${esc(u.school || '-')}<br>${u.role ? (u.role === 'guru_kelas' ? 'Guru Kelas' : 'Mapel: ' + esc((u.mapel || []).join(', '))) + ' • Kelas: ' + esc((u.kelas || []).join(', ')) + ` <span class="text-slate-400">(${(u.mapel || []).length}/${u.maxMapel || 1} mapel, ${(u.kelas || []).length}/${u.maxKelas || 1} kelas)</span>` : '<span class="text-amber-600">mapel/kelas belum diisi</span>'}<br><span class="text-slate-500">NIP: ${esc(u.nip || '-')} • ${esc(u.email)}</span>${u.nip && nipCount[u.nip] > 1 ? ' <span class="text-rose-600 font-bold">⚠ NIP ganda</span>' : ''}${us.some(o => o.uid !== u.uid && norm(o.school) === norm(u.school) && norm(u.teacherName) && (norm(o.teacherName).includes(norm(u.teacherName)) || norm(u.teacherName).includes(norm(o.teacherName)))) ? ' <span class="text-amber-600 font-bold">⚠ nama mirip</span>' : ''}</td><td class="border p-1.5 text-center"><span class="px-2 py-0.5 rounded-full font-bold ${u.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">${u.status === 'active' ? 'Aktif' : 'Diblokir'}</span></td><td class="border p-1.5 text-center">${u.usedQuiz}/${u.quotaQuiz}</td><td class="border p-1.5 text-center">${u.usedImg}/${u.quotaImg}</td><td class="border p-1.5 text-center whitespace-nowrap">${fmt(u.usedBytes || 0)}</td><td class="border p-1.5">${(u.devices || []).map(d => `<div>✅ ${esc(d.label)} <button data-a="rmdev" data-u="${u.uid}" data-d="${esc(d.id)}" class="text-rose-600 font-bold">×</button></div>`).join('')}${pend.map(d => `<div class="text-amber-700">⏳ ${esc(d.label)} <button data-a="ok" data-u="${u.uid}" data-d="${esc(d.id)}" class="px-1.5 bg-emerald-600 text-white rounded">Izinkan</button> <button data-a="no" data-u="${u.uid}" data-d="${esc(d.id)}" class="px-1.5 bg-slate-200 rounded">Tolak</button></div>`).join('')}<span class="text-slate-400">${(u.devices || []).length}/${u.maxDevices}</span></td><td class="border p-1.5 text-center space-y-1"><button data-a="tog" data-u="${u.uid}" class="block w-full px-2 py-1 rounded font-bold ${u.status === 'active' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}">${u.status === 'active' ? 'Blokir' : 'Aktifkan'}</button><button data-a="lim" data-u="${u.uid}" class="block w-full px-2 py-1 rounded bg-slate-100 font-bold">Atur</button><button data-a="plan" data-u="${u.uid}" class="block w-full px-2 py-1 rounded bg-amber-100 text-amber-800 font-bold">${u.plan === 'paid' ? 'Jadikan Gratis' : 'Jadikan Berbayar'}</button><button data-a="prof" data-u="${u.uid}" class="block w-full px-2 py-1 rounded bg-sky-100 text-sky-800 font-bold">Ubah Profil</button></td></tr>`; });
      pn.innerHTML = h + '</tbody></table></div>';
      const by = id => us.find(u => u.uid === id), upd = async (id, o) => { await ref(id).update(o); renderAdmin(); };
      $('ad-find').oninput = e => document.querySelectorAll('#ad-tbl tbody tr').forEach(r => r.classList.toggle('hidden', !r.dataset.s.includes(e.target.value.toLowerCase())));
      $('ad-save').onclick = async () => { await db.collection('config').doc('app').set({ promo: $('ad-promo').checked, defQuiz: +$('ad-q').value || 0, defImg: +$('ad-i').value || 0, maxDevices: Math.max(1, +$('ad-d').value || 1), defMapel: Math.max(1, +$('ad-m').value || 1), defKelas: Math.max(1, +$('ad-k').value || 1), storageGB: Math.max(1, +$('ad-gb').value || 10) }, { merge: true }); await refresh(); toast('Pengaturan tersimpan', 'success'); renderAdmin(); };
      $('ad-wa-save').onclick = async () => { await db.collection('config').doc('app').set({ waNumber: $('ad-wa').value.trim(), waTemplate: $('ad-wat').value, tarif: $('ad-tarif').value, payInfo: $('ad-pay').value.trim(), workHours: $('ad-hours').value.trim() }, { merge: true }); await refresh(); toast('Kontak & tarif tersimpan', 'success'); renderAdmin(); };
      $('ad-wa-test').onclick = () => { const l = waLink('Ini pesan uji dari panel admin'); l ? window.open(l, '_blank') : toast('Isi nomor WhatsApp lalu simpan dulu', 'warn'); };
      pn.onclick = async e => { const b = e.target.closest('button[data-a]'); if (!b) return; if (b.dataset.a === 'cpwa') { copyT($(b.dataset.t).value); return; } const u = by(b.dataset.u), a = b.dataset.a, d = b.dataset.d; if (!u) return;
        try {
          if (a === 'plan') await upd(u.uid, { plan: u.plan === 'paid' ? 'free' : 'paid' });
          else if (a === 'tog') await upd(u.uid, { status: u.status === 'active' ? 'blocked' : 'active' });
          else if (a === 'lim') { const q = prompt('Kuota link soal', u.quotaQuiz); if (q === null) return; const i = prompt('Kuota gambar', u.quotaImg); if (i === null) return; const m = prompt('Maks perangkat', u.maxDevices); if (m === null) return; const mm = prompt('Maks mata pelajaran', u.maxMapel || 1); if (mm === null) return; const mk = prompt('Maks kelas', u.maxKelas || 1); if (mk === null) return; await upd(u.uid, { quotaQuiz: +q || 0, quotaImg: +i || 0, maxDevices: Math.max(1, +m || 1), maxMapel: Math.max(1, +mm || 1), maxKelas: Math.max(1, +mk || 1) }); }
          else if (a === 'prof') {
            const sc = prompt('Nama sekolah', u.school || ''); if (sc === null) return; const nm = prompt('Nama guru', u.teacherName || ''); if (nm === null) return; const np = prompt('NIP (kosongkan bila tidak ada)', u.nip || ''); if (np === null) return;
            const rl = prompt('Jenis guru: ketik "mapel" atau "kelas"', u.role === 'guru_kelas' ? 'kelas' : 'mapel'); if (rl === null) return; const role = /^k/i.test(rl.trim()) ? 'guru_kelas' : 'guru_mapel';
            const mp = prompt('Mata pelajaran (pisahkan dengan koma; kosongkan untuk guru kelas)', (u.mapel || []).join(', ')); if (mp === null) return; const kl = prompt('Kelas yang diampu, contoh 6A (pisahkan dengan koma)', (u.kelas || []).join(', ')); if (kl === null) return;
            const mapel = role === 'guru_mapel' ? list(mp) : [], kelas = list(kl);
            if (!sc.trim() || !nm.trim() || (role === 'guru_mapel' && !mapel.length) || !kelas.length) { toast('Sekolah, nama guru, kelas (dan mapel untuk guru mapel) wajib diisi', 'warn'); return; }
            if (mapel.length > (u.maxMapel || 1) || kelas.length > (u.maxKelas || 1)) { toast(`Melebihi batas akun (${u.maxMapel || 1} mapel, ${u.maxKelas || 1} kelas). Naikkan batas lewat tombol Atur dulu.`, 'warn'); return; }
            const nkk = keysOf(sc, nm, np), okk = keysOf(u.school, u.teacherName, u.nip), snaps = await Promise.all(nkk.map(k => db.collection('profileKeys').doc(k).get()));
            if (snaps.some(sn => sn.exists && sn.data().uid !== u.uid)) { toast('Profil tersebut sudah dipakai akun lain', 'error'); return; }
            const bt = db.batch(); okk.filter(k => !nkk.includes(k)).forEach(k => bt.delete(db.collection('profileKeys').doc(k)));
            nkk.forEach((k, i) => { if (!snaps[i].exists) bt.set(db.collection('profileKeys').doc(k), { uid: u.uid, ts: FV().serverTimestamp() }); });
            bt.update(ref(u.uid), { school: sc.trim(), teacherName: nm.trim(), displayName: nm.trim(), nip: np.trim(), role, mapel, kelas, profileDone: true });
            await bt.commit(); toast('Profil diperbarui', 'success'); renderAdmin();
          }
          else if (a === 'ok') { const dv = [...(u.devices || []), ...(u.pending || []).filter(x => x.id === d)]; await upd(u.uid, { devices: dv, pending: (u.pending || []).filter(x => x.id !== d), maxDevices: Math.max(u.maxDevices, dv.length) }); }
          else if (a === 'no') await upd(u.uid, { pending: (u.pending || []).filter(x => x.id !== d) });
          else if (a === 'rmdev') { if (confirm('Hapus perangkat ini dari akun?')) await upd(u.uid, { devices: (u.devices || []).filter(x => x.id !== d) }); }
        } catch (err) { toast('Gagal: ' + err.message, 'error'); } };
    } catch (e) { pn.innerHTML = `<p class="text-sm text-rose-600">Gagal memuat: ${esc(e.message)}</p>`; }
  }
  /* ---------- sambungan ke aplikasi ---------- */
  function wire() {
    const ss = window.showS; window.showS = function (id) { ss(id); applyScope(); };
    initImgUI(); auth.onAuthStateChanged(u => { if (u) gate(); });
    const ed = window.editSe; window.editSe = function (i) { ed(i); updImg(); };
    const rq = window.renderQz; window.renderQz = function () { rq(); const q = AQ[CI]; if (q && (q.img || String(q.q || '').includes('{gambar}'))) $('qt').innerHTML = RPT.qHtml(q); };
  }
  return { wire, canPublish, refresh, gate, waLink, waTexts, classAllowed, applyScope, applyBrand, brand: () => brandOf(U), fmt, requestProfileChange: () => { const l = waLink('Saya ingin meminta penambahan mapel/kelas atau perubahan data profil'); l ? window.open(l, '_blank') : toast('Kontak WhatsApp admin belum diatur.', 'warn'); }, profile: () => U && U.profileDone ? { school: U.school, teacher: U.teacherName, nip: U.nip } : null };
})();
document.addEventListener('DOMContentLoaded', () => ACC.wire());
