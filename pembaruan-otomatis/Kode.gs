// Mengirim daftar Materi Kuliah dari Google Drive ke app Perpustakaan Teknik Lingkungan.
// Yang dikirim hanya judul, jenis, tanggal, dan id file. Folder Tugas, contoh dokumen, dan buku tidak ikut.
var ROOT = '1LzjhN5qYJiiZJgW9JEtujQR7-rSXykY2';

function doGet() {
  var cache = CacheService.getScriptCache(), json = cache.get('daftar');
  if (!json) {
    json = JSON.stringify(daftar());
    try { cache.put('daftar', json, 120); } catch (e) {} // daftar yang terlalu besar tidak disimpan
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function daftar() {
  var courses = [], dirs = DriveApp.getFolderById(ROOT).getFolders();
  while (dirs.hasNext()) {
    var course = dirs.next(), materi = anak(course, 'Materi'), kuliah = materi && anak(materi, 'Materi Kuliah');
    if (!kuliah) continue;
    var files = [], it = kuliah.getFiles();
    while (it.hasNext()) {
      var f = it.next();
      files.push({ id: f.getId(), title: f.getName(), mime: f.getMimeType(), date: f.getDateCreated().toISOString() });
    }
    courses.push({ name: course.getName(), folder: kuliah.getId(), files: files });
  }
  return { updated: new Date().toISOString(), courses: courses };
}

function anak(folder, nama) {
  var it = folder.getFoldersByName(nama);
  return it.hasNext() ? it.next() : null;
}
