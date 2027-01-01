# # Backpropagation dari satu contoh ke empat pola OR
# **Pertemuan 14 · Praktikum jaringan saraf tiruan · 60 menit**
# 
# Jalankan sel berurutan dengan **Shift + Enter**. Sebelum membuka hasil, tulis dugaan di sel jawaban dengan mengeklik dua kali. Jika ingin mencoba dari awal, mulai ulang kernel dan jalankan semua sel. Tidak ada data eksternal atau angka acak.
# 
# Di notebook ini, setiap kolom adalah satu contoh. Superskrip pada slide menandai lapisan. Kita tulis $W^2$ sebagai `W2` dan $a^3$ sebagai `a3`. Operator `@` mengalikan matriks, `*` mengalikan elemen yang bersesuaian, dan `.T` menukar baris dengan kolom.
# 
# ## 1. Siapkan jaringan 2–2–1 · Slide 12–13
# Dua masukan menuju dua neuron tersembunyi, lalu satu neuron keluaran. Semua neuron selain masukan memakai sigmoid. Perhatikan tanda kedua bobot pada W3.

import numpy as np
import matplotlib.pyplot as plt

np.set_printoptions(precision=6, suppress=True)

def awal():
    # Urutan parameter selalu W2, b2, W3, b3.
    W2 = np.array([[0.5, -0.5], [-0.5, 0.5]])
    b2 = np.array([[-0.5], [0.5]])
    W3 = np.array([[1.0, -1.0]])
    b3 = np.array([[0.0]])
    return W2, b2, W3, b3

x = np.array([[1.0], [0.0]])
y = np.array([[1.0]])
P = awal()
nama = ['W2', 'b2', 'W3', 'b3']
for label, nilai in zip(nama, P):
    print(label, nilai.shape, '\n', nilai)

# ## 2. Hitung prediksi dan biaya · Slide 14–16
# Hitung dahulu $z^2=W^2x+b^2$ di kertas. Berapa nilai sigmoid jika masukannya nol?
# 
# Untuk satu keluaran dan $m$ contoh, $C=\frac{1}{2m}\sum_i(a_i^3-y_i)^2$. Fungsi biaya di bawah khusus untuk jaringan dengan satu keluaran.

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def turunan(a):
    # Argumen a sudah merupakan hasil sigmoid.
    return a * (1 - a)

def maju(P, X):
    W2, b2, W3, b3 = P
    z2 = W2 @ X + b2
    a2 = sigmoid(z2)
    z3 = W3 @ a2 + b3
    a3 = sigmoid(z3)
    return z2, a2, z3, a3

def biaya(P, X, Y):
    a3 = maju(P, X)[-1]
    return 0.5 * np.mean((a3 - Y)**2)

z2, a2, z3, a3 = maju(P, x)
for label, nilai in zip(['z2', 'a2', 'z3', 'a3'], [z2, a2, z3, a3]):
    print(label, nilai.ravel())
print('Biaya awal', biaya(P, x, y))

# ## 3. Telusuri delta dan gradien · Slide 20–32
# **BP1** menghitung delta keluaran. **BP2** membawa delta ke neuron tersembunyi melalui transpos W3. **BP3** memberi gradien bias. **BP4** mengalikan delta tujuan dengan aktivasi asal.
# 
# Untuk satu sampel, $\delta^3=(a^3-y)\odot\sigma'(z^3)$. Saat ada beberapa kolom, kode menjumlahkan kontribusi setiap kolom dan membagi dengan jumlah contoh hanya sekali.

def mundur(P, X, Y):
    W2, b2, W3, b3 = P
    z2, a2, z3, a3 = maju(P, X)
    m = X.shape[1]
    d3 = (a3 - Y) * turunan(a3)         # BP1
    d2 = (W3.T @ d3) * turunan(a2)      # BP2
    gb3 = d3.mean(axis=1, keepdims=True) # BP3
    gb2 = d2.mean(axis=1, keepdims=True)
    gW3 = (d3 @ a2.T) / m               # BP4
    gW2 = (d2 @ X.T) / m
    return d3, d2, (gW2, gb2, gW3, gb3)

d3, d2, G = mundur(P, x, y)
print('Delta keluaran', d3.ravel())
print('Delta tersembunyi', d2.ravel())
for label, grad in zip(nama, G):
    print('Gradien', label, '\n', grad)

# **Jawaban A.** Mengapa dua delta tersembunyi berbeda tanda? Mengapa kolom kedua gradien W2 berisi nol? Tunjuk angka yang mendukung jawaban Anda.
# 
# _Tulis jawaban di sini._

# ## 4. Perbarui semua parameter · Slide 33–35
# Gunakan $w_{baru}=w_{lama}-\eta\,\partial C/\partial w$. Hitung W3 baris pertama kolom pertama untuk η = 1. Apakah bobot ini bertambah atau berkurang? Parameter awal tetap tersimpan dalam P.

def langkah(P, G, eta):
    return tuple(p - eta * g for p, g in zip(P, G))

P1 = langkah(P, G, eta=1.0)
for label, nilai in zip(nama, P1):
    print(label, '\n', nilai)
for label, model in [('Sebelum', P), ('Sesudah', P1)]:
    print(label, 'prediksi = %.6f, biaya = %.6f' %
          (maju(model, x)[-1].item(), biaya(model, x, y)))
assert biaya(P1, x, y) < biaya(P, x, y)

# **Coba sendiri.** Ganti target pada sel berikut menjadi 0 dan jalankan lagi. Sel ini selalu mulai dari P, sehingga percobaan lain tidak ikut berubah.

target_coba = 1.0  # Ubah menjadi 0.0
yc = np.array([[target_coba]])
delta, _, grad = mundur(P, x, yc)
Pc = langkah(P, grad, 1.0)
print('Delta keluaran', delta.item())
print('W3 baru', Pc[2])
print('Prediksi baru', maju(Pc, x)[-1].item())

# **Jawaban B.** Catat prediksi sesudah satu langkah untuk kedua target. Jelaskan bagaimana tanda delta memengaruhi W3.
# 
# _Tulis jawaban di sini._

# ## 5. Latih empat pola OR · Slide 15 dan 34–35
# Target bernilai 1 jika setidaknya satu masukan bernilai 1. Satu epoch di sini berarti satu pembaruan menggunakan rata-rata gradien keempat pola. Setiap percobaan dimulai dari bobot awal yang sama. Indeks 0 menyatakan kondisi sebelum pelatihan.

X = np.array([[0., 0., 1., 1.],
              [0., 1., 0., 1.]])
Y = np.array([[0., 1., 1., 1.]])

def latih(eta, epoch):
    model = awal()
    riwayat = [biaya(model, X, Y)]
    for _ in range(epoch):
        _, _, grad = mundur(model, X, Y)
        model = langkah(model, grad, eta)
        riwayat.append(biaya(model, X, Y))
    return model, riwayat

laju = [0.1, 1.0, 100.0]  # Tambahkan 10.0 untuk eksperimen lanjutan.
epoch = 500
fig, ax = plt.subplots(figsize=(8, 4))
print('Urutan masukan', X.T.astype(int).tolist())
print('Target        ', Y.astype(int).ravel())
for eta in laju:
    model, riwayat = latih(eta, epoch)
    pred = maju(model, X)[-1]
    kelas = (pred >= 0.5).astype(int)
    print(f'η = {eta:g}, biaya awal = {riwayat[0]:.6f}, akhir = {riwayat[-1]:.6f}')
    print('Prediksi', pred.ravel(), 'kelas', kelas.ravel(),
          'benar', int((kelas == Y).sum()), 'dari 4')
    ax.plot(riwayat, label=f'η = {eta:g}', linewidth=2)
ax.set(xlabel='Epoch', ylabel='Biaya rata-rata', title='Pelatihan empat pola OR')
ax.legend()
ax.grid(alpha=0.25)
fig.tight_layout()
plt.show()

# **Jawaban C.** Catat biaya akhir, jumlah prediksi benar, dan pola yang salah untuk setiap η. Mengapa jumlah prediksi benar saja belum cukup untuk membandingkan dua jaringan? Semua pola ini adalah data latih.
# 
# _Tulis jawaban di sini._

# ## 6. Uji saturasi · Slide 36–37
# Kedua neuron memiliki target 1. Bandingkan besar selisih dengan nilai mutlak delta. Untuk laju belajar yang sama, bias mana yang berubah lebih banyak?

for a in [0.5, 0.01]:
    selisih = a - 1
    delta = selisih * turunan(a)
    print(f'a = {a:.2f}, selisih = {selisih:.2f}, turunan = {turunan(a):.4f}, delta = {delta:.6f}')

# **Jawaban D.** Jelaskan mengapa delta kecil belum tentu berarti prediksi sudah tepat. Hubungkan dengan salah satu kurva pada percobaan OR.
# 
# _Tulis jawaban di sini._

# ## Opsional · Periksa sembilan gradien dengan beda hingga
# Untuk setiap parameter, geser nilainya sedikit ke atas dan ke bawah. Bagi selisih biaya dengan dua kali besar pergeseran. Jika hasilnya dekat dengan gradien backpropagation, implementasi kita konsisten pada contoh yang diuji.

def periksa(X_uji, Y_uji):
    model = awal()
    _, _, grad = mundur(model, X_uji, Y_uji)
    h = 1e-5
    selisih = []
    for p, g in zip(model, grad):
        for idx in np.ndindex(p.shape):
            lama = p[idx]
            p[idx] = lama + h
            plus = biaya(model, X_uji, Y_uji)
            p[idx] = lama - h
            minus = biaya(model, X_uji, Y_uji)
            p[idx] = lama
            numerik = (plus - minus) / (2*h)
            selisih.append(abs(numerik - g[idx]))
    print(f'{len(selisih)} parameter, selisih maksimum = {max(selisih):.2e}')
    assert max(selisih) < 1e-7, 'Periksa kembali rumus BP1 sampai BP4.'

periksa(x, y)
periksa(X, Y)
