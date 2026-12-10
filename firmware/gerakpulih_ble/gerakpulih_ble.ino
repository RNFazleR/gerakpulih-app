/*
  GerakPulih - alat rehabilitasi lutut pasca operasi (FP HMI Team 4)
  Versi BLE: sama persis dengan versi "2 jalur I2C" terakhir (Serial, LED, buzzer, tombol
  tidak berubah), ditambah Bluetooth LE supaya app di HP (APK) bisa tersambung tanpa kabel.

  Board  : ESP32-S3 (YD-ESP32-23 / DevKitC-1), pilih "ESP32S3 Dev Module" di Arduino IDE
  Sensor : 2x MPU6050 pada 2 jalur I2C terpisah (keduanya alamat 0x68, AD0 kosong / ke GND)
           - IMU paha  : Wire  -> SDA = GPIO 8,  SCL = GPIO 9
           - IMU betis : Wire1 -> SDA = GPIO 17, SCL = GPIO 18
           Pasang kedua modul berdiri menyamping, searah, panah X ke bawah.
  Output : LED oranye = indikator target & peringatan (GPIO 5)
           LED hijau  = status kalibrasi / siap (GPIO 6)
           Buzzer     = khusus alarm lewat batas aman & nyeri (GPIO 7)
  Input  : tombol Kalibrasi (GPIO 16), tombol Nyeri (GPIO 15)

  Perintah (lewat Serial Monitor 115200 baud ATAU lewat BLE, sama saja):
    k      = kalibrasi ulang 0,5 detik
    t40    = ubah sudut target pasien (20-120, batas aman otomatis +10 deg)
    m50    = atur batas aman maksimal secara manual
    r10    = ubah jumlah repetisi target
    s      = mulai set baru (repetisi kembali 0)

  BLE (pola Nordic UART, nama perangkat "GerakPulih"):
    Service 6e400001-b5a3-f393-e0a9-e50e24dcca9e
    TX (notify, alat -> HP)  6e400003-...   paket teks pendek diakhiri '\n':
        a=42.5        sudut lutut (10x per detik)
        a=170.2;m=1   sudut mentah, alat sedang kalibrasi
        ev=kal-ok     kalibrasi selesai
        ev=nyeri      tombol nyeri ditekan
        ev=imu-gagal  salah satu IMU tidak terdeteksi (dikirim saat HP tersambung)
    RX (write, HP -> alat)   6e400002-...   perintah seperti di atas, misal "t35\n"
  Butuh core ESP32 Arduino v4.x (pustaka BLE baru, kelas BLEStream).
*/

#include <Wire.h>
#include <math.h>
#include <BLE.h>   // pustaka BLE core ESP32 v4.x (BLEStream = Nordic UART siap pakai)

// ---------- Pin (ESP32-S3) ----------
const int PIN_SDA_PAHA  = 8;
const int PIN_SCL_PAHA  = 9;
const int PIN_SDA_BETIS = 17;
const int PIN_SCL_BETIS = 18;

const int PIN_GETAR     = 5;   // LED oranye
const int PIN_STATUS    = 6;   // LED hijau status
const int PIN_BUZZER    = 7;   // Buzzer (khusus lewat batas aman & nyeri)
const int PIN_BTN_NYERI = 15;
const int PIN_BTN_KALIB = 16;

// ---------- Alamat & register MPU6050 ----------
const uint8_t ADDR_MPU  = 0x68;     // kedua sensor pakai 0x68 (AD0 tidak perlu ke 3V3)
const uint8_t REG_PWR   = 0x6B;
const uint8_t REG_DATA  = 0x3B;     // 14 byte: accel(6), suhu(2), gyro(6)
const float   LSB_ACCEL = 16384.0;  // +-2 g
const float   LSB_GYRO  = 131.0;    // +-250 deg/s

// ---------- Parameter latihan (pasca operasi: 30-40 derajat) ----------
float sudutTarget         = 40.0;   // target tekukan pasien (derajat), app mengirim target pasien
float batasAmanMaks       = 50.0;   // batas aman maksimal; di atas ini buzzer bunyi nyaring
int   repTarget           = 10;
const float BATAS_LURUS   = 10.0;   // harus kembali di bawah 10 deg sebelum repetisi berikutnya
const float TOLERANSI     = 3.0;    // target mulai tercapai di (sudutTarget - 3) deg
const float BATAS_CEPAT   = 100.0;  // deg/s

// ---------- Parameter kalibrasi cepat ----------
const unsigned long DURASI_KALIB_MS = 500;   // 0,5 detik
const float TOLERANSI_GERAK_KALIB   = 10.0;  // toleransi goyangan saat kalibrasi (deg)

const bool  MODE_SIMULASI = true;
const float ALPHA = MODE_SIMULASI ? 0.90 : 0.98;
const unsigned long SAMPLE_MS = MODE_SIMULASI ? 20 : 10;

// ---------- BLE ----------
#define BLE_NAMA      "GerakPulih"
const unsigned long BLE_KIRIM_MS = 100;      // sudut ke HP 10x per detik
const unsigned long BLE_SAPA_MS  = 1500;     // tunggu HP selesai pasang notifikasi

BLEStream bleSerial;                         // UUID Nordic UART 6e40000x-b5a3-...
volatile bool bleBaruTerhubung = false;
unsigned long tTerhubung = 0;
bool perluSapa = false;
char barisBle[32];
int  panjangBle = 0;

// ---------- State ----------
struct Segmen { float theta; float gz; };
Segmen paha = {0, 0}, betis = {0, 0};
bool okPaha = false, okBetis = false;

float offsetKalib = 0;
bool  sudahKalibrasi = false;
bool  sedangKalibrasi = false;
unsigned long mulaiKalib = 0;
float kalibMin = 1e9, kalibMax = -1e9, kalibSum = 0;
int   kalibN = 0;

int   repetisi = 0;
int   jumlahNyeri = 0;
bool  siapRepetisi = true;
bool  dijeda = false;
float sudutMaksSesi = 0;

bool  diZonaTarget = false;
bool  lewatBatasAman = false;
bool  sedangAlarmBatas = false;

unsigned long terakhirCepat = 0;
unsigned long terakhirBunyiBahaya = 0;
unsigned long terakhirLogBahaya = 0;
unsigned long tSample = 0, tCetak = 0, tBle = 0;

// ---------- BLE: kirim & terima ----------
void bleKirim(const char* teks) {
  if (!bleSerial.isConnected()) return;
  char buf[24];
  int n = snprintf(buf, sizeof(buf), "%s\n", teks);   // <= 20 byte muat di MTU bawaan
  bleSerial.write((const uint8_t*)buf, n);
}

bool mulaiBle() {
  // dipanggil dari task BLE: cukup pasang tanda, diproses di loop()
  bleSerial.onConnect([](const BLEConnInfo&) { bleBaruTerhubung = true; });
  BTStatus st = bleSerial.begin(BLE_NAMA);   // iklan otomatis nyala lagi setelah HP putus
  if (!st) Serial.printf(">> Bluetooth GAGAL: %s\n", st.toString());
  return (bool)st;
}

// ---------- Pola LED oranye (non-blocking) ----------
const unsigned int POLA_TARGET[]  = {150, 120, 150, 120, 150, 0}; // 3x kedip: target tercapai
const unsigned int POLA_CEPAT[]   = {100, 100, 100, 0};           // 2x kedip: terlalu cepat
const unsigned int POLA_SELESAI[] = {600, 0};                     // 1x nyala panjang: kalibrasi / set selesai
const unsigned int POLA_NYERI[]   = {100, 100, 100, 100, 100, 0}; // 3x kedip cepat: nyeri tercatat

const unsigned int* polaAktif = nullptr;
int   langkahPola = 0;
unsigned long mulaiLangkah = 0;

void mulaiPola(const unsigned int* pola) {
  polaAktif = pola;
  langkahPola = 0;
  mulaiLangkah = millis();
  digitalWrite(PIN_GETAR, HIGH);
}

bool motorMenyala() { return polaAktif != nullptr && (langkahPola % 2 == 0); }

void updateIndikator(unsigned long now) {
  // Prioritas 1: Melewati batas aman -> LED oranye kedip cepat + buzzer tinggi & nyaring
  if (lewatBatasAman) {
    sedangAlarmBatas = true;
    digitalWrite(PIN_GETAR, (now / 100) % 2);
    if (now - terakhirBunyiBahaya >= 400) {
      terakhirBunyiBahaya = now;
      tone(PIN_BUZZER, 3000, 250);
    }
    return;
  }

  // Segera matikan buzzer begitu sudut turun kembali ke zona aman
  if (sedangAlarmBatas) {
    sedangAlarmBatas = false;
    noTone(PIN_BUZZER);
  }

  // Prioritas 2: Jalankan pola LED event (target tercapai, selesai, nyeri, terlalu cepat)
  if (polaAktif != nullptr) {
    if (now - mulaiLangkah >= polaAktif[langkahPola]) {
      langkahPola++;
      mulaiLangkah = now;
      if (polaAktif[langkahPola] == 0) {
        polaAktif = nullptr;
        digitalWrite(PIN_GETAR, LOW);
      } else {
        digitalWrite(PIN_GETAR, (langkahPola % 2 == 0) ? HIGH : LOW);
      }
    }
    return;
  }

  // Prioritas 3: Sudut sedang ditahan di zona target (aman) -> LED oranye kedip-kedip, buzzer diam
  if (diZonaTarget) {
    digitalWrite(PIN_GETAR, (now / 200) % 2);
  } else {
    digitalWrite(PIN_GETAR, LOW);
  }
}

// ---------- MPU6050 (2 Jalur I2C: Wire & Wire1) ----------
bool mpuBangun(TwoWire &bus, uint8_t addr) {
  bus.beginTransmission(addr);
  bus.write(REG_PWR);
  bus.write(0x00);
  return bus.endTransmission() == 0;
}

bool mpuBaca(TwoWire &bus, uint8_t addr, float &ax, float &ay, float &az, float &gz) {
  bus.beginTransmission(addr);
  bus.write(REG_DATA);
  if (bus.endTransmission(false) != 0) return false;
  if (bus.requestFrom(addr, (uint8_t)14) != 14) return false;
  int16_t raw[7];
  for (int i = 0; i < 7; i++) {
    uint8_t hi = bus.read();
    uint8_t lo = bus.read();
    raw[i] = (int16_t)((hi << 8) | lo);
  }
  ax = raw[0] / LSB_ACCEL;
  ay = raw[1] / LSB_ACCEL;
  az = raw[2] / LSB_ACCEL;
  gz = raw[6] / LSB_GYRO;
  return true;
}

void updateSegmen(TwoWire &bus, uint8_t addr, Segmen &s, float dt) {
  float ax, ay, az, gz;
  if (!mpuBaca(bus, addr, ax, ay, az, gz)) return;
  float thetaAcc = atan2(ay, ax) * 180.0 / PI;
  s.gz = gz;
  if (motorMenyala()) {
    s.theta += gz * dt;
  } else {
    s.theta = ALPHA * (s.theta + gz * dt) + (1.0 - ALPHA) * thetaAcc;
  }
}

float sudutLututMentah() { return betis.theta - paha.theta; }
float sudutLutut()       { return fabs(sudutLututMentah() - offsetKalib); }

// ---------- Kalibrasi & Set ----------
void resetSetAktif() {
  repetisi = 0;
  jumlahNyeri = 0;
  siapRepetisi = true;
  dijeda = false;
  sudutMaksSesi = 0;
  diZonaTarget = false;
  lewatBatasAman = false;
}

void mulaiKalibrasi() {
  sedangKalibrasi = true;
  sudahKalibrasi = false;
  dijeda = false;
  diZonaTarget = false;
  lewatBatasAman = false;
  mulaiKalib = millis();
  kalibMin = 1e9; kalibMax = -1e9; kalibSum = 0; kalibN = 0;
  Serial.println(">> Kalibrasi: luruskan kaki dan tahan 0.5 detik...");
}

void updateKalibrasi() {
  float s = sudutLututMentah();
  kalibMin = min(kalibMin, s);
  kalibMax = max(kalibMax, s);
  kalibSum += s; kalibN++;

  if (kalibMax - kalibMin > TOLERANSI_GERAK_KALIB) {
    Serial.println(">> Kaki bergerak, kalibrasi diulang. Tahan tetap lurus.");
    mulaiKalibrasi();
    return;
  }
  if (millis() - mulaiKalib >= DURASI_KALIB_MS) {
    offsetKalib = kalibSum / kalibN;
    sudahKalibrasi = true;
    sedangKalibrasi = false;
    resetSetAktif();
    digitalWrite(PIN_STATUS, HIGH);
    mulaiPola(POLA_SELESAI);
    Serial.printf(">> Kalibrasi selesai. Offset = %.1f deg. Kaki lurus = 0 deg.\n", offsetKalib);
    Serial.printf(">> Latihan: target %.0f deg (batas aman %.0f deg), %d repetisi.\n",
                  sudutTarget, batasAmanMaks, repTarget);
    bleKirim("ev=kal-ok");
  }
}

// ---------- Logika latihan ----------
void updateLatihan() {
  if (!sudahKalibrasi || dijeda) {
    diZonaTarget = false;
    lewatBatasAman = false;
    return;
  }

  float sudut = sudutLutut();
  if (sudut > sudutMaksSesi) sudutMaksSesi = sudut;
  float kecepatan = fabs(betis.gz - paha.gz);

  // Peringatan batas aman tetap aktif meski repetisi sudah selesai
  lewatBatasAman = (sudut > batasAmanMaks);
  diZonaTarget   = (sudut >= sudutTarget - TOLERANSI) && !lewatBatasAman && (repetisi < repTarget);

  if (lewatBatasAman && millis() - terakhirLogBahaya >= 1000) {
    terakhirLogBahaya = millis();
    Serial.printf(">> BAHAYA: Sudut %.1f deg melewati batas aman (%.0f deg)!\n",
                  sudut, batasAmanMaks);
  }

  if (repetisi >= repTarget) return;

  if (siapRepetisi && sudut >= sudutTarget - TOLERANSI) {
    repetisi++;
    siapRepetisi = false;
    if (repetisi >= repTarget) {
      mulaiPola(POLA_SELESAI);
      Serial.printf(">> SET SELESAI: %d repetisi, sudut maks %.1f deg, catatan nyeri: %dx.\n",
                    repetisi, sudutMaksSesi, jumlahNyeri);
      Serial.println(">> Ketik 's' untuk set baru.");
    } else {
      mulaiPola(POLA_TARGET);
      Serial.printf(">> Target tercapai! Repetisi %d/%d. Luruskan lagi (< %.0f deg).\n",
                    repetisi, repTarget, BATAS_LURUS);
    }
    return;
  }

  if (!siapRepetisi && sudut <= BATAS_LURUS) {
    siapRepetisi = true;
  }

  if (!lewatBatasAman && kecepatan > BATAS_CEPAT && millis() - terakhirCepat > 1000) {
    terakhirCepat = millis();
    mulaiPola(POLA_CEPAT);
    Serial.printf(">> TERLALU CEPAT (%.0f deg/s). Pelan-pelan saja.\n", kecepatan);
  }
}

// ---------- Tombol ----------
bool tombolDitekan(int pin, bool &statusLalu, unsigned long &waktuLalu) {
  bool sekarang = digitalRead(pin) == LOW;
  if (sekarang != statusLalu && millis() - waktuLalu > 50) {
    waktuLalu = millis();
    statusLalu = sekarang;
    return sekarang;
  }
  return false;
}
bool lastKalib = false, lastNyeri = false;
unsigned long tKalib = 0, tNyeri = 0;

void cekTombol() {
  if (tombolDitekan(PIN_BTN_KALIB, lastKalib, tKalib)) mulaiKalibrasi();
  if (tombolDitekan(PIN_BTN_NYERI, lastNyeri, tNyeri)) {
    dijeda = !dijeda;
    if (dijeda) {
      jumlahNyeri++;
      diZonaTarget = false;
      lewatBatasAman = false;
      mulaiPola(POLA_NYERI);
      tone(PIN_BUZZER, 1000, 300);
      Serial.printf(">> NYERI ke-%d dilaporkan. Sesi dijeda. Tekan Nyeri lagi untuk lanjut.\n", jumlahNyeri);
      bleKirim("ev=nyeri");
    } else {
      Serial.println(">> Sesi dilanjutkan.");
    }
  }
}

// ---------- Perintah (Serial & BLE) ----------
void prosesPerintah(String cmd) {
  cmd.trim();
  if (cmd == "k") {
    mulaiKalibrasi();
  } else if (cmd == "s") {
    resetSetAktif();
    Serial.println(">> Set baru dimulai.");
  } else if (cmd.startsWith("t")) {
    float val = cmd.substring(1).toFloat();
    if (val >= 20.0 && val <= 120.0) {
      sudutTarget = val;
      batasAmanMaks = sudutTarget + 10.0;
      Serial.printf(">> Target pasien = %.0f deg | Batas aman otomatis = %.0f deg\n",
                    sudutTarget, batasAmanMaks);
    }
  } else if (cmd.startsWith("m")) {
    float val = cmd.substring(1).toFloat();
    if (val > 0) {
      batasAmanMaks = val;
      Serial.printf(">> Batas aman maksimal = %.0f deg\n", batasAmanMaks);
    }
  } else if (cmd.startsWith("r")) {
    int val = cmd.substring(1).toInt();
    if (val > 0) {
      repTarget = val;
      Serial.printf(">> Repetisi target = %d\n", repTarget);
    }
  }
}

void cekSerial() {
  if (!Serial.available()) return;
  prosesPerintah(Serial.readStringUntil('\n'));
}

void cekBle(unsigned long now) {
  while (bleSerial.available()) {                // perintah dari HP, per baris
    int c = bleSerial.read();
    if (c == '\n' || c == '\r') {
      if (panjangBle > 0) { barisBle[panjangBle] = '\0'; prosesPerintah(String(barisBle)); }
      panjangBle = 0;
    } else if (c >= 0 && panjangBle < (int)sizeof(barisBle) - 1) {
      barisBle[panjangBle++] = (char)c;
    }
  }
  if (bleBaruTerhubung) {
    bleBaruTerhubung = false;
    Serial.println(">> HP tersambung lewat Bluetooth.");
    tTerhubung = now; perluSapa = true;
  }
  if (perluSapa && now - tTerhubung >= BLE_SAPA_MS) {
    perluSapa = false;
    if (!okPaha || !okBetis) bleKirim("ev=imu-gagal");
    if (sudahKalibrasi) bleKirim("ev=kal-ok");
  }
  if (bleSerial.isConnected() && now - tBle >= BLE_KIRIM_MS) {
    tBle = now;
    char buf[20];
    if (sudahKalibrasi) snprintf(buf, sizeof(buf), "a=%.1f", sudutLutut());
    else snprintf(buf, sizeof(buf), "a=%.1f;m=1", sudutLututMentah());
    bleKirim(buf);
  }
}

void cetakStatus() {
  const char* status = !sudahKalibrasi ? (sedangKalibrasi ? "kalibrasi" : "belum kalibrasi")
                     : dijeda ? "dijeda (nyeri)"
                     : lewatBatasAman ? "LEWAT BATAS AMAN"
                     : repetisi >= repTarget ? "set selesai"
                     : diZonaTarget ? "target tercapai" : "latihan";
  Serial.printf("Lutut: %6.1f deg | Target: %3.0f | Maks: %3.0f | Rep: %d/%d | Kec: %5.0f deg/s | %s\n",
                sudahKalibrasi ? sudutLutut() : sudutLututMentah(), sudutTarget, batasAmanMaks,
                repetisi, repTarget, fabs(betis.gz - paha.gz), status);
}

// ---------- Setup & loop ----------
void setup() {
  Serial.begin(115200);
  pinMode(PIN_GETAR, OUTPUT);
  pinMode(PIN_STATUS, OUTPUT);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_BTN_KALIB, INPUT_PULLUP);
  pinMode(PIN_BTN_NYERI, INPUT_PULLUP);

  // Inisialisasi 2 jalur I2C terpisah (100 kHz agar stabil di kabel breadboard)
  Wire.begin(PIN_SDA_PAHA, PIN_SCL_PAHA);
  Wire.setClock(100000);

  Wire1.begin(PIN_SDA_BETIS, PIN_SCL_BETIS);
  Wire1.setClock(100000);
  delay(100);

  okPaha  = mpuBangun(Wire, ADDR_MPU);
  okBetis = mpuBangun(Wire1, ADDR_MPU);

  Serial.println();
  Serial.println("=== GerakPulih - alat rehab lutut pasca operasi (2 Jalur I2C + BLE) ===");
  Serial.printf("IMU paha (GPIO 8/9, 0x68): %s | IMU betis (GPIO 17/18, 0x68): %s\n",
                okPaha ? "OK" : "TIDAK TERDETEKSI",
                okBetis ? "OK" : "TIDAK TERDETEKSI");

  if (mulaiBle()) Serial.println(">> Bluetooth aktif, nama perangkat: " BLE_NAMA);

  tSample = millis();
  mulaiKalibrasi();  // otomatis kalibrasi 0,5 detik saat alat menyala
}

void loop() {
  unsigned long now = millis();
  if (now - tSample >= SAMPLE_MS) {
    float dt = (now - tSample) / 1000.0;
    tSample = now;
    updateSegmen(Wire, ADDR_MPU, paha, dt);
    updateSegmen(Wire1, ADDR_MPU, betis, dt);
    if (sedangKalibrasi) updateKalibrasi();
    else updateLatihan();
  }

  updateIndikator(now);
  cekTombol();
  cekSerial();
  cekBle(now);

  if (!sudahKalibrasi) digitalWrite(PIN_STATUS, (now / 500) % 2);

  if (now - tCetak >= 500) { tCetak = now; cetakStatus(); }
}
