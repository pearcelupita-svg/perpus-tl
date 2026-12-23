// Versi 2. Mengirim daftar isi perpustakaan dari Google Drive ke app Perpustakaan Teknik Lingkungan.
// Yang dikirim hanya judul, jenis, tanggal, bagian, dan id file. Isi file tetap mengikuti izin Drive.
var ROOT = '1LzjhN5qYJiiZJgW9JEtujQR7-rSXykY2';

// Daftar ini bisa dilihat publik, jadi kata di bawah dan nomor panjang seperti NIM dihapus dari judul.
var SEMBUNYIKAN = [];

function doGet() {
  var cache = CacheService.getScriptCache(), json = cache.get('daftar2');
  if (!json) {
    json = JSON.stringify(daftar());
    try { cache.put('daftar2', json, 120); } catch (e) {} // daftar yang terlalu besar tidak disimpan
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function daftar() {
  var courses = [], dirs = DriveApp.getFolderById(ROOT).getFolders();
  while (dirs.hasNext()) {
    var course = dirs.next(), files = [], jenis = course.getFolders();
    while (jenis.hasNext()) {
      var d = jenis.next(), tab = /^[\d.\s]*tugas/i.test(d.getName()) ? 'Tugas' : 'Materi';
      ambil(d, tab, tab === 'Tugas' ? 'Tugas' : 'Umum', true, files);
    }
    courses.push({ name: course.getName(), files: files });
  }
  return { versi: 2, updated: new Date().toISOString(), courses: courses };
}

function ambil(folder, tab, sec, atas, files) {
  var it = folder.getFiles();
  while (it.hasNext()) {
    var f = it.next();
    files.push({ id: f.getId(), title: rapikan(f.getName(), tab), mime: f.getMimeType(), date: f.getDateCreated().toISOString(), tab: tab, sec: sec });
  }
  var sub = folder.getFolders();
  while (sub.hasNext()) {
    var s = sub.next();
    ambil(s, tab, atas ? rapikan(s.getName(), tab) : sec, false, files);
  }
}

function rapikan(judul, tab) {
  var m = /^(.*?)(\.[A-Za-z0-9]{1,5})?$/.exec(judul), nama = m[1], ext = m[2] || '';
  nama = nama.replace(/\s*\(PT [^)]*\)/g, '').replace(/\d{8,}/g, '');
  SEMBUNYIKAN.forEach(function (k) { nama = nama.replace(new RegExp(k, 'gi'), ''); });
  nama = nama.replace(/_+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s\-,.]+|[\s\-,]+$/g, '');
  return (nama || tab) + ext;
}
