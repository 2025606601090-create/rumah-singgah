const DATA_AWAL = [];
let tambahan = [];
try {
  tambahan = JSON.parse(localStorage.getItem("hewanBaru")) || [];
} catch {}
const ANIMALS = DATA_AWAL.concat(tambahan);
let ov = {};
try {
  ov = JSON.parse(localStorage.getItem("fotoHewan")) || {};
} catch {}
ANIMALS.forEach((a) => {
  a.fotos = ov[a.id] || a.fotos || (a.foto ? [a.foto] : []);
});

let st = {};
try {
  st = JSON.parse(localStorage.getItem("statusHewan")) || {};
} catch {}
ANIMALS.forEach((a) => {
  if (st[a.id]) a.status = st[a.id];
});
