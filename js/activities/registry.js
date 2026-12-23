// Every activity in the book. The id must match the worksheet id in the
// syllabus (kurikulum/silabus.md) and in the QR code printed on the
// worksheet, so scanning a worksheet opens its activity: <site>/#/<id>

import paudPola from './paud-01-pola.js';
import paudKelompok from './paud-02-kelompok.js';
import { paudLangkah, paudKacangHijau } from './urutan.js';
import { paudAntarAyam, paudAyamTersesat } from './ayam.js';
import paudGerakUlang from './paud-06-gerak-ulang.js';
import paudJikaLampu from './paud-07-jika-lampu.js';
import paudYaTidak from './paud-09-ya-tidak.js';
import paudTombol from './paud-10-tombol.js';
import sdaGambarRahasia from './sda-09-gambar-rahasia.js';
import { sdaTimbangan } from './bit-sum.js';
import sdlLampuGapura from './sdl-01-lampu-gapura.js';
import { sdaRumahNenek, sdaRuteSalah } from './kampung.js';
import sdaMotifBatik from './sda-01-motif-batik.js';
import sdaRumahAdat from './sda-02-rumah-adat.js';
import sdaResep from './sda-04-resep.js';
import sdaSenamPagi from './sda-05-senam-pagi.js';
import sdaJikaHujan from './sda-06-jika-hujan.js';
import sdaTabelHewan from './sda-10-tabel-hewan.js';
import sdaCariHalaman from './sda-11-cari-halaman.js';
import sdaBarisUpacara from './sda-12-baris-upacara.js';
import sdaTombolLift from './sda-13-tombol-lift.js';
import sdlPikselWarna from './sdl-02-piksel-warna.js';
import sdlSandiSenter from './sdl-03-sandi-senter.js';
import sdlHematKuota from './sdl-04-hemat-kuota.js';
import sdlAnyamanRusak from './sdl-05-anyaman-rusak.js';
import sdlKartuData from './sdl-06-kartu-data.js';
import sdlCariRumah from './sdl-07-cari-rumah.js';
import sdlRakBuku from './sdl-08-rak-buku.js';
import sdlRelKereta from './sdl-09-rel-kereta.js';
import sdlCariKata from './sdl-10-cari-kata.js';
import sdlGulaKurang from './sdl-11-gula-kurang.js';
import sdlKancil from './sdl-12-kancil.js';
import sdlKurirKampung from './sdl-13-kurir-kampung.js';
import sdlMerpatiPos from './sdl-14-merpati-pos.js';
import sdlMesinKantin from './sdl-15-mesin-kantin.js';
import sdlMesinCerdas from './sdl-16-mesin-cerdas.js';
import sdlLatihMesin from './sdl-17-latih-mesin.js';
import sdlDataPribadi from './sdl-18-data-pribadi.js';
import smpKartuPelajar from './smp-01-kartu-pelajar.js';
import smpKodeHuruf from './smp-02-kode-huruf.js';
import smpVideotron from './smp-03-videotron.js';
import smpLaguMampat from './smp-04-lagu-mampat.js';
import smpAngkaCek from './smp-05-angka-cek.js';
import smpTebakHuruf from './smp-06-tebak-huruf.js';
import smpKoperasi from './smp-07-koperasi.js';
import smpLoker from './smp-08-loker.js';
import smpKlasemen from './smp-09-klasemen.js';
import smpSalaman from './smp-10-salaman.js';
import smpGotongRoyong from './smp-11-gotong-royong.js';
import smpOjek from './smp-12-ojek.js';
import smpMejaBundar from './smp-13-meja-bundar.js';
import smpAmplopBerlapis from './smp-14-amplop-berlapis.js';
import smpKembalian from './smp-15-kembalian.js';
import smpGerbangTol from './smp-16-gerbang-tol.js';
import smpKomputerKertas from './smp-17-komputer-kertas.js';
import smpSandiGeser from './smp-18-sandi-geser.js';
import smpAplikasiJadwal from './smp-19-aplikasi-jadwal.js';
import smpPenyiram from './smp-20-penyiram.js';
import smpMesinPencari from './smp-21-mesin-pencari.js';
import smpPesanBerantai from './smp-22-pesan-berantai.js';
import smpJejakDigital from './smp-23-jejak-digital.js';
import smpDeepfake from './smp-24-deepfake.js';
import smpChatbot from './smp-25-chatbot.js';
import smaAksaraUnicode from './sma-01-aksara-unicode.js';
import smaKodeHemat from './sma-02-kode-hemat.js';
import smaAntreanTumpukan from './sma-03-antrean-tumpukan.js';
import smaPohonCari from './sma-04-pohon-cari.js';
import smaGudangBeras from './sma-05-gudang-beras.js';
import smaPendaftaran from './sma-06-pendaftaran.js';
import smaPangkatCepat from './sma-07-pangkat-cepat.js';
import smaPentasSeni from './sma-08-pentas-seni.js';
import smaKabelDusun from './sma-09-kabel-dusun.js';
import smaBagasi from './sma-10-bagasi.js';
import smaMudahDicek from './sma-11-mudah-dicek.js';
import smaKurirKeliling from './sma-12-kurir-keliling.js';
import smaJadwalUjian from './sma-13-jadwal-ujian.js';
import smaMenaraBts from './sma-14-menara-bts.js';
import smaPipaAir from './sma-15-pipa-air.js';
import smaKelasObjek from './sma-16-kelas-objek.js';
import smaPlatNomor from './sma-17-plat-nomor.js';
import smaSatuKoki from './sma-18-satu-koki.js';
import LabJaringan from './sma-19-lab-jaringan.js';
import KodeHttp from './sma-20-kode-http.js';
import SandiBerkunci from './sma-21-sandi-berkunci.js';
import ArisanJujur from './sma-22-arisan-jujur.js';
import KunciPublik from './sma-23-kunci-publik.js';
import BankSampah from './sma-24-bank-sampah.js';
import UjiTuring from './sma-25-uji-turing.js';
import SeleksiBeasiswa from './sma-26-seleksi-beasiswa.js';
import RancangPrompt from './sma-27-rancang-prompt.js';
import BacaLateral from './sma-28-baca-lateral.js';
import HakCipta from './sma-29-hak-cipta.js';
import Hidroponik from './sma-30-hidroponik.js';
import Mahadata from './sma-31-mahadata.js';
import PekerjaanKa from './sma-32-pekerjaan-ka.js';
import DuaLangkah from './sma-33-dua-langkah.js';
import BasisData from './sma-34-basis-data.js';
import DiagramAlir from './smp-26-diagram-alir.js';
import NilaiRapor from './smp-27-nilai-rapor.js';
import IuranKas from './smp-28-iuran-kas.js';
import TargetTabungan from './smp-29-target-tabungan.js';
import OngkosKirim from './smp-30-ongkos-kirim.js';
import SuhuSeminggu from './smp-31-suhu-seminggu.js';
import MesinKonversi from './smp-32-mesin-konversi.js';
import OlahTeks from './smp-33-olah-teks.js';
import UjiProgram from './smp-34-uji-program.js';
import KodeGelembung from './smp-35-kode-gelembung.js';
import CariBinerKode from './smp-36-cari-biner-kode.js';
import SimulasiDadu from './smp-37-simulasi-dadu.js';
import BlokKeTeks from './smp-38-blok-ke-teks.js';
import MenaraHanoi from './smp-39-menara-hanoi.js';
import LampuOtomatis from './smp-40-lampu-otomatis.js';
import UlarTangga from './smp-41-ular-tangga.js';
import AplikasiKantin from './smp-42-aplikasi-kantin.js';
import PythonKasir from './sma-35-python-kasir.js';
import RekapBazar from './sma-36-rekap-bazar.js';
import DataLomba from './sma-37-data-lomba.js';
import FungsiLingkup from './sma-38-fungsi-lingkup.js';
import RekursiMemo from './sma-39-rekursi-memo.js';
import RimaPantun from './sma-40-rima-pantun.js';
import KasusUji from './sma-41-kasus-uji.js';
import PesanGalat from './sma-42-pesan-galat.js';
import PercepatKode from './sma-43-percepat-kode.js';
import UrutCariKode from './sma-44-urut-cari-kode.js';
import TumpukanKode from './sma-45-tumpukan-kode.js';
import BfsAngkot from './sma-46-bfs-angkot.js';
import OopPerpustakaan from './sma-47-oop-perpustakaan.js';
import KnnKode from './sma-48-knn-kode.js';
import PetualanganTeks from './sma-49-petualangan-teks.js';
import CsvJson from './sma-50-csv-json.js';
import WebAntrean from './sma-51-web-antrean.js';
import PakaiLibrary from './sma-52-pakai-library.js';
import sma53DuaKasir from './sma-53-dua-kasir.js';
import sma55GitKertas from './sma-55-git-kertas.js';
import sma56Mikrokontroler from './sma-56-mikrokontroler.js';
import sma57ProyekAplikasi from './sma-57-proyek-aplikasi.js';
import paudKalauBel from './paud-11-kalau-bel.js';
import paudKalungManik from './paud-12-kalung-manik.js';
import paudSusunMangkuk from './paud-13-susun-mangkuk.js';
import paudSandalTertukar from './paud-14-sandal-tertukar.js';
import paudRobiBingung from './paud-15-robi-bingung.js';
import paudCariOyen from './paud-16-cari-oyen.js';
import paudLebahNektar from './paud-17-lebah-nektar.js';
import paudKueLapis from './paud-18-kue-lapis.js';
import paudKatakMelompat from './paud-19-katak-melompat.js';
import paudIsiTumpeng from './paud-20-isi-tumpeng.js';
import paudMenaraKartu from './paud-21-menara-kartu.js';
import paudBuahKesukaan from './paud-22-buah-kesukaan.js';
import paudSalahLangkah from './paud-23-salah-langkah.js';
import paudTerapung from './paud-24-terapung.js';
import paudPerahuNelayan from './paud-25-perahu-nelayan.js';
import paudPetaHarta from './paud-26-peta-harta.js';
import paudKotorBersih from './paud-27-kotor-bersih.js';
import paudSemutPulang from './paud-28-semut-pulang.js';
import paudMesinAjaib from './paud-29-mesin-ajaib.js';
import paudLaguGambar from './paud-30-lagu-gambar.js';
import paudBusHalte from './paud-31-bus-halte.js';
import paudPemilikPayung from './paud-32-pemilik-payung.js';
import paudMenariBerdua from './paud-33-menari-berdua.js';
import paudSiangMalam from './paud-34-siang-malam.js';
import paudLayarIstirahat from './paud-35-layar-istirahat.js';
import paudTanyaDulu from './paud-36-tanya-dulu.js';
import sdaTanamPadi from './sda-14-tanam-padi.js';
import sdaGambarPerintah from './sda-15-gambar-perintah.js';
import sdaGerakBernama from './sda-16-gerak-bernama.js';
import sdaAntre from './sda-17-antre-puskesmas.js';
import sdaPerahuKertas from './sda-18-perahu-kertas.js';
import sdaKalender from './sda-19-rahasia-kalender.js';
import sdaRobotSurat from './sda-20-robot-surat.js';
import sdaKucingHilang from './sda-21-kucing-hilang.js';
import sdaTebakStempel from './sda-22-tebak-stempel.js';
import sdaPohonTanya from './sda-23-pohon-tanya.js';
import sdaPapanSkor from './sda-24-papan-skor.js';
import sdaDudukDiMana from './sda-25-duduk-di-mana.js';
import sdaPenjagaSawah from './sda-26-penjaga-sawah.js';
import sdaBajuKarnaval from './sda-27-baju-karnaval.js';
import sdaBonekaJari from './sda-28-boneka-jari.js';
import sdaKerjaBakti from './sda-29-kerja-bakti.js';
import sdaPapanPermainan from './sda-30-papan-permainan.js';
import sdaIzinFoto from './sda-31-izin-foto.js';
import sdaFotoGabungan from './sda-32-foto-gabungan.js';
import sdlUbinTeras from './sdl-19-ubin-teras.js';
import sdlPilahSampah from './sdl-20-pilah-sampah.js';
import sdlCelengan from './sdl-21-celengan.js';
import sdlSampaiPenuh from './sdl-22-sampai-penuh.js';
import sdlRobotLabirin from './sdl-23-robot-labirin.js';
import sdlTangkapMangga from './sdl-24-tangkap-mangga.js';
import sdlMotifTenun from './sdl-25-motif-tenun.js';
import sdlDaftarBelanja from './sdl-26-daftar-belanja.js';
import sdlSyaratWahana from './sdl-27-syarat-wahana.js';
import sdlSegiBanyak from './sdl-28-segi-banyak.js';
import sdlKuisBuatanku from './sdl-29-kuis-buatanku.js';
import sdlLampuPenyeberangan from './sdl-30-lampu-penyeberangan.js';
import sdlDetektifBug from './sdl-31-detektif-bug.js';
import sdlCeritaInteraktif from './sdl-32-cerita-interaktif.js';
import sdlDiagramNasi from './sdl-33-diagram-nasi.js';
import sdlMejaHajatan from './sdl-34-meja-hajatan.js';
import sdlTukarGelas from './sdl-35-tukar-gelas.js';
import sdlSilsilah from './sdl-36-silsilah.js';
import sdlMenaraGelas from './sdl-37-menara-gelas.js';
import sdlKataKunci from './sdl-38-kata-kunci.js';
import sdlSuit from './sdl-39-suit.js';
import sdlPerahuKecil from './sdl-40-perahu-kecil.js';
import sdlPanggungKoordinat from './sdl-41-panggung-koordinat.js';
import sdlKelasKomputer from './sdl-42-kelas-komputer.js';
import sdlKardusBantuan from './sdl-43-kardus-bantuan.js';
import sdlUndianDuduk from './sdl-44-undian-duduk.js';
import sdlPengenalAngka from './sdl-45-pengenal-angka.js';
import sdlSandiwaraRadio from './sdl-46-sandiwara-radio.js';
import sdlJalurEvakuasi from './sdl-47-jalur-evakuasi.js';
import sdlHadiahPalsu from './sdl-48-hadiah-palsu.js';
import sdlTakaranBubur from './sdl-49-takaran-bubur.js';
import sdlSambungKalimat from './sdl-50-sambung-kalimat.js';
import sdlAkuarium from './sdl-51-akuarium.js';
import sdlDuaKeran from './sdl-52-dua-keran.js';
import sdlTombolUrungkan from './sdl-53-tombol-urungkan.js';
import sdlDetektifLayangan from './sdl-54-detektif-layangan.js';
import sdlGambarBergerak from './sdl-55-gambar-bergerak.js';
import sdlIndraSensor from './sdl-56-indra-sensor.js';
import sdlEsLaris from './sdl-57-es-laris.js';
import sdlAngklung from './sdl-58-angklung.js';
import sdlPetaBus from './sdl-59-peta-bus.js';
import sdlSaranBuku from './sdl-60-saran-buku.js';
import sdlPosterGawai from './sdl-61-poster-gawai.js';
import sdlGelasBelajar from './sdl-62-gelas-belajar.js';
import sdlAdilkahMesin from './sdl-63-adilkah-mesin.js';
import sdlRumahPintar from './sdl-64-rumah-pintar.js';
import smaRapikanKode from './sma-54-rapikan-kode.js';

export const JENJANG = [
  { id: 'paud', label: 'PAUD', detail: '4–6 tahun' },
  { id: 'sd-awal', label: 'SD Awal', detail: '7–9 tahun' },
  { id: 'sd-lanjut', label: 'SD Lanjut', detail: '10–12 tahun' },
  { id: 'smp', label: 'SMP', detail: '13–15 tahun' },
  { id: 'sma', label: 'SMA/SMK', detail: '16–18 tahun' },
];

const order = (a) => JENJANG.findIndex((j) => j.id === a.jenjang);

export const activities = [
  paudPola, paudKelompok, paudLangkah, paudAntarAyam, paudKacangHijau,
  paudGerakUlang, paudJikaLampu, paudAyamTersesat, paudYaTidak, paudTombol,
  sdaMotifBatik, sdaRumahAdat, sdaRumahNenek, sdaResep, sdaSenamPagi, sdaJikaHujan, sdaRuteSalah, sdaTimbangan, sdaGambarRahasia, sdaTabelHewan, sdaCariHalaman, sdaBarisUpacara, sdaTombolLift,
  sdlLampuGapura, sdlPikselWarna, sdlSandiSenter, sdlHematKuota, sdlAnyamanRusak, sdlKartuData, sdlCariRumah, sdlRakBuku, sdlRelKereta, sdlCariKata, sdlGulaKurang, sdlKancil, sdlKurirKampung, sdlMerpatiPos, sdlMesinKantin, sdlMesinCerdas, sdlLatihMesin, sdlDataPribadi,
  smpKartuPelajar, smpKodeHuruf, smpVideotron, smpLaguMampat, smpAngkaCek, smpTebakHuruf, smpKoperasi, smpLoker, smpKlasemen, smpSalaman, smpGotongRoyong, smpOjek,
  smpMejaBundar, smpAmplopBerlapis, smpKembalian, smpGerbangTol, smpKomputerKertas, smpSandiGeser, smpAplikasiJadwal, smpPenyiram, smpMesinPencari, smpPesanBerantai,
  smpJejakDigital, smpDeepfake, smpChatbot,
  smaAksaraUnicode, smaKodeHemat, smaAntreanTumpukan, smaPohonCari, smaGudangBeras, smaPendaftaran, smaPangkatCepat, smaPentasSeni, smaKabelDusun, smaBagasi, smaMudahDicek,
  smaKurirKeliling, smaJadwalUjian, smaMenaraBts, smaPipaAir, smaKelasObjek, smaPlatNomor, smaSatuKoki, LabJaringan, KodeHttp, SandiBerkunci, ArisanJujur, KunciPublik,
  BankSampah,
  UjiTuring,
  SeleksiBeasiswa,
  RancangPrompt,
  BacaLateral,
  HakCipta,
  Hidroponik,
  Mahadata,
  PekerjaanKa,
  DuaLangkah,
  BasisData,
  DiagramAlir,
  NilaiRapor,
  IuranKas,
  TargetTabungan,
  OngkosKirim,
  SuhuSeminggu,
  MesinKonversi,
  OlahTeks,
  UjiProgram,
  KodeGelembung,
  CariBinerKode,
  SimulasiDadu,
  BlokKeTeks,
  MenaraHanoi,
  LampuOtomatis,
  UlarTangga,
  AplikasiKantin,
  PythonKasir,
  RekapBazar,
  DataLomba,
  FungsiLingkup,
  RekursiMemo,
  RimaPantun,
  KasusUji,
  PesanGalat,
  PercepatKode,
  UrutCariKode,
  TumpukanKode,
  BfsAngkot,
  OopPerpustakaan,
  KnnKode,
  PetualanganTeks,
  CsvJson,
  WebAntrean,
  PakaiLibrary,
  sma53DuaKasir, sma55GitKertas, sma56Mikrokontroler, sma57ProyekAplikasi,
  paudKalauBel, paudKalungManik,
  paudSusunMangkuk, paudSandalTertukar, paudRobiBingung, paudCariOyen,
  paudLebahNektar, paudKueLapis, paudKatakMelompat, paudIsiTumpeng,
  paudMenaraKartu, paudBuahKesukaan, paudSalahLangkah, paudTerapung,
  paudPerahuNelayan, paudPetaHarta, paudKotorBersih, paudSemutPulang,
  paudMesinAjaib, paudLaguGambar, paudBusHalte, paudPemilikPayung,
  paudMenariBerdua, paudSiangMalam, paudLayarIstirahat, paudTanyaDulu,
  sdaTanamPadi, sdaGambarPerintah, sdaGerakBernama,
  sdaAntre, sdaPerahuKertas, sdaKalender, sdaRobotSurat,
  sdaKucingHilang, sdaTebakStempel, sdaPohonTanya, sdaPapanSkor,
  sdaDudukDiMana, sdaPenjagaSawah, sdaBajuKarnaval, sdaBonekaJari,
  sdaKerjaBakti, sdaPapanPermainan, sdaIzinFoto, sdaFotoGabungan,
  sdlUbinTeras, sdlPilahSampah, sdlCelengan, sdlSampaiPenuh, sdlRobotLabirin, sdlTangkapMangga, sdlMotifTenun, sdlDaftarBelanja, sdlSyaratWahana, sdlSegiBanyak,
  sdlKuisBuatanku, sdlLampuPenyeberangan, sdlDetektifBug, sdlCeritaInteraktif,
  sdlDiagramNasi, sdlMejaHajatan, sdlTukarGelas, sdlSilsilah, sdlMenaraGelas, sdlKataKunci,
  sdlSuit, sdlPerahuKecil, sdlPanggungKoordinat, sdlKelasKomputer, sdlKardusBantuan, sdlUndianDuduk,
  sdlPengenalAngka, sdlSandiwaraRadio, sdlJalurEvakuasi, sdlHadiahPalsu, sdlTakaranBubur, sdlSambungKalimat,
  sdlAkuarium, sdlDuaKeran, sdlTombolUrungkan, sdlDetektifLayangan, sdlGambarBergerak, sdlIndraSensor,
  sdlEsLaris, sdlAngklung, sdlPetaBus, sdlSaranBuku, sdlPosterGawai, sdlGelasBelajar,
  sdlAdilkahMesin, sdlRumahPintar,
  smaRapikanKode,
]
  .sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));

// Old ids that should keep working if a worksheet id is renamed after printing.
const ALIASES = {
  'pola-berulang': 'paud-01-pola',
  'gambar-biner': 'sda-09-gambar-rahasia',
  'kartu-biner': 'sdl-01-lampu-gapura',
  'sdl-01-biner': 'sdl-01-lampu-gapura',
  'sda-08-kartu-titik': 'sda-08-timbangan',
};

export function findActivity(id) {
  const real = ALIASES[id] || id;
  return activities.find((a) => a.id === real);
}
