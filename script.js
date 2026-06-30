// === HELLO KAESA PARTNER - Presensi Kerja ===

const STORAGE_KEYS = {
    USERS: 'kp_users',
    SESSION: 'kp_session',
    PROFILE: 'kp_profile',
    ATTENDANCE: 'kp_attendance'
};

// === Utility Functions ===
function getStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function setStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getSession() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION));
    } catch {
        return null;
    }
}

function setSession(session) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
}

function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
}

function getProfile() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE));
    } catch {
        return null;
    }
}

function setProfile(profile) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

function pad(n) {
    return n < 10 ? '0' + n : n;
}

function formatDate(date) {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function formatTime(date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function todayKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
}

// === Registration Logic ===
function initRegister() {
    const form = document.getElementById('registerForm');
    const errEl = document.getElementById('regError');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errEl.textContent = '';

        const email = document.getElementById('regEmail').value.trim().toLowerCase();
        const password = document.getElementById('regPassword').value;
        const confirm = document.getElementById('regConfirm').value;

        if (!email || !password) {
            errEl.textContent = 'Email dan password wajib diisi.';
            return;
        }
        if (password.length < 6) {
            errEl.textContent = 'Password minimal 6 karakter.';
            return;
        }
        if (password !== confirm) {
            errEl.textContent = 'Konfirmasi password tidak cocok.';
            return;
        }

        const users = getStorage(STORAGE_KEYS.USERS);
        if (users.find(u => u.email === email)) {
            errEl.textContent = 'Email sudah terdaftar. Silakan masuk.';
            return;
        }

        users.push({ email, password, createdAt: new Date().toISOString() });
        setStorage(STORAGE_KEYS.USERS, users);
        setSession({ email, loginAt: new Date().toISOString() });

        window.location.href = 'profile.html';
    });
}

// === Login Logic ===
function initLogin() {
    const form = document.getElementById('loginForm');
    const errEl = document.getElementById('loginError');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errEl.textContent = '';   

        const email = document.getElementById('loginEmail').value.trim().toLowerCase();
        const password = document.getElementById('loginPassword').value;

        const users = getStorage(STORAGE_KEYS.USERS);
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            errEl.textContent = 'Email atau password salah.';
            return;
        }

        setSession({ email, loginAt: new Date().toISOString() });

        // Check if profile exists
        const profile = localStorage.getItem(STORAGE_KEYS.PROFILE);
        if (profile) {
            window.location.href = 'dashboard.html';
        } else {
            window.location.href = 'profile.html';
        }
    });
}

// === Profile Setup Logic ===
function initProfile() {
    const session = getSession();
    if (!session) {
        window.location.href = 'login.html';
        return;
    }

    const form = document.getElementById('profileForm');
    const errEl = document.getElementById('profileError');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        errEl.textContent = '';

        const profile = {
            fullName: document.getElementById('fullName').value.trim(),
            nik: document.getElementById('nik').value.trim(),
            position: document.getElementById('position').value.trim(),
            department: document.getElementById('department').value,
            phone: document.getElementById('phone').value.trim(),
            address: document.getElementById('address').value.trim(),
            birthDate: document.getElementById('birthDate').value,
            gender: document.querySelector('input[name="gender"]:checked')?.value || '',
            email: session.email,
            createdAt: new Date().toISOString()
        };

        if (!profile.fullName || !profile.nik || !profile.position ||
            !profile.department || !profile.phone || !profile.address ||
            !profile.birthDate || !profile.gender) {
            errEl.textContent = 'Semua field wajib diisi.';
            return;
        }

        setProfile(profile);
        window.location.href = 'dashboard.html';
    });
}

// === Dashboard Logic ===
function initDashboard() {
    const session = getSession();
    if (!session) {
        window.location.href = 'login.html';
        return;
    }
    const profile = getProfile();
    if (!profile) {
        window.location.href = 'profile.html';
        return;
    }

    // Greeting & date
    document.getElementById('userName').textContent = profile.fullName;
    document.getElementById('userGreeting').textContent = `Halo, ${profile.fullName.split(' ')[0]}`;
    document.getElementById('currentDate').textContent = formatDate(new Date());

    // Live clock
    function updateClock() {
        document.getElementById('currentTime').textContent = formatTime(new Date());
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Attendance buttons
    const btnIn = document.getElementById('btnCheckIn');
    const btnOut = document.getElementById('btnCheckOut');
    const statusIn = document.getElementById('checkInStatus');
    const statusOut = document.getElementById('checkOutStatus');
    const timeInEl = document.getElementById('checkInTime');
    const timeOutEl = document.getElementById('checkOutTime');

    function loadToday() {
        const all = getStorage(STORAGE_KEYS.ATTENDANCE);
        const today = todayKey(new Date());
        return all.find(r => r.date === today) || null;
    }

    function saveToday(record) {
        const all = getStorage(STORAGE_KEYS.ATTENDANCE);
        const idx = all.findIndex(r => r.date === record.date);
        if (idx >= 0) all[idx] = record;
        else all.push(record);
        setStorage(STORAGE_KEYS.ATTENDANCE, all);
    }

    function renderToday() {
        const rec = loadToday();
        if (rec && rec.checkIn) {
            statusIn.textContent = 'Sudah Absen Masuk';
            statusIn.className = 'attendance-status success';
            timeInEl.textContent = `Pukul: ${rec.checkIn}`;
            btnIn.disabled = true;
            btnIn.textContent = 'Sudah Absen Masuk';

            if (rec.checkOut) {
                statusOut.textContent = 'Sudah Absen Pulang';
                statusOut.className = 'attendance-status success';
                timeOutEl.textContent = `Pukul: ${rec.checkOut}`;
                btnOut.disabled = true;
                btnOut.textContent = 'Sudah Absen Pulang';
            } else {
                // Allow check out from 14:00 onwards
                const now = new Date();
                if (now.getHours() >= 14) {
                    btnOut.disabled = false;
                }
            }
        }
    }

    btnIn.addEventListener('click', () => {
        const now = new Date();
        const timeStr = formatTime(now);
        const rec = loadToday() || { date: todayKey(now) };
        rec.checkIn = timeStr;
        rec.checkInLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 0);
        rec.email = session.email;
        saveToday(rec);
        renderToday();
        renderHistory();
        btnIn.classList.add('success-animation');
        setTimeout(() => btnIn.classList.remove('success-animation'), 500);
    });

    btnOut.addEventListener('click', () => {
        const now = new Date();
        const timeStr = formatTime(now);
        const rec = loadToday();
        if (!rec || !rec.checkIn) {
            alert('Anda harus absen masuk terlebih dahulu.');
            return;
        }
        rec.checkOut = timeStr;
        rec.checkOutEarly = now.getHours() < 16 || (now.getHours() === 16 && now.getMinutes() === 0);
        saveToday(rec);
        renderToday();
        renderHistory();
        btnOut.classList.add('success-animation');
        setTimeout(() => btnOut.classList.remove('success-animation'), 500);
    });

    // History table
    function renderHistory() {
        const tbody = document.getElementById('historyBody');
        const all = getStorage(STORAGE_KEYS.ATTENDANCE)
            .filter(r => r.email === session.email)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 20);

        if (all.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada riwayat presensi</td></tr>';
            return;
        }

        tbody.innerHTML = all.map(r => {
            let status = 'Hadir';
            let cls = 'status-hadir';
            if (r.checkInLate) {
                status = 'Terlambat';
                cls = 'status-terlambat';
            }
            if (!r.checkIn) {
                status = 'Tidak Hadir';
                cls = 'status-tidak-hadir';
            }
            const dateObj = new Date(r.date);
            const dateStr = `${pad(dateObj.getDate())}/${pad(dateObj.getMonth()+1)}/${dateObj.getFullYear()}`;

            return `<tr>
                <td>${dateStr}</td>
                <td>${r.checkIn || '-'}</td>
                <td>${r.checkOut || '-'}</td>
                <td><span class="status-badge ${cls}">${status}</span></td>
            </tr>`;
        }).join('');
    }

    renderToday();
    renderHistory();

    // Profile modal
    const modal = document.getElementById('profileModal');
    const btnProfile = document.getElementById('btnProfile');
    const modalClose = document.getElementById('modalClose');
    const profileDisplay = document.getElementById('profileDisplay');

    btnProfile.addEventListener('click', () => {
        const p = getProfile();
        const dateObj = new Date(p.birthDate);
        const birthStr = `${pad(dateObj.getDate())}/${pad(dateObj.getMonth()+1)}/${dateObj.getFullYear()}`;
        profileDisplay.innerHTML = `
            <div class="profile-item"><span class="label">Nama Lengkap</span><span class="value">${p.fullName}</span></div>
            <div class="profile-item"><span class="label">NIK</span><span class="value">${p.nik}</span></div>
            <div class="profile-item"><span class="label">Email</span><span class="value">${p.email}</span></div>
            <div class="profile-item"><span class="label">Jabatan</span><span class="value">${p.position}</span></div>
            <div class="profile-item"><span class="label">Departemen</span><span class="value">${p.department}</span></div>
            <div class="profile-item"><span class="label">Telepon</span><span class="value">${p.phone}</span></div>
            <div class="profile-item"><span class="label">Jenis Kelamin</span><span class="value">${p.gender}</span></div>
            <div class="profile-item"><span class="label">Tanggal Lahir</span><span class="value">${birthStr}</span></div>
            <div class="profile-item"><span class="label">Alamat</span><span class="value">${p.address}</span></div>
        `;
        modal.classList.add('active');
    });

    modalClose.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    // Logout
    document.getElementById('btnLogout').addEventListener('click', () => {
        if (confirm('Yakin ingin keluar?')) {
            clearSession();
            window.location.href = 'index.html';
        }
    });
}

// === Init on page load ===
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('registerForm')) initRegister();
    if (document.getElementById('loginForm')) initLogin();
    if (document.getElementById('profileForm')) initProfile();
    if (document.getElementById('btnCheckIn')) initDashboard();
});
