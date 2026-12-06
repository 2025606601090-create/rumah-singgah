const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = {
  get: (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};
const cur = location.pathname.split("/").pop() || "index.html";
const pages = [
  ["index.html", "Beranda"],
  ["hewan.html", "Hewan"],
  ["adopsi.html", "Adopsi"],
  ["tambah.html", "Tambah Hewan"],
  ["tentang.html", "Tentang"],
];
document.documentElement.dataset.theme = LS.get("tema", "light");
document.body.insertAdjacentHTML(
  "afterbegin",
  `<header class="nav"><div class="wrap bar"><a class="logo" href="index.html">🐾 Rumah Singgah</a><nav id="menu">${pages.map(([h, t]) => `<a href="${h}" ${h == cur || (cur == "detail.html" && h == "hewan.html") ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav><button id="theme" aria-label="Ganti mode gelap/terang">🌓</button><button id="burger" aria-label="Buka menu" aria-expanded="false">☰</button></div></header>`,
);
document.body.insertAdjacentHTML(
  "beforeend",
  '<footer><div class="wrap">© 2026 Rumah Singgah. Tempat Penampungan Hewan.</div></footer>',
);
$("#theme").onclick = () => {
  const t = document.documentElement.dataset.theme == "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  LS.set("tema", t);
};
$("#burger").onclick = (e) => {
  const o = $("#menu").classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", o);
};
const gambar = (a, i = 0) => {
  const f = a.fotos && a.fotos[i];
  return f ? `<img src="${f}" alt="Foto ${a.nama}">` : a.emoji;
};
const kecilkan = (file) =>
  new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const s = Math.min(1, 700 / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = im.width * s;
        c.height = im.height * s;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.75));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
const simpanFoto = (id, slot, url) => {
  const ov = LS.get("fotoHewan", {});
  ov[id] = ov[id] || (ANIMALS.find((a) => a.id == id).fotos || []).slice();
  ov[id][slot] = url;
  LS.set("fotoHewan", ov);
  location.reload();
};
document.addEventListener("change", async (e) => {
  const i = e.target.closest(".pf");
  if (i && i.files[0])
    simpanFoto(+i.dataset.id, +i.dataset.slot, await kecilkan(i.files[0]));
});
const daftarJenis = () => [...new Set(ANIMALS.map((a) => a.jenis))];
const setStatus = (id, s) => {
  const st = LS.get("statusHewan", {});
  st[id] = s;
  LS.set("statusHewan", st);
};
const kelas = (s) =>
  s == "Tersedia" ? "ok" : s == "Sudah diadopsi" ? "adopted" : "wait";
const fav = () => LS.get("fav", []);
const card = (a) =>
  `<article class="card"><a href="detail.html?id=${a.id}" class="pic" style="background:${a.bg}" aria-label="Lihat ${a.nama}">${gambar(a)}</a><button class="heart ${fav().includes(a.id) ? "on" : ""}" data-id="${a.id}" aria-label="Simpan ${a.nama} ke favorit">♥</button><label class="cam" title="Ganti foto" aria-label="Ganti foto ${a.nama}">📷<input type="file" accept="image/*" class="pf" data-id="${a.id}" data-slot="0" hidden></label><div class="body"><h3>${a.nama}</h3><p class="muted">${a.jenis}, ${a.umur}</p><div class="tags"><span class="pill ${kelas(a.status)}">${a.status}</span>${a.tags.map((t) => `<span class="pill">${t}</span>`).join("")}</div><a class="btn sm" href="detail.html?id=${a.id}">Lihat detail</a></div></article>`;
document.addEventListener("click", (e) => {
  const h = e.target.closest(".heart");
  if (!h) return;
  const id = +h.dataset.id,
    f = fav(),
    i = f.indexOf(id);
  i < 0 ? f.push(id) : f.splice(i, 1);
  LS.set("fav", f);
  h.classList.toggle("on");
});

// Beranda
if ($("#featured"))
  $("#featured").innerHTML = ANIMALS.filter((a) => a.status == "Tersedia")
    .slice(0, 3)
    .map(card)
    .join("");

// Daftar + filter
if ($("#list")) {
  $("#jenis").innerHTML =
    '<option value="">Semua jenis</option>' +
    daftarJenis()
      .map((j) => `<option>${j}</option>`)
      .join("");
  let u = "";
  const r = () => {
    const q = $("#q").value.toLowerCase(),
      j = $("#jenis").value;
    const l = ANIMALS.filter(
      (a) =>
        a.nama.toLowerCase().includes(q) &&
        (!j || a.jenis == j) &&
        (!u || a.usia == u) &&
        a.status != "Sudah diadopsi",
    );
    $("#list").innerHTML = l.map(card).join("");
    $("#empty").hidden = l.length > 0;
    $("#count").textContent = `${l.length} hewan ditemukan`;
  };
  $("#q").oninput = r;
  $("#jenis").onchange = r;
  $$("#usia .chip").forEach(
    (b) =>
      (b.onclick = () => {
        u = b.dataset.v;
        $$("#usia .chip").forEach((x) => x.classList.toggle("on", x == b));
        r();
      }),
  );
  $("#reset").onclick = () => {
    $("#q").value = "";
    $("#jenis").value = "";
    $$("#usia .chip")[0].click();
  };
  r();
}

// Detail + galeri
if ($("#detail")) {
  const id = +new URLSearchParams(location.search).get("id");
  const a = ANIMALS.find((x) => x.id == id);
  if (!a) {
    $("#detail").innerHTML =
      '<div class="empty"><p>Hewan tidak ditemukan.</p><a class="btn" href="hewan.html">Kembali ke daftar</a></div>';
  } else {
    const bgs = [a.bg, "#FFF1D6", "#DDEBF7"];
    $("#detail").innerHTML =
      `<a href="hewan.html" class="back">Kembali ke daftar</a>
<div class="dgrid"><div>
<div class="big" id="big" style="background:${a.bg}">${gambar(a, 0)}</div>
<div class="thumbs">${bgs.map((b, i) => `<button class="th ${i ? "" : "on"}" style="background:${b}" data-b="${b}" data-i="${i}" aria-label="Foto ${i + 1}">${gambar(a, i)}</button>`).join("")}</div>
<div class="row"><label class="btn ghost sm" style="cursor:pointer">Ganti foto <span id="slotNo">1</span><input type="file" accept="image/*" class="pf" id="pfd" data-id="${a.id}" data-slot="0" hidden></label><button class="btn ghost sm" id="hapusFoto">Hapus foto ini</button></div>
<p class="muted">Pilih salah satu dari 3 foto, lalu klik Ganti foto.</p></div>
<div><h1>${a.nama}</h1><p class="muted">${a.jenis}, ${a.umur}</p>
<div class="tags"><span class="pill ${kelas(a.status)}">${a.status}</span>${a.tags.map((t) => `<span class="pill">${t}</span>`).join("")}</div>
<label>Ubah status<select id="ubahStatus"><option>Tersedia</option><option>Dalam proses</option><option>Sudah diadopsi</option></select></label>
<h2>Kepribadian</h2><p>${a.sifat}</p><h2>Ceritanya</h2><p>${a.cerita}</p>
${a.status == "Tersedia" ? `<a class="btn" href="adopsi.html?id=${a.id}">Ajukan adopsi ${a.nama}</a>` : '<p class="muted">Hewan ini belum bisa diajukan saat ini.</p>'}</div></div>`;

    let slot = 0;
    $$(".th").forEach((t) => {
      t.onclick = () => {
        slot = +t.dataset.i;
        $("#big").style.background = t.dataset.b;
        $("#big").innerHTML = gambar(a, slot);
        $("#pfd").dataset.slot = slot;
        $("#slotNo").textContent = slot + 1;
        $$(".th").forEach((x) => x.classList.toggle("on", x == t));
      };
    });
    $("#hapusFoto").onclick = () => simpanFoto(a.id, slot, "");
    $("#ubahStatus").value = a.status;
    $("#ubahStatus").onchange = (e) => {
      setStatus(a.id, e.target.value);
      location.reload();
    };
  }
}

// Form adopsi 3 langkah
if ($("#form")) {
  const st = $$(".step"),
    pr = $$("#prog li"),
    pid = +new URLSearchParams(location.search).get("id");
  let i = 0;
  $("#selh").innerHTML =
    '<option value="">Pilih hewan</option>' +
    ANIMALS.filter((a) => a.status == "Tersedia")
      .map(
        (a) =>
          `<option value="${a.nama}" ${a.id == pid ? "selected" : ""}>${a.nama} (${a.jenis})</option>`,
      )
      .join("");
  const show = (n) => {
    i = n;
    st.forEach((s, k) => s.classList.toggle("on", k == n));
    pr.forEach((p, k) => {
      p.classList.toggle("on", k == n);
      p.classList.toggle("ok", k < n);
    });
    $("#prev").hidden = !n;
    $("#next").textContent = n == 2 ? "Kirim pengajuan" : "Lanjut";
    $("#err").textContent = "";
  };
  const valid = () => {
    const bad = $$("input,select,textarea", st[i]).find(
      (f) => !f.checkValidity(),
    );
    if (bad) {
      $("#err").textContent =
        'Periksa kolom "' +
        bad.closest("label").firstChild.textContent.trim() +
        '": ' +
        (bad.validationMessage || "wajib diisi");
      bad.focus();
      return false;
    }
    return true;
  };
  $("#prev").onclick = () => show(i - 1);
  $("#next").onclick = () => {
    if (!valid()) return;
    if (i < 2) return show(i + 1);
    const d = Object.fromEntries(new FormData($("#form")));
    d.tgl = new Date().toLocaleDateString("id-ID");
    const l = LS.get("adopsi", []);
    l.push(d);
    LS.set("adopsi", l);
    const h = ANIMALS.find((a) => a.nama == d.hewan);
    if (h) setStatus(h.id, "Sudah diadopsi");
    if (h) setStatus(h.id, "Dalam proses");
    $("#form").hidden = $("#prog").hidden = true;
    $("#done").hidden = false;
    $("#done").innerHTML =
      `<h2>Pengajuan terkirim</h2><p>Terima kasih, ${d.nama}. Kami akan menghubungi ${d.email} dalam 1–2 hari kerja untuk mengatur kunjungan bertemu ${d.hewan}.</p><a class="btn" href="hewan.html">Lihat hewan lain</a>`;
  };
}

// Tambah hewan baru
if ($("#tambah")) {
  const sel = $("#jenisPilih");
  sel.innerHTML =
    '<option value="">Pilih</option>' +
    daftarJenis()
      .map((j) => `<option>${j}</option>`)
      .join("") +
    '<option value="__baru">+ Jenis baru...</option>';
  sel.onchange = () => {
    $("#jenisBaruWrap").hidden = sel.value != "__baru";
  };
  $("#tambah").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity())
      return ($("#terr").textContent =
        "Lengkapi semua kolom yang wajib diisi.");
    const d = Object.fromEntries(new FormData(f));
    let jenis =
      d.jenisPilih == "__baru" ? $("#jenisBaru").value.trim() : d.jenisPilih;
    if (!jenis) return ($("#terr").textContent = "Isi nama jenis baru.");
    jenis = jenis.charAt(0).toUpperCase() + jenis.slice(1).toLowerCase();
    const baru = LS.get("hewanBaru", []);
    const file = $("#foto").files[0],
      foto = file ? await kecilkan(file) : "";
    baru.push({
      id: Date.now(),
      nama: d.nama,
      jenis,
      usia: d.usia,
      umur: d.umur,
      emoji: d.emoji,
      foto,
      bg: "#FFE9A8",
      status: "Tersedia",
      tags: d.tags ? d.tags.split(",").map((t) => t.trim()) : [],
      sifat: d.sifat,
      cerita: d.cerita,
    });
    LS.set("hewanBaru", baru);
    location.href = "hewan.html";
  };
}

// Kontak
if ($("#kontak"))
  $("#kontak").onsubmit = (e) => {
    e.preventDefault();
    if (![...e.target.elements].every((f) => f.checkValidity()))
      return ($("#kerr").textContent =
        "Lengkapi semua kolom dengan email yang valid.");
    e.target.hidden = true;
    $("#kok").hidden = false;
  };
