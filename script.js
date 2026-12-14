// ======================================
// AGISA PRINTING - SCRIPT ADMIN
// ======================================

// CEK LOGIN ADMIN
if (sessionStorage.getItem("adminLogin") !== "true") {
    window.location.href = "login.html";
}

// AMBIL DATA PESANAN
let orders = JSON.parse(localStorage.getItem("AGISAOrders")) || [];

// FORMAT RUPIAH
function rupiah(value) {
    return "Rp" + Number(value || 0).toLocaleString("id-ID");
}

// SIMPAN DATA
function save() {
    localStorage.setItem("AGISAOrders", JSON.stringify(orders));
    render();
}

// PINDAH HALAMAN
function showPage(page) {
    document.querySelectorAll(".page").forEach(function (item) {
        item.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    const titles = {
        dashboard: "Dashboard",
        pesanan: "Data Pesanan",
        pelanggan: "Data Pelanggan",
        laporan: "Rekap Pesanan",
        pengaturan: "Pengaturan Admin"
    };

    document.getElementById("pageTitle").textContent = titles[page];
    render();
}

// BUKA FORM PESANAN
function bukaForm() {
    document.getElementById("orderForm").reset();
    document.getElementById("editId").value = "";
    document.getElementById("formTitle").textContent = "Tambah Pesanan";
    document.getElementById("modal").style.display = "flex";
}

// SIMPAN PESANAN
document.getElementById("orderForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const id = document.getElementById("editId").value;

    const data = {
        id: id || Date.now().toString(),
        nama: document.getElementById("nama").value,
        hp: document.getElementById("hp").value,
        layanan: document.getElementById("layanan").value,
        jumlah: Number(document.getElementById("jumlah").value),
        harga: Number(document.getElementById("harga").value),
        status: document.getElementById("status").value,
        tanggal: new Date().toLocaleDateString("id-ID")
    };

    if (id) {
        const index = orders.findIndex(function (item) {
            return item.id === id;
        });

        if (index !== -1) {
            orders[index] = {
                ...orders[index],
                ...data
            };
        }
    } else {
        orders.unshift(data);
    }

    save();

    document.getElementById("modal").style.display = "none";
    document.getElementById("orderForm").reset();

    alert("Pesanan berhasil disimpan!");
});

// EDIT PESANAN
function editPesanan(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    document.getElementById("editId").value = data.id;
    document.getElementById("nama").value = data.nama || "";
    document.getElementById("hp").value = data.hp || "";
    document.getElementById("layanan").value = data.layanan || "";
    document.getElementById("jumlah").value = data.jumlah || 1;
    document.getElementById("harga").value = data.harga || 0;
    document.getElementById("status").value = data.status || "Menunggu";

    document.getElementById("formTitle").textContent = "Edit Pesanan";
    document.getElementById("modal").style.display = "flex";
}

// HAPUS PESANAN
function hapusPesanan(id) {
    if (confirm("Yakin ingin menghapus pesanan ini?")) {
        orders = orders.filter(function (item) {
            return item.id !== id;
        });

        save();
        alert("Pesanan berhasil dihapus!");
    }
}

// UBAH STATUS

function ubahStatus(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    if (data.status === "Menunggu") {
        data.status = "Diproses";
        alert("Pesanan berhasil dimulai!");
    } 
    else if (data.status === "Diproses") {
        data.status = "Selesai";
        alert("Pesanan berhasil diselesaikan!");
    } 
    else if (data.status === "Selesai") {
        alert("Pesanan ini sudah selesai.");
        return;
    }

    save();
}

// LIHAT DETAIL PESANAN
function lihatDetail(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    document.getElementById("detailContent").innerHTML = `
        <p><b>Nama:</b> ${data.nama || "-"}</p>
        <p><b>Nomor HP:</b> ${data.hp || "-"}</p>
        <p><b>Layanan:</b> ${data.layanan || "-"}</p>
        <p><b>Jumlah:</b> ${data.jumlah || 0}</p>
        <p><b>Harga:</b> ${rupiah(data.harga)}</p>
        <p><b>Status:</b> ${data.status || "-"}</p>
        <p><b>Tanggal:</b> ${data.tanggal || "-"}</p>
    `;

    document.getElementById("detailModal").style.display = "flex";
}

// ======================================
// CETAK NOTA (gaya struk kasir)
// ======================================
//
// Data pesanan yang dibaca (semua opsional, kecuali id):
//   id, tanggal, jam, kasir, nama, alamat, hp
//   items: [{ nama, qty, satuan, harga }]   <- daftar barang (kalau tidak ada, dipakai layanan/jumlah/harga lama)
//   tipe ("tunai" / "kredit"), status, jatuhTempo, sisaLimit
//   pembayaran: [{ tanggal, metode, jumlah }]

// ===== DATA TOKO =====
const TOKO = {
    nama: "AGISA PRINTING",
    alamat: "Jl. Kalimantan No.53, Sananwetan, Kec. Sananwetan,<br>Kota Blitar, Jawa Timur 66137",
    telp: "085856977939"
};

// Isi dengan nama/path file logo yang kamu download, contoh: "logo.png"
// File logo harus ada di folder yang sama dengan halaman webmu.
// Kalau dikosongkan, dipakai ikon toko bawaan (SVG) di bawah.
const LOGO_SRC = "notaprintimage.jpg";

const LOGO_BAWAAN = `
    <svg width="90" height="80" viewBox="0 0 90 80" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 4h66l8 20H4z" fill="#000"/>
        <path d="M4 24c0 6 5 9 9 9s9-3 9-9c0 6 5 9 9 9s9-3 9-9c0 6 5 9 9 9s9-3 9-9c0 6 5 9 9 9s9-3 9-9c0 6 4 9 8 9V24z" fill="#000"/>
        <path d="M10 36v40h70V36" fill="none" stroke="#000" stroke-width="6"/>
        <rect x="20" y="46" width="22" height="30" fill="none" stroke="#000" stroke-width="5"/>
        <rect x="52" y="46" width="18" height="16" fill="none" stroke="#000" stroke-width="5"/>
    </svg>
`;

function cetakNota(id) {
    const data = orders.find(function (item) {
        return item.id === id;
    });

    if (!data) return;

    // 1. Siapkan daftar barang
    let items = data.items;

    if (!items || items.length === 0) {
        const qty = Number(data.jumlah) || 1;
        items = [{
            nama: data.layanan || "Pesanan",
            qty: qty,
            satuan: "pcs",
            harga: (Number(data.harga) || 0) / qty
        }];
    }

    // 2. Hitung total
    const totalQty = items.reduce(function (sum, it) {
        return sum + Number(it.qty);
    }, 0);

    const subTotal = items.reduce(function (sum, it) {
        return sum + Number(it.qty) * Number(it.harga);
    }, 0);

    const pembayaran = data.pembayaran || [];

    const tipe = (data.tipe || "tunai").toLowerCase();
    const isKredit = tipe === "kredit";

    // 3. HTML tiap bagian
    const htmlItems = items.map(function (it, i) {
        const jumlahHarga = Number(it.qty) * Number(it.harga);
        return `
            <div class="item">
                <div class="nama">${i + 1}. ${it.nama}</div>
                <div class="baris">
                    <span>${it.qty} ${it.satuan || ""} x ${Number(it.harga).toLocaleString("id-ID")}</span>
                    <span>${rupiah(jumlahHarga)}</span>
                </div>
            </div>
        `;
    }).join("");

    const htmlPembayaran = pembayaran.length > 0 ? `
        <div class="garis"></div>
        <div class="kecil">History Pembayaran Utang:</div>
        ${pembayaran.map(function (p) {
            return `
                <div class="baris">
                    <span>${p.tanggal} ${p.metode || ""}</span>
                    <span>${rupiah(p.jumlah)}</span>
                </div>
            `;
        }).join("")}
    ` : "";

    const htmlKredit = isKredit ? `
        <div class="baris">
            <span>Tipe: ${tipe}</span>
            <span>${data.jatuhTempo ? "due: " + data.jatuhTempo : ""}</span>
        </div>
        <div>Status: ${data.status || "-"}</div>
        ${data.sisaLimit !== undefined ? `<div>Sisa limit: ${rupiah(data.sisaLimit)}</div>` : ""}
    ` : `
        <div>Tipe: ${tipe}</div>
        <div>Status: ${data.status || "-"}</div>
    `;

    // 4. Logo: pakai gambar yang kamu download, atau ikon bawaan
    const logoHtml = LOGO_SRC
        ? `<img src="${new URL(LOGO_SRC, location.href).href}" alt="Logo" style="max-width:110px;max-height:90px;">`
        : LOGO_BAWAAN;

    // 5. Buka jendela cetak
    const jendela = window.open("", "", "width=500,height=800");

    if (!jendela) {
        alert("Izinkan pop-up agar nota bisa dibuka.");
        return;
    }

    jendela.document.write(`
        <!DOCTYPE html>
        <html lang="id">
        <head>
            <meta charset="UTF-8">
            <title>Nota AGISA Printing</title>

            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    font-family: Arial, sans-serif;
                    background: #f1f1f1;
                    color: #000;
                    margin: 0;
                    padding: 20px;
                    font-size: 14px;
                }

                .nota {
                    background: white;
                    max-width: 380px;
                    margin: auto;
                    padding: 25px 20px;
                }

                .tengah {
                    text-align: center;
                    line-height: 1.5;
                }

                .logo {
                    margin-bottom: 6px;
                }

                .logo svg,
                .logo img {
                    display: inline-block;
                }

                .tengah h1 {
                    margin: 0 0 8px;
                    font-size: 22px;
                }

                .garis {
                    border-top: 1px dashed #000;
                    margin: 14px 0;
                }

                .baris {
                    display: flex;
                    justify-content: space-between;
                    gap: 10px;
                }

                .baris span:last-child {
                    text-align: right;
                }

                .item {
                    margin-bottom: 8px;
                }

                .nama {
                    font-weight: bold;
                }

                .item .baris {
                    padding-left: 6px;
                }

                .kecil {
                    margin-bottom: 4px;
                }

                .total {
                    font-weight: bold;
                    font-size: 16px;
                }

                .footer {
                    text-align: center;
                    margin-top: 16px;
                }

                @media print {
                    body {
                        background: white;
                        padding: 0;
                    }

                    .nota {
                        max-width: 100%;
                        padding: 10px;
                    }
                }
            </style>
        </head>

        <body>
            <div class="nota">

                <div class="tengah">
                    <div class="logo">${logoHtml}</div>
                    <h1>${TOKO.nama}</h1>
                    ${TOKO.alamat}<br>
                    No. Telp<br>
                    ${TOKO.telp}
                </div>

                <div class="garis"></div>

                <div class="baris">
                    <span>${data.tanggal || "-"}<br>${data.jam || ""}</span>
                    <span>${data.kasir || ""}<br>${data.nama || "-"}<br>${data.alamat || ""}</span>
                </div>
                <div style="margin-top:6px">No.${data.id}</div>

                <div class="garis"></div>

                ${htmlItems}

                <div class="garis"></div>

                <div>Total QTY : ${totalQty}</div>

                <div class="garis"></div>

                <div class="baris">
                    <span>Sub Total</span>
                    <span>${rupiah(subTotal)}</span>
                </div>
                <div class="baris total">
                    <span>Total</span>
                    <span>${rupiah(subTotal)}</span>
                </div>

                <div class="garis"></div>

                ${htmlKredit}

                ${htmlPembayaran}

                <div class="footer">Terimakasih Telah Berbelanja</div>

            </div>
        </body>
        </html>
    `);

    jendela.document.close();

    jendela.onload = function () {
        jendela.focus();
        jendela.print();
    };
}

// ======================================
// TAMPILKAN DATA
// ======================================
function render() {
    // DASHBOARD
    document.getElementById("total").textContent = orders.length;

    document.getElementById("waiting").textContent =
        orders.filter(item => item.status === "Menunggu").length;

    document.getElementById("processing").textContent =
        orders.filter(item => item.status === "Diproses").length;

    document.getElementById("done").textContent =
        orders.filter(item => item.status === "Selesai").length;

    // PESANAN TERBARU
    document.getElementById("recent").innerHTML = orders.slice(0, 5).map(item => `
        <tr>
            <td>${item.nama || "-"}</td>
            <td>${item.layanan || "-"}</td>
            <td>${item.jumlah || 0}</td>
            <td>${item.status || "-"}</td>
        </tr>
    `).join("");

    // TABEL PESANAN
    const pencarian = document.getElementById("search").value.toLowerCase();

    const hasil = orders.filter(item =>
        (item.nama || "").toLowerCase().includes(pencarian) ||
        (item.layanan || "").toLowerCase().includes(pencarian)
    );

    document.getElementById("orders").innerHTML = hasil.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.nama || "-"}</td>
            <td>${item.hp || "-"}</td>
            <td>${item.layanan || "-"}</td>
            <td>${item.jumlah || 0}</td>
            <td>${rupiah(item.harga)}</td>
            <td>${item.status || "-"}</td>
            <td>
                <div class="tombol-aksi">
                    <button class="btn" onclick="lihatDetail('${item.id}')" title="Detail">👁️</button>
                    <button class="btn" onclick="editPesanan('${item.id}')" title="Edit">✏️</button>
                    <button class="btn" onclick="ubahStatus('${item.id}')" title="Ubah Status">🔄</button>
                    <button class="btn" onclick="ubahHarga('${item.id}')" title="Ubah Harga">💰</button>
                    <button class="btn" onclick="cetakNota('${item.id}')" title="Cetak Nota">🧾</button>
                    <button class="btn btn-merah" onclick="hapusPesanan('${item.id}')" title="Hapus">🗑️</button>
                </div>
            </td>
        </tr>
    `).join("");

    // DATA PELANGGAN
    const pelanggan = {};

    orders.forEach(item => {
        const nama = item.nama || "Tidak diketahui";

        if (!pelanggan[nama]) {
            pelanggan[nama] = {
                hp: item.hp || "-",
                total: 0
            };
        }

        pelanggan[nama].total++;
    });

    document.getElementById("customers").innerHTML =
        Object.entries(pelanggan).map(([nama, data], index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${nama}</td>
                <td>${data.hp}</td>
                <td>${data.total}</td>
            </tr>
        `).join("");

    // LAPORAN
    document.getElementById("reportTotal").textContent = orders.length;

    const pendapatan = orders.reduce((total, item) => {
        return total + Number(item.harga || 0);
    }, 0);

    document.getElementById("revenue").textContent = rupiah(pendapatan);

    document.getElementById("reports").innerHTML = orders.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.nama || "-"}</td>
            <td>${item.layanan || "-"}</td>
            <td>${item.jumlah || 0}</td>
            <td>${rupiah(item.harga)}</td>
            <td>${item.status || "-"}</td>
            <td>${item.tanggal || "-"}</td>
        </tr>
    `).join("");
}

// PENCARIAN PESANAN
document.getElementById("search").addEventListener("input", render);

// PENGATURAN ADMIN
document.getElementById("formPengaturan").addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("usernameBaru").value.trim();
    const password = document.getElementById("passwordBaru").value;

    if (!username || !password) {
        alert("Username dan password harus diisi!");
        return;
    }

    localStorage.setItem("adminUsername", username);
    localStorage.setItem("adminPassword", password);

    document.getElementById("pesanPengaturan").textContent =
        "Username dan password berhasil disimpan!";

    document.getElementById("formPengaturan").reset();
});

// LOGOUT
function logout() {
    if (confirm("Yakin ingin keluar dari halaman admin?")) {
        sessionStorage.removeItem("adminLogin");
        window.location.href = "login.html";
    }
}

// TAMPILKAN DATA AWAL
render();