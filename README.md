
# Macera Zamanı

Doğa keşif platformu — uydu haritası üzerinde kamp, gezi ve piknik alanlarını işaretle, rotalarını çiz, paylaşabilirsin.

🔗 **Canlı demo:** [ozturkazizenes.pythonanywhere.com](https://ozturkazizenes.pythonanywhere.com)

## Özellikler

- 🛰️ Uydu görünümlü dünya haritası (Esri World Imagery)
- 📍 Yer ekleme: isim, açıklama ve kategori (⛺ Kamp / 🌄 Gezi / 🍖 Piknik / 📍 Diğer)
- 🛤️ Rota çizme: haritaya tıklayarak rota oluşturma, kategori seçimi (🥾 Yürüyüş / 🚙 Off-road / 🚴 Bisiklet)
- 📏 Rota uzunluğu otomatik km cinsinden hesaplanır
- 🎯 Kullanıcının kendi konumunu gösterme ve koordinat verme
- 📋 Sağ panelde kayıtlı yerler/rotaların listesi ve arama
- 🔒 Ekleme/silme işlemleri şifre korumalı, görüntüleme herkese açık

## Kullanılan Teknolojiler

- Backend: Python, Flask
- Veritabanı: SQLite
- Harita: Leaflet.js + Esri Uydu Görüntüleri
- Frontend: HTML, CSS, JavaScript (framework yok)

## Kurulum

```bash
git clone https://github.com/azizenesozturk/macera-zamani.git
cd macera-zamani

python -m venv venv
source venv/Scripts/activate      # Windows (Git Bash)
# venv\Scripts\activate            # Windows (PowerShell/cmd)
# source venv/bin/activate         # Mac/Linux

pip install -r requirements.txt

python database.py                # Veritabanını oluştur

# Gerekli ortam değişkenleri (bkz. aşağıdaki "Ortam Değişkenleri")
export EDIT_PASSWORD="kendi-sifren"                 # PowerShell: $env:EDIT_PASSWORD = "kendi-sifren"
export SECRET_KEY="uzun-rastgele-bir-deger"         # PowerShell: $env:SECRET_KEY = "uzun-rastgele-bir-deger"

python app.py                     # Sunucuyu başlat
```

Sonra tarayıcıda `http://127.0.0.1:5000` adresini aç.

## Ortam Değişkenleri

Şifre ve gizli anahtar kodda tutulmaz; uygulama açılırken ortam değişkenlerinden okunur. İkisinden biri tanımlı değilse uygulama `RuntimeError` ile başlamaz.

| Değişken | Açıklama |
|---|---|
| `EDIT_PASSWORD` | Ekleme/düzenleme/silme için girilen şifre |
| `SECRET_KEY` | Flask oturum (session) çerezlerini imzalayan gizli anahtar |

Güçlü bir `SECRET_KEY` üretmek için:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### PythonAnywhere'de tanımlama

1. PythonAnywhere'de **Web** sekmesine git, "Code" bölümündeki **WSGI configuration file** bağlantısına tıkla (ör. `/var/www/kullaniciadi_pythonanywhere_com_wsgi.py`).
2. Dosyada `from app import app as application` satırından **önce** değişkenleri tanımla:

```python
import os
import sys

project_home = '/home/kullaniciadi/macera-zamani'
if project_home not in sys.path:
    sys.path.insert(0, project_home)

os.environ['EDIT_PASSWORD'] = 'kendi-sifren'
os.environ['SECRET_KEY'] = 'buraya-uretilen-uzun-rastgele-deger'

from app import app as application
```

3. Dosyayı kaydet ve **Web** sekmesinde **Reload** butonuna bas.

WSGI dosyası depoda değil, yalnızca PythonAnywhere hesabında durur; bu yüzden değerler GitHub'a gitmez. Bu dosyayı hiçbir zaman depoya ekleme.

## Notlar

- `/api/unlock` uç noktasında IP başına 15 dakikada en fazla 10 hatalı şifre denemesine izin verilir; sınır aşılırsa `429` döner. Sayaç bellekte tutulur, uygulama yeniden başlatılınca sıfırlanır.
- `static/logo.png` dosyasını kendi logonla değiştirebilirsin.

## Bu Projede Öğrendiklerim

Bu projeyi Flask + SQLite + Leaflet.js kullanarak sıfırdan kurdum. Yapay zeka desteğiyle çalıştım ama her satırı anlayarak ilerledim — süreçte şunları öğrendim:

- **Flask ile REST API tasarımı:** GET/POST/DELETE endpoint'leri, JSON request/response yönetimi, ve session tabanlı basit bir yetkilendirme sistemi kurdum. Görüntüleme herkese açık kalsın ama ekleme/silme sadece şifreyle yapılabilsin diye bir `@edit_required` decorator yazdım.

- **SQLite ile veritabanı tasarımı:** Tabloları sıfırdan tasarladım, ileride yeni bir sütun (kategori) eklemem gerektiğinde şemayı nasıl güncelleyeceğimi öğrendim.

- **Leaflet.js ile harita entegrasyonu:** Uydu görüntüsü katmanı, tıklama olayları, marker/polyline çizimi, ve Haversine formülüyle iki koordinat arası mesafe hesaplama.

- **Debugging deneyimi:** Rota çizerken çizgi hiç görünmüyordu — meğerse renk kodunda yanlışlıkla `##f97316` (çift `#`) yazmışım, geçersiz bir CSS rengi tarayıcı tarafından sessizce yok sayılıyormuş. Tarayıcı konsolunu (`F12`) kullanarak hataları ayıklamayı öğrendim.

- **UX üzerine düşünme:** İlk tasarımda tek bir buton hem "rota çizmeyi başlat" hem "rotayı bitir" işini yapıyordu, kullanırken kafa karıştırdığını fark edip ayrı bir "Rotayı Bitir" butonu ekleyerek çözdüm — çalışan kod ile *anlaşılır* kod arasındaki farkı deneyimledim.

- **Git ve versiyon kontrolü:** `.gitignore` ile hangi dosyaların (sanal ortam, veritabanı, önbellek dosyaları) versiyon kontrolüne dahil edilmemesi gerektiğini, ve yanlışlıkla eklenmişlerse `git rm --cached` ile nasıl çıkarılacağını öğrendim.

## Yazar

Aziz Enes Öztürk ([@azizenesozturk](https://github.com/azizenesozturk))