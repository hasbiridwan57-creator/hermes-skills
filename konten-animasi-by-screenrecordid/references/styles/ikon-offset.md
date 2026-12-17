# ikon-offset (infografik grid)


**Penjelasan untuk pengguna:** Ikon datar bergaris tebal dengan bayangan solid di atas kertas berpetak, satu warna utama, caption muncul per kata. Tegas dan rapi seperti panduan darurat atau infografik berita. Cocok untuk panduan langkah, krisis, berita singkat, listicle, dan mitos vs fakta. **Berat:** ringan.

## Tema mengikuti topik (wajib)
Warna dan ikon **tidak** disalin dari video contoh (merah, perbankan). Setiap proyek menentukan sendiri:
- **Warna utama** dari topik naskah. Patokan: krisis, darurat, bencana `#e8412f`; air, laut, banjir `#1c7ed6`; lingkungan, satwa, kehutanan `#2f9e44`; kesehatan `#0f9b8e`; keuangan, ekonomi `#1e4fa3`; teknologi, digital `#5b4bdb`; pendidikan, anak `#f08c00`; budaya, sejarah `#c2552d`; pemerintahan, kebijakan `#24408e`. Kalau ada `PROFIL.warna`, itu yang jadi warna utama. Cukup satu warna; `tema()` menurunkan bayangan, tinta, tint, grid, dan kertas secara otomatis.
- **Teks header** `"TOPIK · SUBTOPIK"` kapital dari isi naskah (mis. `SIAGA BANJIR · WARGA`, `SATWA LIAR · KONSERVASI`). Jangan memakai teks dari video contoh.
- **Kosakata ikon** dari topik: satwa → jejak kaki, pohon, kamera jebak, jerat; kesehatan → stetoskop, pil, virus, termometer; keuangan → kartu, ATM, ponsel, celengan; bencana → rumah, sungai, tas siaga, sirene. Tokoh "ancaman" (pelaku, hama, virus) = siluet sederhana warna tinta dengan mata warna utama.

## Ciri visual
- Latar kertas sangat pucat dengan grid petak tipis warna tint; satu warna utama + putih + tinta gelap, tanpa warna lain dan tanpa gradasi.
- Ikon flat dengan outline tebal (`SW`) dan **bayangan offset solid** ke kanan bawah (`OFF`, warna `dark`, tanpa blur).
- Kartu ikon: kotak sudut membulat putih, border warna utama, label kecil kapital monospace di bawah ikon.
- Badge bulat di pojok kartu: ✕, ✓, atau ! sebagai punchline tiap poin.
- Pendukung: garis putus-putus (koneksi/serangan), lingkaran putus-putus konsentris (radius), panah tebal, figur manusia sederhana.

## Tata letak tetap (dibuat otomatis oleh `UI()`)
Header monospace (titik berkedip + `TH.seri` di kiri, nomor `01 / 12` di kanan, garis bawah), empat siku sudut ala viewfinder, dan caption besar **satu kata per kata** warna utama di atas area aman bawah. Tiap adegan hanya mengisi: **pil judul** (teks layar adegan, kapital) di bawah header, dan ilustrasi di tengah (antara sekitar 25% dan 75% tinggi).

## Gerak
- Elemen muncul satu per satu mengikuti kata kunci VO dengan pop `ease.back`; badge muncul paling akhir. Pil judul membesar dari kecil di awal adegan.
- Tanpa gerak kamera. Gerak latar cukup kedip titik header (otomatis).
- Pergantian adegan: **wipe batang vertikal warna utama** menyapu layar (otomatis di `UI()`); pakai `fadeIn`/`fadeOut` kecil (0,2).
- Adegan penutup: ikon besar (mis. perisai ✓) di dalam lingkaran konsentris yang berdenyut pelan.

## Kode `shared.js` (salin, lalu ganti baris `TH`)
```js
function tema(main,seri){const c=main.match(/\w\w/g).map(x=>parseInt(x,16)),mix=(k,to)=>'#'+c.map(v=>Math.round(v+(to-v)*k).toString(16).padStart(2,'0')).join('');
  return{main,seri,dark:mix(.3,0),ink:mix(.78,20),tint:mix(.85,255),grid:mix(.9,255),paper:mix(.97,255)};}
const TH=tema('#1c7ed6','SIAGA BANJIR · WARGA');   /* warna utama + teks header dari topik */
const U=Math.min(CFG.W,CFG.H)/1080, SW=6*U, OFF=8*U, MONO='ui-monospace,"DejaVu Sans Mono",Menlo,Consolas,monospace', SANS='system-ui,"Segoe UI",Roboto,Arial,sans-serif';
let _ui=null;
function _uiBuild(){
  const st=document.getElementById('stage'),W=CFG.W,H=CFG.H,top=Math.max(H*0.09,60*U),M=40*U,capB=CFG.safeB||H*0.12;
  h('style',{text:'#cap{visibility:hidden!important}'},document.head);
  const bg=h('div',{style:`position:absolute;inset:0;z-index:0;background:${TH.paper};background-image:linear-gradient(${TH.grid} ${2*U}px,transparent ${2*U}px),linear-gradient(90deg,${TH.grid} ${2*U}px,transparent ${2*U}px);background-size:${120*U}px ${120*U}px`});st.prepend(bg);
  const fg=h('svg',{viewBox:`0 0 ${W} ${H}`,width:W,height:H,style:'position:absolute;inset:0;z-index:30;pointer-events:none'},st);
  const br=(x,y,sx,sy)=>h('path',{d:`M${x} ${y+sy*34*U}V${y}H${x+sx*34*U}`,fill:'none',stroke:TH.main,'stroke-width':4*U},fg);
  const yb=H-capB-110*U;br(M,top-18*U,1,1);br(W-M,top-18*U,-1,1);br(M,yb,1,-1);br(W-M,yb,-1,-1);
  const dot=h('circle',{cx:M+20*U,cy:top+4*U,r:7*U,fill:TH.main},fg);
  h('text',{x:M+38*U,y:top+12*U,fill:TH.ink,'font-family':MONO,'font-size':26*U,'letter-spacing':3*U,text:TH.seri},fg);
  const num=h('text',{x:W-M-14*U,y:top+12*U,fill:TH.main,'font-family':MONO,'font-size':26*U,'font-weight':700,'letter-spacing':3*U,'text-anchor':'end'},fg);
  h('line',{x1:M+12*U,x2:W-M-12*U,y1:top+40*U,y2:top+40*U,stroke:TH.ink,'stroke-width':3*U},fg);
  const wipe=h('div',{style:`position:absolute;top:0;bottom:0;width:${W*0.08}px;background:${TH.main};z-index:40;display:none`},st);
  const wc=h('div',{style:`position:absolute;left:0;right:0;bottom:${capB}px;text-align:center;z-index:35;font:800 ${62*U}px ${SANS};color:${TH.main};transform-origin:50% 60%`},st);
  _ui={dot,num,wipe,wc,starts:SCENES.map(s=>s.start).sort((a,b)=>a-b)};
}
function _word(g){
  const c=CAPTIONS.find(c=>g>=c.a&&g<c.b);if(!c)return null;
  const w=c.text.split(/\s+/).filter(Boolean),L=w.map(x=>x.length+2),tot=L.reduce((a,b)=>a+b,0),span=c.b-c.a;
  let acc=0;const k=(g-c.a)/span*tot;
  for(let i=0;i<w.length;i++){if(k<acc+L[i])return{w:w[i].replace(/[.,!?;:"]+$/,''),s:c.a+acc/tot*span};acc+=L[i]}
  return null;
}
/* panggil di AKHIR update setiap adegan: UI(this.start+t) */
function UI(g){
  if(!_ui)_uiBuild();const u=_ui,n=u.starts.filter(s=>s<=g+1e-6).length||1;
  u.num.textContent=String(n).padStart(2,'0')+' / '+String(u.starts.length).padStart(2,'0');
  u.dot.setAttribute('opacity',Math.floor(g*2)%2?0.3:1);
  let x=null;for(let i=1;i<u.starts.length;i++){const p=prog(g,u.starts[i]-0.2,u.starts[i]+0.2);if(p>0&&p<1)x=lerp(-CFG.W*0.08,CFG.W,ease.inOut(p))}
  u.wipe.style.display=x===null?'none':'block';if(x!==null)u.wipe.style.left=x+'px';
  const w=_word(g);u.wc.textContent=w?w.w:'';u.wc.style.transform=w?`scale(${lerp(1.18,1,ease.out(prog(g,w.s,w.s+0.12)))})`:'none';
}
/* elemen gaya: pil judul, kartu ikon, badge ('x' | 'v' | '!'), pop masuk */
function pill(r,text,y){return h('div',{text,style:`position:absolute;left:50%;top:${y}px;transform:translateX(-50%);padding:${14*U}px ${34*U}px;border-radius:999px;background:${TH.main};color:#fff;font:700 ${30*U}px ${MONO};letter-spacing:${3*U}px;white-space:nowrap;box-shadow:${OFF*.6}px ${OFF*.6}px 0 ${TH.dark};z-index:5`},r)}
function card(svg,x,y,s,label){const g=h('g',{transform:`translate(${x},${y})`},svg),inner=h('g',{},g);
  h('rect',{x:-s/2+OFF,y:-s/2+OFF,width:s,height:s,rx:s*.1,fill:TH.dark},inner);
  h('rect',{x:-s/2,y:-s/2,width:s,height:s,rx:s*.1,fill:'#fff',stroke:TH.main,'stroke-width':SW},inner);
  if(label)h('text',{x:0,y:s*.4,'text-anchor':'middle','font-family':MONO,'font-size':s*.09,'font-weight':700,fill:TH.ink,'letter-spacing':2*U,text:label},inner);
  return {g,inner};}
function badge(svg,x,y,kind,r=26*U){const g=h('g',{transform:`translate(${x},${y})`},svg),inner=h('g',{},g);
  h('circle',{r,fill:TH.main,stroke:'#fff','stroke-width':4*U},inner);
  const d=kind==='x'?`M${-r*.4} ${-r*.4}L${r*.4} ${r*.4}M${r*.4} ${-r*.4}L${-r*.4} ${r*.4}`:kind==='v'?`M${-r*.45} 0L${-r*.1} ${r*.35}L${r*.45} ${-r*.35}`:'';
  if(d)h('path',{d,stroke:'#fff','stroke-width':r*.22,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},inner);
  else h('text',{y:r*.38,'text-anchor':'middle','font-family':SANS,'font-weight':900,'font-size':r*1.1,fill:'#fff',text:'!'},inner);
  return {g,inner};}
const pop=(el,t,a)=>{const e=ease.back(prog(t,a,a+.45));el.setAttribute('transform',`scale(${Math.max(0,e)})`);el.setAttribute('opacity',prog(t,a,a+.1))};
```

## Cara pakai di adegan
- `update` wajib ditulis sebagai method biasa (bukan arrow function) dan **diakhiri `UI(this.start+t)`**; `UI` membangun lapisan tetap sekali lalu mengatur nomor, wipe, dan caption per kata dari waktu global (aman untuk render MP4).
- Adegan **tidak menggambar latar**; latar grid, header, siku, wipe, dan caption ada di lapisan tetap.
- Pola adegan: `this.p=pill(r,'TEKS LAYAR',CFG.H*0.2)`, satu `svg` penuh stage, kartu via `card(svg,x,y,ukuran,'LABEL')` lalu gambar ikon ke `kartu.inner`, badge via `badge(svg,x,y,'x')`. Di `update`: `this.p.style.transform='translateX(-50%) scale('+ease.back(prog(t,0,.4))+')'`, lalu `pop(kartu.inner,t,detikMuncul)` dan `pop(badge.inner,t,detik)` sesuai kata kunci VO.
- Caption per kata diambil dari `CAPTIONS`; caption bawaan `#cap` disembunyikan. Kalau caption dimatikan (`CAPTIONS` kosong), caption kata ikut hilang. File `.srt` tetap dibuat seperti biasa.
- Batas: 2-4 kartu per adegan, satu pesan per adegan. Semua ikon digambar sendiri; jangan meniru logo bank, aplikasi, lembaga, atau merek.

## Spesifikasi style baru

## papan-tulis
**Palet:** papan `#fbfbf8`, spidol `#1b1b1b`, 1-2 aksen (`#e4572e`, `#2e86de`).
**Teknik:** semua gambar berupa path SVG ber-stroke bulat 5-7 px yang tergambar lewat `stroke-dasharray`/`stroke-dashoffset` dari `prog`; panjang path dihitung di `setup`. Urutan mengajar: gambar, lalu label, lalu panah. Isian warna berupa arsir garis miring yang di-clip, muncul setelah garis selesai. Teks bergaya tulisan tangan (`"Comic Sans MS","Segoe Print",cursive`) muncul per huruf lewat clip lebar.
**Gerak khas:** kamera bergeser ke bagian papan yang masih kosong di tiap pergantian adegan (translate grup dunia).
**Jebakan:** jangan memunculkan gambar dengan fade; paling banyak 5 gambar per adegan.
**Berat render:** ringan.

## grafik-data
**Palet:** latar tenang `#f6f4ef` atau `#101418`; satu warna sorot, sisanya abu-abu.
**Teknik:** komponen di `shared.js`: batang peringkat (ukuran `lerp`, urut ulang lewat `lerp` posisi), garis waktu (dashoffset, titik ujung, label nilai), penghitung angka (`Math.round(lerp(...))`), grid titik 10x10 yang terisi berurutan, donut (`stroke-dasharray`), callout. Skala dihitung sendiri.
**Gerak khas:** satu grafik per adegan; sorot satu perubahan kunci tepat saat kata kuncinya diucapkan.
**Varian koran** (bila diminta): latar salmon `#FFF1E5`, tinta `#33302E`. Judul serif dengan sub-judul, garis grid setipis rambut, satu seri sorot merah anggur di antara seri abu-abu, label langsung di ujung garis tanpa legenda, catatan tulisan tangan berpanah goyang yang muncul setelah garis melewatinya, dan baris sumber berhuruf kapital kecil di kaki. Halaman bergulir dari panel ke panel di bawah judul yang tetap.
**Jebakan:** angka hanya dari naskah dan sumber. Jangan mengarang titik data di antara angka sumber: kalau hanya ada dua angka, pakai dua batang, bukan kurva. Sumbu batang mulai dari nol.
**Berat render:** ringan-sedang.

## swiss-grid
**Palet:** merah `#e63322`, biru `#1d4e9e`, kuning `#f6c700`, hitam, putih gading `#f4f1ea`.
**Teknik:** grid 12 kolom terlihat sebagai garis tipis; lingkaran, bujur sangkar, dan batang; angka raksasa dan teks sans tebal rata kiri yang terkunci ke kolom (Helvetica, Arial).
**Gerak khas:** geser tegas sepanjang garis grid dengan `ease.inOut` sekitar 0,4 dtk, tanpa pantulan; tata letak membangun ulang di tiap adegan.
**Jebakan:** tanpa gradasi, bayangan, atau ikon ilustratif; ruang kosong dipertahankan.
**Berat render:** ringan.

## terminal-kode
**Palet:** jendela `#0d1117`, kata kunci `#ff7b72`, nama `#79c0ff`, string `#a5d6ff`, komentar `#8b949e`, diff hijau `#2ea043` dan merah `#f85149`.
**Teknik:** jendela editor atau terminal dengan bilah judul tiga titik dan font monospace sistem. Teks terketik lewat `slice(0, Math.floor(prog*len))`; kursor berkedip dari `Math.floor(t*2)%2`. Baris tes berubah dari gagal ke lulus. Kotak layanan berlabel dihubungkan garis dengan paket yang bergerak.
**Gerak khas:** ketik, jeda, hasil muncul; pindah jendela dengan geser.
**Jebakan:** kode harus benar dan pendek (paling banyak 8 baris per adegan), ukuran huruf terbaca di 9:16. Jangan meniru tampilan atau logo produk nyata.
**Berat render:** ringan.

## siluet
**Palet:** bentuk gelap pekat `#14121f`; langit gradasi (fajar jingga ke merah muda, senja ungu, malam biru tua); satu cahaya aksen hangat.
**Teknik:** 3-5 lapis parallax berisi orang, tempat, dan benda sebagai path tanpa detail dalam. Cahaya aksen (jendela, lentera, matahari) dari `radial-gradient`.
**Gerak khas:** warna langit berpindah lewat `lerp` mengikuti cerita; lapisan melayang pelan; gerak kecil seperti burung atau rumput.
**Varian wayang** (bila diminta, atau untuk budaya dan cerita rakyat): latar diganti layar kain bercahaya lampu, amber di tengah dan cokelat-merah di tepi, dengan anyaman kain tipis. Siluet berukir: lubang ukiran dibuat dengan `fill-rule:evenodd` sehingga cahaya tembus. Sendi berpaku dan tangkai tipis menjulur ke bawah. Benda yang "dijauhkan dari layar" digambar lebih besar dan lebih pudar, tanpa blur. Label berupa plakat gantung bertali, panah berupa sulur yang tumbuh. Transisi khas: siluet membesar sampai menutup layar, lampu diredupkan lalu dinyalakan, atau tirai menutup dan membuka.
**Jebakan:** siluet harus dikenali dari garis luarnya saja, jadi pose dibuat jelas. Teks diletakkan di bagian langit yang kontras.
**Berat render:** ringan-sedang.

## matematika
**Palet:** latar `#12151c`, biru `#58c4dd`, kuning `#f4d35e`, teal `#5cd0b3`, putih.
**Teknik:** rumus disusun dari teks HTML atau SVG (serif miring, sub dan sup, pecahan sebagai dua baris dengan garis), tanpa pustaka luar. Tiap suku elemen tersendiri supaya bisa berpindah dan berganti warna. Kurva diplot dari fungsinya: sampel titik menjadi path lalu tergambar lewat dashoffset. Sumbu dan grid tipis.
**Gerak khas:** suku berpindah tempat saat rumus diubah; bentuk bergeser untuk membuktikan sesuatu; satu warna untuk satu makna sepanjang video.
**Jebakan:** periksa rumus dan hasil hitungnya; satu langkah per momen; paling banyak satu rumus panjang per adegan.
**Berat render:** ringan-sedang.

## kolase-dokumenter
**Palet:** meja kraft `#c9a77a`, kertas gading, stabilo `#ffe14d`, spidol merah `#d7263d`, tinta hitam.
**Teknik:** potongan kertas bertepi sobek (polygon bertitik kasar); kliping berisi judul asli dari naskah dan blok garis abu sebagai teks tiruan; "foto" berupa siluet ber-pattern halftone; label dari huruf guntingan (tiap huruf kotak sendiri, rotasi kecil); selotip. Stabilo berupa rect di belakang teks yang melebar. Lingkaran spidol tergambar lewat dashoffset.
**Gerak khas:** potongan jatuh dengan rotasi kecil dan `ease.back`; kamera mendekat pelan (skala 1 ke 1,08) ke bukti.
**Pengayaan:** potongan kertas bergerak patah-patah 12 langkah per detik (`Math.floor(t*12)/12`) sementara kamera tetap halus. Sisi sobek bertepi kasar, sisi gunting lurus. Angka berupa numeral kondensasi tebal di strip kertas yang "dipotong ulang" saat berubah. Pindah adegan dengan sapuan kamera cepat yang menyembunyikan potongan, atau lembar kertas baru yang digeser naik. Serat kertas dibuat sekali lalu ditumpuk dengan `multiply`.
**Jebakan:** jangan memakai foto, kliping, atau logo media yang nyata. `drop-shadow` dipasang pada grup.
**Berat render:** sedang.

## peta-perjalanan
**Palet:** laut `#cfe3ea`, darat `#efe6d2`, garis pantai `#b9a98a`, rute `#d9482b`, pin gelap.
**Teknik:** peta digambar sendiri sebagai path SVG garis besar wilayah (tanpa data peta dari luar), selalu diberi label nama. Rute tergambar lewat dashoffset dengan penanda bergerak dari `getPointAtLength`; panjang path dihitung di `setup`. Pin berdenyut, wilayah terisi warna, callout bergaris.
**Gerak khas:** kamera terbang antar lokasi lewat `lerp` transform grup peta.
**Jebakan:** bentuk wilayah adalah stilisasi, jadi jangan dipakai untuk menunjukkan batas presisi.
**Berat render:** sedang.

## panel-komik
**Palet:** garis hitam 8 px, warna datar cerah (`#ffd23f`, `#ee4266`, `#3bceac`, `#540d6e`), halaman putih gading.
**Teknik:** panel berupa rect ber-`clipPath`; arsir titik dari pattern SVG; balon bicara (elips berekor) dengan teks kapital; kata bunyi di dalam bentuk bintang bergerigi; garis aksi radial.
**Gerak khas:** panel meluncur masuk, balon muncul dengan `ease.back`, kamera berpindah dari panel ke panel lewat transform dunia.
**Varian pop-art** (bila diminta): hanya merah `#e2231a`, biru `#1f5fbf`, kuning `#ffd51f`, hitam, dan putih gading. Bidang warna diisi titik Ben-Day berjajar selang-seling; pelat warna digeser 2-3 px dari garis hitam seperti cetakan meleset. Garis kuas menipis di ujung. Huruf diberi halo putih yang memutus titik di belakangnya. Angka meledak keluar dari balon ledakan. Kamera mundur sedikit ke celah antar panel setiap kali pindah panel.
**Jebakan:** tokoh dibuat sendiri, bukan tokoh komik terkenal. Paling banyak 3 panel per adegan dan 8 kata per balon.
**Berat render:** sedang.

## isometrik-garis
**Palet:** latar `#0f1720`, garis `#7dd3fc` 2-3 px, aksen `#fbbf24`.
**Teknik:** SVG 2D dengan proyeksi manual `iso(x,y,z) = [(x-y)*0.866, (x+y)*0.5 - z]`. Bangunan dan mesin berupa kotak iso dari tiga sisi path, tanpa isi atau dengan isi sangat tipis, tergambar garis demi garis lewat dashoffset.
**Gerak khas:** setelah tergambar, bagiannya hidup: paket menyusuri rute, kendaraan berjalan, bilah progres terisi.
**Jebakan:** satu sudut proyeksi untuk semua objek; urutan gambar dari belakang ke depan; label HTML tetap datar.
**Berat render:** sedang.

## siaran-retro
**Palet:** biru tua, jingga, magenta, putih; teks krom dari gradien linear bertingkat.
**Teknik:** kartu judul krom, panel timbul (border terang dan gelap), teks berjalan (`translateX` dari `t`), grafik batang bergaya lama. Lapisan layar tabung statis: scanline dari `repeating-linear-gradient`, vignette, pemisahan warna 1-2 px.
**Gerak khas:** gambar stabil dan rapi; goyang tracking sekitar 0,3 dtk hanya di pergantian adegan (irisan `clip-path` bergeser, dihitung dari `t`). Ini bedanya dari glitch-crt.
**Jebakan:** jangan meniru identitas stasiun TV nyata.
**Berat render:** sedang.

## partikel
**Palet:** latar `#0a1024`, titik cyan `#6fe3ff`, ungu `#9b8cff`, putih.
**Teknik:** canvas 2D dengan 1.500-3.000 titik. Posisi target diambil di `setup`: teks dan ikon digambar ke canvas bantu lalu disampel dari `getImageData`. Posisi tiap titik = `lerp(asal, target, ease)` ditambah hanyutan sinus; asal dari `rng(seed)`. Kesan bercahaya dari `globalCompositeOperation='lighter'`, tanpa blur.
**Gerak khas:** berkumpul, diam minimal 1 detik, buyar, lalu membentuk ide berikutnya; aliran titik di antara bagian diagram.
**Jebakan:** label penting tetap teks HTML yang tajam; lebih dari 3.000 titik memperlambat render.
**Berat render:** sedang-berat.

## risograf
**Palet:** kertas `#f2ead8`; 2-3 tinta spot, misalnya merah muda `#ff48b0`, biru `#0078bf`, kuning `#ffe800`.
**Teknik:** butir kertas dari canvas noise `rng` yang dibuat sekali di `setup`. Tiap tinta satu lapis dengan `mix-blend-mode:multiply`, digeser 2-4 px dari lapis lain. Nada dari pattern halftone. Bentuk besar sederhana dan tipografi poster tebal.
**Gerak khas:** lapis tinta masuk bergantian seperti dicetak; getar register kecil dari `rng(seed + Math.floor(t*6))`.
**Jebakan:** paling banyak 3 tinta; halftone hanya pada bentuk besar.
**Berat render:** sedang-berat.

## kaca-cair
**Palet:** antarmuka gelap `#0d1017`; kaca putih transparan 8-14% dengan border putih tipis dan sorot tepi.
**Teknik:** latar berupa antarmuka tiruan buatan sendiri (kartu, grafik, daftar). Efek pembesaran dibuat dengan salinan konten latar yang di-clip ke bentuk kaca dan diperbesar 1,15 kali. Dua kaca menyatu dan memisah memakai satu filter gooey pada satu grup.
**Gerak khas:** kaca meluncur ke bagian yang sedang dijelaskan dan membesar saat fokus.
**Jebakan:** `backdrop-filter` dan blur besar dilarang; paling banyak 3 kaca per adegan; jangan meniru aplikasi nyata.
**Berat render:** berat.

## flat-sains
**Palet:** langit `#090b2c` ke `#18134f` ke `#3a1a6c`; objek teal, jingga, kuning `#ffd23f`, merah muda `#ff5d8f`, hijau `#38e08e`, cyan `#56e8ff`.
**Teknik:** canvas 2D, semua bentuk tanpa garis tepi. Bentuk dasar "bola": gradasi linear tiga warna dari arah cahaya kiri-atas, dua bayangan sabit datar bertingkat di sisi gelap, satu sabit sorot tipis di sisi terang. Cahaya radial lembut di belakang objek penting. Latar: gradasi, 2-3 cahaya nebula, bintang berkelip (posisi dari `rng`, kelip dari sinus) dengan parallax. Label berupa pil putih membulat berbayangan, panah berupa kurva titik-titik berkepala, teks sans tebal membulat (`"Nunito","Arial Rounded MT Bold",system-ui`) dengan bayangan geser gelap. Tokoh bulat bermata putih besar yang berkedip.
**Lapisan akhir:** butir halus mode `overlay`, opasitas sekitar 0,1, dari tile noise 256 px yang dibuat sekali dan digeser tiap 1/24 detik.
**Gerak khas:** masuk dengan pantulan lembut, mengambang pelan, cahaya berdenyut.
**Cara menjelaskan:** kamera berpindah lewat skala (mundur sampai benda menjadi titik, atau menyelam ke dalam benda); benda besar melintas di depan sebagai wipe; angka besar membulat.
**Jebakan:** jangan menambah garis tepi; paling banyak sekitar 600 bintang; tokoh dibuat sendiri.
**Berat render:** sedang.

## memphis
**Palet:** pastel `#f9c3d2`, `#a9e5d0`, `#cbb8f4`, `#fff0a6`, krem `#fff8ec`; primer magenta `#ff4f9b`, biru `#2b62ff`, kuning `#ffd02e`, teal `#00b2a0`, merah `#ff5a3c`; hitam.
**Teknik:** SVG. Setiap bentuk = isi datar + garis hitam tebal + bayangan keras (salinan hitam yang digeser, tanpa blur). Dekor: coretan bergelombang, zigzag, grid titik, kepingan terrazzo, segitiga konfeti. Latar pastel terbelah oleh baji warna lain. Huruf tebal membulat dan huruf blok.
**Lapisan akhir:** butir cetak tipis dari tile noise yang dibuat sekali.
**Gerak khas:** patah-patah 12 langkah per detik (`Math.floor(t*12)/12`); bentuk muncul satu per satu dengan `ease.back`; coretan tergambar lewat dashoffset; squash dan stretch.
**Cara menjelaskan:** pindah adegan dengan pita bergaris atau polkadot yang menyapu layar; panah berupa bentuk gemuk bergaris tebal; penghitung berupa stiker yang muncul tiap angka berubah; momen kunci diberi starburst berputar.
**Jebakan:** paling banyak sekitar 12 dekor per adegan dan jangan menaruh dekor di belakang teks.
**Berat render:** ringan-sedang.

## isometrik-pastel
**Palet:** pastel `#dbe3f6`, `#aab6e8`, `#8fd9bd`, `#ffd9cf`; satu aksen koral `#ff6b5b`; mint `#3ccf9a`; tinta `#2d3058`.
**Teknik:** proyeksi isometrik 30 derajat `iso(x,y,z) = [(x-y)*0.866, (x+y)*0.5 - z]`. Kotak digambar tiga sisi dengan tiga nada dari satu warna (atas terang, kiri sedang, kanan gelap). Ubin lantai melayang dengan satu lapis bayangan panjang lembut. Strip gelap tipis di kaki benda sebagai kontak. Urutan gambar dari belakang ke depan menurut `x+y`. Orang kecil untuk skala.
**Gerak khas:** ubin naik ke layar, benda muncul satu per satu dengan pantulan, lalu hidup: lampu berkedip, kipas berputar, kubus data mengalir, orang berjalan.
**Cara menjelaskan:** satu lantai panjang (misalnya rak data, ban berjalan, mesin, monitor, grafik batang) yang ditelusuri kamera dari bagian ke bagian; tag label putih disematkan pada benda di lapisan layar yang datar; konektor putus-putus melengkung; papan penghitung; tag angka menumpang di batang terbaru.
**Jebakan:** bayangan jangan berlapis ganda; label tidak ikut miring.
**Berat render:** sedang.

## manga
**Palet:** hitam dan putih saja, dengan abu-abu hanya dari screentone.
**Teknik:** panel bercelah miring. Garis tinta kuas yang menipis di ujung (poligon berlebar berubah). Garis fokus radial berupa segitiga tipis dari tepi ke pusat, benihnya diganti tiap dua langkah pada 12 langkah per detik sehingga "bergetar". Screentone dari pattern titik bergrid 45 derajat dengan kepadatan bergradasi. Kata bunyi berhuruf tebal miring dengan tepi putih; pakai kata bunyi Indonesia (DUAR, DEG, KLIK, TING) kecuali pengguna meminta katakana. Balon bicara dan kotak narasi.
**Lapisan akhir:** serat kertas dan bintik tinta, dibuat sekali lalu ditumpuk dengan `multiply`.
**Gerak khas:** panel menghantam masuk berurutan sesuai arah baca dengan getar kamera singkat, patah-patah 12 langkah per detik.
**Cara menjelaskan:** 2-3 halaman, balik halaman membawa cerita; panah tebal bertepi; angka dihitung di kotak narasi; ledakan garis fokus di momen kunci; panel yang belum "ditinta" tampil sebagai sketsa biru pucat.
**Jebakan:** tokoh dibuat sendiri; arah baca kiri ke kanan; paling banyak 8 kata per balon.
**Berat render:** sedang.

## pulpen-buku-tulis
**Palet:** kertas `#f7f5ee`, garis buku biru muda dan garis margin merah, tinta biru `#1f3fa8`, pulpen merah untuk yang salah.
**Teknik:** canvas. Garis berupa polyline dengan tekanan berubah (lebar dan alpha dari noise sepanjang goresan) dan gumpalan tinta di awal goresan. Kontur ditelusuri dua kali, sedikit meleset. Bagian gelap dari arsir 45 derajat berlapis: lapis jarang, lapis silang di sisi bayangan, lapis pendek di sudut tergelap; arsir menghindari teks. Huruf gelembung dengan bayangan berarsir. Coretan pinggir (bintang, kubus, spiral) dan lubang kertas.
**Gerak khas:** garis tergores satu per satu, arsir menumpuk lapis demi lapis.
**Cara menjelaskan:** satu halaman panjang yang digulir kamera ke samping lalu ke bawah; judul huruf gelembung; kotak berbayangan arsir; pulpen merah menandai yang salah; angka ditinta ulang saat berubah.
**Hemat render (wajib):** goresan yang sudah selesai digambar sekali ke canvas simpanan; tiap frame hanya menggambar simpanan itu ditambah goresan yang sedang berjalan.
**Jebakan:** ribuan garis arsir yang digambar ulang tiap frame membuat render sangat lambat.
**Berat render:** berat.

## sketsa-pensil
**Palet:** kertas krem, grafit `#3a3a3a` beralpha rendah.
**Teknik:** tiga lintasan berurutan: garis konstruksi tipis dan panjang yang melewati ujungnya (lingkaran, sumbu); kontur tegas lebih gelap dengan aksen lebih berat di sisi bayangan; arsir searah yang dipecah menjadi sapuan sepanjang tangan, hanya di sisi bayangan. Smudge berupa bentuk abu lembut di bawah arsir. Sorot dibuat seperti penghapus: bentuk sewarna kertas di atas grafit. Gigi kertas: tile noise dibuat sekali, grafit dikalikan dengannya sehingga garis tampak putus-putus. Jilid spiral di tepi.
**Gerak khas:** konstruksi muncul samar, kontur menegas di atasnya, arsir menyapu, lalu penghapus mengangkat sorot.
**Cara menjelaskan:** kamera mengikuti pensil melintasi halaman; catatan pinggir tulisan tangan berpanah; angka dipensil ulang; halaman dibalik untuk bagian baru seperti grafik.
**Hemat render (wajib):** sama seperti pulpen-buku-tulis, goresan selesai disimpan ke canvas.
**Jebakan:** jangan menggambar ulang semua arsir tiap frame.
**Berat render:** berat.

## cat-air
**Palet:** kertas putih hangat; cerulean `#4a90c2`, kuning `#f2c53d`, merah alizarin `#c8324b`, hijau daun `#5a9a4a`, abu kebiruan `#3d4654`.
**Teknik:** tiap sapuan = 6-10 poligon bertepi goyang (titik digeser `rng`) dengan alpha 0,06-0,1 yang ditumpuk, sehingga tepinya berlapis. Tepi menggenang: garis luar tipis sewarna yang lebih gelap. Basah-di-basah: gradasi radial warna kedua di dalam sapuan. Bagian putih adalah kertas yang dibiarkan. Sketsa pensil tipis tersisa di tepi bentuk. Tekstur kertas dari tile noise. Tulisan kuas dari font tulisan tangan (`"Caveat","Segoe Print","Comic Sans MS",cursive`).
**Gerak khas:** sapuan membanjir keluar dari pusatnya; judul ditulis goresan demi goresan.
**Cara menjelaskan:** satu lembar sketsa panjang yang disusuri kamera; panah berupa sapuan kuas bulat yang menipis; label ditulis kuas dan ditulis ulang saat berubah; lingkaran merah alizarin untuk tekanan.
**Hemat render (wajib):** semua sapuan digambar sekali ke canvas simpanan di `setup`; animasi hanya membuka simpanan itu dengan clip lingkaran yang membesar. Jangan mengolah piksel per frame.
**Jebakan:** paling banyak sekitar 8 sapuan besar per adegan.
**Berat render:** berat.

## model-kertas
**Palet:** alas potong hijau `#2f7d5b` bergrid cetak; kartu `#f5f0e4`; cetakan biru `#2f6db3`, jingga `#ee6b2d`, kuning `#f4b630`, merah `#d83a2e`, hijau `#2e9a57`.
**Teknik:** canvas 2D dengan proyeksi 3D manual. Model kotak-kotak dari muka datar tercetak, dengan garis lipat titik-titik, tab lem, dan celah sambungan tipis. Tiap muka diberi 3-4 nada terang-gelap menurut arah hadapnya, ditambah bayangan kontak lembut di alas. Jaring datar melipat sendiri menjadi bentuk 3D lewat rotasi tiap muka pada engselnya.
**Gerak khas:** patah-patah 12 langkah per detik dengan getar kecil ala stop-motion; potongan melompat ke tempatnya; kamera meluncur di atas alas.
**Cara menjelaskan:** satu alas panjang; panah berupa strip kertas berlipat yang membuka; label berupa kartu tenda yang dijatuhkan ke bendanya; penghitung berupa kartu tenda yang dicetak ulang; yang salah diberi bendera merah yang kemudian berputar menjadi hijau.
**Hemat render (wajib):** hanya kotak dan prisma, paling banyak 6 model per adegan; tekstur alas dibuat sekali; tanpa blur kedalaman.
**Jebakan:** urutan gambar muka harus dari belakang ke depan, kalau tidak model tampak tembus.
**Berat render:** sangat berat.

## Pengayaan style lama

Blok ini dipakai bersama file `styles/<slug>.md` saat style lamanya dipilih.

**papercut, tambahan:** tiap lembar punya tepi terang 1-2 px (inti kertas) dan bayangan jatuh ke lembar di belakangnya. Tepi guntingan berupa segmen lurus pendek yang sedikit goyang, bukan kurva mulus; tepi sobek memperlihatkan inti putih berserat. Susun sebagai satu diorama panjang yang disusuri kamera dari stasiun ke stasiun dengan parallax (0,3 jauh, 0,6 tengah, 1 utama, 1,25 depan). Elemen yang dijatuhkan melewati posisinya lalu mengendap, dan bayangannya terangkat selama masih di udara. Panah berupa strip kertas yang tumbuh, label berupa tag kertas, angka berupa ubin digit yang ditukar, tekanan berupa cincin atau sunburst kertas yang muncul di belakang. Serat kertas dibuat sekali.

**origami, tambahan:** tiap faset diberi gradasi cahaya sendiri; rusuk bersama ditandai lipatan lembah (gelap) atau gunung (terang); kertas dua nada untuk sisi depan dan belakang. Model terbuka dari lembar datar, lipatan demi lipatan. Latar berupa meja studio mulus dengan bayangan meja lembut. Kamera bergerak menyusuri satu meja panjang. Panah berupa kertas berlipat di meja dengan label tercetak di atasnya, angka di kartu tenda yang melipat ulang, tekanan berupa kilau lampu utama.

**stop-motion, tambahan:** gerak patah-patah 12 langkah per detik (`Math.floor(t*12)/12`); bentuk gumpalan bergetar halus dengan `rng(seed + Math.floor(t*6))`. Permukaan diberi sidik jari dan bekas alat (garis lengkung tipis beropasitas rendah) dan siluet yang tidak rata. Benda muncul dengan squash dan stretch, pergi dengan jatuh atau digeser keluar layar. Panah berupa gulungan tanah liat, huruf dan angka ditekan ke tanah liat dan dibentuk ulang tiap berubah, yang salah diberi X merah yang ditempel disertai getar. Lapisan akhir vignette hangat; tanpa blur kedalaman.

## Aturan untuk semua style

Berlaku untuk setiap proyek style 2D (lama, baru, maupun kustom), tidak untuk style 3D:

> ATURAN UMUM. (1) Lapisan akhir style (butir, serat, tekstur) dan semua tekstur diam dibuat sekali di `setup` lalu dipakai ulang; jangan mengolah piksel per frame. (2) Adegan baru tidak selalu berarti ganti layar. Bila idenya berlanjut, elemen penting digambar di posisi yang sama pada akhir adegan lama dan awal adegan baru (lewat fungsi di `shared.js`) sehingga crossfade tidak terlihat, lalu elemen itu bergerak atau berubah bentuk. Ganti layar penuh hanya saat topik, waktu, atau tempat berpindah, memakai transisi khas style. (3) Ukuran teks dengan `U = Math.min(CFG.W, CFG.H) / 1080`: judul minimal `66*U`, label minimal `42*U`, angka kunci minimal `96*U`. (4) Catat kejadian yang perlu bunyi lewat patch checkpoint `{"animasi": {"kejadian": {"3": [{"dt": 0.8, "jenis": "pop"}]}}}`: kuncinya nomor adegan, `dt` detik sejak awal adegan, `jenis` salah satu dari pop, ketuk, desis, gores, cap, benar, salah, puncak. Paling banyak 4 kejadian per adegan dan satu `puncak` per video.

Arti jenis bunyi: `pop` benda muncul, `ketuk` label mendarat atau angka berdetak, `desis` pergantian layar atau gerak kamera besar, `gores` garis yang sedang digambar, `cap` benda berat mendarat, `benar` dan `salah` untuk hasil, `puncak` untuk angka atau momen terpenting.

**Cara menjelaskan, style 15-28** (dipakai saat menulis kolom visual naskah dan adegan):

| Style | Cara menjelaskan |
|---|---|
| papan-tulis | Kamera geser ke papan kosong; lingkaran aksen untuk tekanan |
| grafik-data | Satu perubahan kunci disorot; angka menghitung naik |
| swiss-grid | Tata letak membangun ulang; angka raksasa sebagai tekanan |
| terminal-kode | Ketik, jalankan, hasil; gagal merah lalu lulus hijau |
| siluet | Cahaya aksen menunjuk yang penting; langit berganti berarti waktu berganti |
| matematika | Suku berpindah tempat; satu warna satu makna |
| kolase-dokumenter | Stabilo sebagai tekanan; kamera mendekat ke bukti |
| peta-perjalanan | Rute tergambar; kamera terbang antar lokasi |
| panel-komik | Dibaca panel demi panel; kata bunyi di momen kunci |
| isometrik-garis | Digambar dulu, baru alirannya bergerak |
| siaran-retro | Kartu judul per bagian; teks berjalan untuk fakta kecil |
| partikel | Berkumpul berarti ide terbentuk; buyar berarti pindah ide |
| risograf | Lapis tinta masuk bergantian; warna tumpang menandai hubungan |
| kaca-cair | Kaca menyorot bagian antarmuka yang dibahas |

## Musik dan efek suara buatan kode (Tahap 4)

Pertanyaan musik di Tahap 4 (menggantikan pertanyaan musik di `tahap-4-mp4.md`) berupa satu pertanyaan dengan pilihan: **musik sendiri (unggah file)**, **musik sintetis**, atau **tanpa musik**; ditambah **efek suara: ya atau tidak**. Sebut sekali bahwa musik sintetis hanyalah alas nada sederhana, bukan pengganti lagu. Kalau tidak dijawab: tanpa musik, tanpa efek suara.

Efek suara butuh waktu adegan, jadi checkpoint harus ikut diunggah. Tanpa checkpoint, hanya musik sintetis yang bisa dibuat.

Efek suara mengikuti kejadian di layar bila checkpoint punya `animasi.kejadian` (dicatat di Tahap 3 menurut ATURAN UMUM). Kalau tidak ada, skrip memakai cadangan: desis dan ketuk di tiap pergantian adegan.

1. Ambil durasi (`audio.duration` di checkpoint, atau `ffprobe` pada audio) dan daftar `start` dari `python scripts/checkpoint.py show <ckpt> --key timing`.
2. Kalau `animasi.kejadian` ada, tulis `/mnt/user-data/outputs/kejadian.json` berisi daftar `{"t": <start adegan + dt>, "jenis": "..."}` untuk semua kejadian. Lalu simpan skrip berikut sebagai `/mnt/user-data/outputs/suara.py` dan jalankan `python suara.py <durasi> <start1,start2,...> /mnt/user-data/outputs [kejadian.json]`:

```python
import sys,math,wave,struct,random,json
D=float(sys.argv[1]);ST=[float(x) for x in sys.argv[2].split(',') if x];out=sys.argv[3].rstrip('/')
EV=json.load(open(sys.argv[4])) if len(sys.argv)>4 else []
R=32000;N=int(D*R);rg=random.Random(7);P=2*math.pi
def simpan(nama,buf):
    w=wave.open(out+'/'+nama,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R)
    w.writeframes(b''.join(struct.pack('<h',int(max(-1,min(1,v))*32000)) for v in buf));w.close()
# musik: pad 4 akor berulang, tiap akor 4 dtk
AK=[(220,277.18,329.63),(196,246.94,293.66),(174.61,220,261.63),(196,246.94,329.63)]
m=[0.0]*N
for i in range(N):
    t=i/R;k=int(t//4)%4;u=(t%4)/4;env=min(1,u*6)*min(1,(1-u)*6)
    v=sum(math.sin(P*f*t)+.4*math.sin(2*P*f*t) for f in AK[k])/4.2
    m[i]=v*env*.5*min(1,t/1.5)*min(1,(D-t)/2)
simpan('musik-sintetis.wav',m)
s=[0.0]*N
def nada(t,f0,f1,d,g,kotak=False):
    a=int(t*R);ph=0.0
    for j in range(int(d*R)):
        if 0<=a+j<N:
            p=j/(d*R);ph+=P*(f0+(f1-f0)*p)/R;v=math.sin(ph)
            if kotak:v=(1 if v>0 else -1)*.5
            s[a+j]+=v*(1-p)**2*g
def bising(t,d,g,k0=.3,k1=.3,naik=False):
    a=int(t*R);lp=0.0
    for j in range(int(d*R)):
        if 0<=a+j<N:
            p=j/(d*R);lp+=(rg.uniform(-1,1)-lp)*(k0+(k1-k0)*p)
            s[a+j]+=lp*g*(math.sin(math.pi*p)**2 if naik else (1-p)**2)
B={'desis':lambda t:bising(t-.15,.35,.6,.05,.4,True),
   'pop':lambda t:nada(t,620,280,.1,.3),
   'ketuk':lambda t:(nada(t,820,820,.06,.2),bising(t,.02,.2,.8,.8)),
   'gores':lambda t:[bising(t+x*.05,.05,.12,.6,.6,True) for x in range(8)],
   'cap':lambda t:(nada(t,130,42,.26,.5),bising(t,.06,.3,.2,.2)),
   'benar':lambda t:(nada(t,1046.5,1046.5,.9,.16),nada(t+.09,1568,1568,.9,.14)),
   'salah':lambda t:(nada(t,220,220,.14,.14,True),nada(t+.16,174.6,174.6,.24,.14,True)),
   'puncak':lambda t:(nada(t,130,42,.3,.55),bising(t,.6,.25,.15,.03),[nada(t,f,f,1.6,.07) for f in (220,329.63,440,523.25)])}
if EV:
    for e in EV:
        if e.get('jenis') in B: B[e['jenis']](float(e['t']))
else:
    for st in ST[1:]: B['desis'](st);B['ketuk'](st+.35)
simpan('sfx-sintetis.wav',s)
```

3. Efek suara dicampur ke VO lebih dulu:

```bash
ffmpeg -y -i <audio VO> -i sfx-sintetis.wav -filter_complex "[1]volume=0.6[s];[0][s]amix=inputs=2:normalize=0:duration=first" -c:a aac -b:a 160k vo-sfx.m4a
```

4. Render seperti di `tahap-4-mp4.md`, dengan `--audio vo-sfx.m4a` bila efek suara dipakai dan `--music musik-sintetis.wav --music-vol 0.18` bila musik sintetis dipakai.
5. Kalau pengguna minta nuansa lain, ubah akor, tempo, atau jenis bunyi di skrip. Jangan mengunduh audio dari internet.
6. Simpan pilihan ke `{"keputusan": {"audio_sintetis": {"musik": true, "sfx": true}}}` bila checkpoint ada.