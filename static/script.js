
// ---------- 0) DÜZENLEME KİLİDİ (şifre) ----------

let isUnlocked = false;
let pendingUnlockResolve = null;

const unlockModal = document.getElementById('unlock-modal');
const unlockPasswordInput = document.getElementById('unlock-password');
const unlockError = document.getElementById('unlock-error');

function ensureUnlocked() {
    if (isUnlocked) return Promise.resolve(true);

    return new Promise((resolve) => {
        unlockError.textContent = '';
        unlockPasswordInput.value = '';
        unlockModal.classList.remove('hidden');
        unlockPasswordInput.focus();
        pendingUnlockResolve = resolve;
    });
}

document.getElementById('unlock-submit').addEventListener('click', async () => {
    const password = unlockPasswordInput.value;

    const response = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
    });
    const result = await response.json();

    if (result.unlocked) {
        isUnlocked = true;
        unlockModal.classList.add('hidden');
        if (pendingUnlockResolve) pendingUnlockResolve(true);
    } else {
        unlockError.textContent = result.error || 'Şifre yanlış';
    }
});

document.getElementById('unlock-cancel').addEventListener('click', () => {
    unlockModal.classList.add('hidden');
    if (pendingUnlockResolve) pendingUnlockResolve(false);
});

// ---------- 1) HARİTAYI OLUŞTUR ----------

const map = L.map('map').setView([39.0, 35.0], 6);

const satelliteLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { attribution: 'Tiles © Esri', maxZoom: 19 }
);
satelliteLayer.addTo(map);

const labelsLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19 }
);
labelsLayer.addTo(map);



// ---------- ORTAK KATEGORİLER (hem Yer hem Rota için) ----------
const CATEGORIES = [
    {
        key: 'kamp',
        label: 'Kamp Alanı',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M5 19h4v-2h2v2h2v-2h2v2h4v-2h2v2h2v2H1v-2h2v-2h2v2Zm2-2H5v-3h2v3Zm6 0h-2v-2h2v2Zm6 0h-2v-3h2v3ZM9 14H7v-3h2v3Zm8 0h-2v-3h2v3Zm-6-3H9V8h2v3Zm4 0h-2V8h2v3Zm-2-3h-2V5h2v3Zm-2-3H9V3h2v2Zm4 0h-2V3h2v2Z"/></svg>'
    },
    {
        key: 'yuruyus',
        label: 'Yürüyüş',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M18 23H10V21H12V19H14V21H16V17H18V23ZM10 15H12V19H10V17H6V15H8V13H4V11H10V15ZM20 17H18V15H20V17ZM14 15H12V13H14V15ZM22 15H20V13H18V11H20V7H22V15ZM4 7H8V9H4V11H2V3H4V7ZM18 11H16V9H18V11ZM16 9H14V3H16V9ZM12 7H10V5H12V7ZM14 3H4V1H14V3Z"/></svg>'
    },
    {
        key: 'yuzme',
        label: 'Yüzme',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M18 19h-6v-2h6v2ZM4 9h2v2H4v2h2v2H4v2H2V7h2v2Zm8 8h-2v-2h2v2Zm8 0h-2v-2h2v2Zm-10-2H8v-2h2v2Zm12 0h-2V9h2v6ZM8 13H6v-2h2v2Zm9-1h-2v-2h2v2Zm-7-1H8V9h2v2Zm2-2h-2V7h2v2Zm8 0h-2V7h2v2Zm-2-2h-6V5h6v2Z"/></svg>'
    },
    {
        key: 'piknik',
        label: 'Mangal / Piknik Yeri',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M13 16h2v4h2v2H7v-2h2v-4h2v-2h2v2Zm-6 4H5v-2h2v2Zm12 0h-2v-2h2v2ZM5 18H3v-8h2v8Zm16 0h-2v-6h2v6Zm-6-6h-2v-2h2v2Zm4 0h-2v-2h2v2ZM7 10H5V8h2v2Zm6 0h-2V6h2v4Zm4 0h-2V8h2v2ZM9 8H7V6h2v2Zm2-2H9V2h2v4Z"/></svg>'
    },
    {
        key: 'gitmek',
        label: 'Gitmeyi Düşündüğüm Yer',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M5 20h3v2H3v-6h2v4Zm16 2h-5v-2h3v-4h2v6Zm-11-2H8v-2h2v2Zm6 0h-2v-2h2v2Zm-2-2h-4v-2h4v2Zm-7-2H5v-3h2v3Zm12 0h-2v-3h2v3ZM5 13H3v-2h2v2Zm16 0h-2v-2h2v2ZM9 9H3v2H1V7h8v2Zm14 2h-2V9h-6V7h8v4ZM11 7H9V3h2v4Zm4 0h-2V3h2v4Zm-2-4h-2V1h2v2Z"/></svg>'
    },
    {
        key: 'diger',
        label: 'Diğer',
        icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M13 23h-2v-2h2v2Zm-2-2H9v-2h2v2Zm4 0h-2v-2h2v2Zm-6-2H7v-2h2v2Zm8 0h-2v-2h2v2ZM7 17H5v-3h2v3Zm12 0h-2v-3h2v3ZM5 14H3V6h2v8Zm9 0h-4v-2h4v2Zm7 0h-2V6h2v8Zm-11-2H8V8h2v4Zm6 0h-2V8h2v4Zm-2-4h-4V6h4v2ZM7 6H5V4h2v2Zm12 0h-2V4h2v2Zm-2-2H7V2h10v2Z"/></svg>'
    },
];

function getCategory(key) {
    return CATEGORIES.find(c => c.key === key) || CATEGORIES[CATEGORIES.length - 1];
}








// İki koordinat arası mesafeyi km cinsinden hesaplar (Haversine formülü)
function haversineDistance([lat1, lng1], [lat2, lng2]) {
    const R = 6371; // Dünya yarıçapı (km)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Bir rotanın tüm noktalarını tek tek toplayıp toplam km'yi bulur
function calculateRouteDistanceKm(points) {
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
        total += haversineDistance(points[i], points[i + 1]);
    }
    return total;
}

// Rota ikonlarını (haritayı uzaklaştırınca bile görünür kalsınlar diye) ayrı bir katmanda tutuyoruz
const routeIconLayer = L.layerGroup().addTo(map);

function makeCategoryIcon(categoryKey) {
    const cat = getCategory(categoryKey);
    return L.divIcon({
        html: `<div class="category-icon">${cat.icon}</div>`,
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 14]
    });
}


// ---------- 2) DURUM (STATE) DEĞİŞKENLERİ ----------

let mode = 'browse';
let pendingLatLng = null;
let routePoints = [];
let routeLine = null;
let routePointMarkers = [];
let myLocationMarker = null;
let allPlaces = [];
let allRoutes = [];
let editingPlaceId = null;
let editingRouteId = null;
const placeMarkersById = {};
const routeLinesById = {};

// ---------- 3) MOD BUTONLARI ----------

const btnBrowse = document.getElementById('btn-browse');
const btnAddPlace = document.getElementById('btn-add-place');
const btnDrawRoute = document.getElementById('btn-draw-route');
const btnFinishRoute = document.getElementById('btn-finish-route');
const btnCancelRoute = document.getElementById('btn-cancel-route');
const btnMyLocation = document.getElementById('btn-my-location');
const coordDisplay = document.getElementById('coord-display');

btnBrowse.addEventListener('click', () => setMode('browse'));
btnAddPlace.addEventListener('click', () => setMode('place'));
btnDrawRoute.addEventListener('click', () => setMode('route'));

function setMode(newMode) {
    if (mode === 'route' && newMode !== 'route' && routePoints.length > 0) {
        cancelRouteDrawing();
    }
    mode = newMode;
    btnBrowse.classList.toggle('active', mode === 'browse');
    btnAddPlace.classList.toggle('active', mode === 'place');
    btnDrawRoute.classList.toggle('active', mode === 'route');
    updateFinishButtonVisibility();
}

function updateFinishButtonVisibility() {
    const canFinish = mode === 'route' && routePoints.length >= 2;
    const hasPoints = mode === 'route' && routePoints.length >= 1;
    btnFinishRoute.classList.toggle('hidden', !canFinish);
    btnCancelRoute.classList.toggle('hidden', !hasPoints);
}

btnFinishRoute.addEventListener('click', () => {
    if (routePoints.length >= 2) {
        openRouteModal();
    }
});

btnCancelRoute.addEventListener('click', () => {
    cancelRouteDrawing();
});

map.on('click', (e) => {
    if (mode === 'browse') return; // Gezin modunda tıklama hiçbir şey yapmaz

    const { lat, lng } = e.latlng;
    coordDisplay.textContent = `Koordinat: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;

    if (mode === 'place') {
        pendingLatLng = { lat, lng };
        openPlaceModal();
    } else if (mode === 'route') {
        addRoutePoint(lat, lng);
    }
});


// ---------- 5) YER EKLEME MODALI ----------

const placeModal = document.getElementById('place-modal');
const placeNameInput = document.getElementById('place-name');
const placeDescInput = document.getElementById('place-desc');
const placeCategoryInput = document.getElementById('place-category');

function openPlaceModal() {
    placeNameInput.value = '';
    placeDescInput.value = '';
    
    placeModal.classList.remove('hidden');
    placeNameInput.focus();
}

function closePlaceModal() {
    placeModal.classList.add('hidden');
    pendingLatLng = null;
    editingPlaceId = null;
    document.querySelector('#place-modal h3').textContent = 'Yeni Yer Ekle';
}

document.getElementById('place-cancel').addEventListener('click', closePlaceModal);

document.getElementById('place-save').addEventListener('click', async () => {
    const name = placeNameInput.value.trim();
    const description = placeDescInput.value.trim();
    const category = getCustomSelectValue('place-category-select');

    if (!name) return;

    if (editingPlaceId) {
        // --- DÜZENLEME MODU ---
        await fetch(`/api/places/${editingPlaceId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description, category })
        });
        editingPlaceId = null;
        closePlaceModal();
        loadPlaces();
    } else {
        // --- EKLEME MODU ---
        if (!pendingLatLng) return;
        const unlocked = await ensureUnlocked();
        if (!unlocked) return;

        const response = await fetch('/api/places', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name,
                description,
                category,
                lat: pendingLatLng.lat,
                lng: pendingLatLng.lng
            })
        });

        const saved = await response.json();
        addPlaceMarkerToMap(saved);
        closePlaceModal();
    }
});


// ---------- 6) HARİTAYA YER MARKER'I EKLEME ----------

function addPlaceMarkerToMap(place) {
    const marker = L.marker([place.lat, place.lng], {
        icon: makeCategoryIcon(place.category)
    }).addTo(map);

    const categoryLabel = getCategory(place.category).label;

    marker.bindPopup(`
        <b>${escapeHtml(place.name)}</b><br>
        <small>${categoryLabel}</small><br>
        ${escapeHtml(place.description || '')}<br>
        <small>${place.lat.toFixed(5)}, ${place.lng.toFixed(5)}</small><br>
        <button onclick="editPlace(${place.id})">Düzenle</button>
        <button onclick="deletePlace(${place.id})">Sil</button>
    `);
    placeMarkersById[place.id] = marker;
}

async function editPlace(id) {
    const unlocked = await ensureUnlocked();
    if (!unlocked) return;

    const place = allPlaces.find(p => p.id === id);
    if (!place) return;

    editingPlaceId = id;
    placeNameInput.value = place.name;
    placeDescInput.value = place.description || '';
    document.getElementById('place-category-select').dataset.value = place.category;

    // Açılır menünün görünümünü de güncelle
    const trigger = document.querySelector('#place-category-select .custom-select-trigger');
    const cat = getCategory(place.category);
    trigger.innerHTML = `
        <span class="custom-select-icon">${cat.icon}</span>
        <span class="custom-select-label">${cat.label}</span>
        <svg class="custom-select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    `;

    document.querySelector('#place-modal h3').textContent = 'Yeri Düzenle';
    placeModal.classList.remove('hidden');
}

async function deletePlace(id) {
    const unlocked = await ensureUnlocked();
    if (!unlocked) return;
    await fetch(`/api/places/${id}`, { method: 'DELETE' });
    loadPlaces();
}

async function editRoute(id) {
    const unlocked = await ensureUnlocked();
    if (!unlocked) return;

    const route = allRoutes.find(r => r.id === id);
    if (!route) return;

    editingRouteId = id;
    routeNameInput.value = route.name;
    routeDescInput.value = route.description || '';
    document.getElementById('route-category-select').dataset.value = route.category;

    const trigger = document.querySelector('#route-category-select .custom-select-trigger');
    const cat = getCategory(route.category);
    trigger.innerHTML = `
        <span class="custom-select-icon">${cat.icon}</span>
        <span class="custom-select-label">${cat.label}</span>
        <svg class="custom-select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
    `;

    document.querySelector('#route-modal h3').textContent = 'Rotayı Düzenle';
    routeModal.classList.remove('hidden');
}

async function deleteRoute(id) {
    const unlocked = await ensureUnlocked();
    if (!unlocked) return;
    await fetch(`/api/routes/${id}`, { method: 'DELETE' });
    loadRoutes();
}

// ---------- 7) ROTA ÇİZME ----------

function addRoutePoint(lat, lng) {
    routePoints.push([lat, lng]);

    const pointMarker = L.circleMarker([lat, lng], { radius: 5, color: '#f97316' }).addTo(map);
    routePointMarkers.push(pointMarker);

    if (routeLine) {
        map.removeLayer(routeLine);
    }
    if (routePoints.length >= 2) {
        routeLine = L.polyline(routePoints, { color: '#f97316', weight: 4 }).addTo(map);
    }

    updateFinishButtonVisibility();
}

function cancelRouteDrawing() {
    routePoints = [];
    if (routeLine) {
        map.removeLayer(routeLine);
        routeLine = null;
    }
    routePointMarkers.forEach((m) => map.removeLayer(m));
    routePointMarkers = [];
    updateFinishButtonVisibility();
}


// ---------- 8) ROTA KAYDETME MODALI ----------

const routeModal = document.getElementById('route-modal');
const routeNameInput = document.getElementById('route-name');
const routeDescInput = document.getElementById('route-desc');

function openRouteModal() {
    routeNameInput.value = '';
    routeDescInput.value = '';
    routeModal.classList.remove('hidden');
    routeNameInput.focus();
}

function closeRouteModal() {
    routeModal.classList.add('hidden');
    editingRouteId = null;
    document.querySelector('#route-modal h3').textContent = 'Rotayı Kaydet';
}

document.getElementById('route-cancel').addEventListener('click', () => {
    closeRouteModal();
    cancelRouteDrawing();
});

let isSavingRoute = false;

document.getElementById('route-save').addEventListener('click', async () => {
    if (isSavingRoute) return;

    const name = routeNameInput.value.trim();
    const description = routeDescInput.value.trim();
    const category = getCustomSelectValue('route-category-select');

    if (!name) return;

    if (editingRouteId) {
        // --- DÜZENLEME MODU (sadece isim/açıklama/kategori) ---
        isSavingRoute = true;
        try {
            await fetch(`/api/routes/${editingRouteId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, category })
            });
        } finally {
            isSavingRoute = false;
        }
        editingRouteId = null;
        closeRouteModal();
        loadRoutes();
    } else {
        // --- EKLEME MODU (yeni rota çizme) ---
        if (routePoints.length < 2) return;
        const unlocked = await ensureUnlocked();
        if (!unlocked) return;

        isSavingRoute = true;
        try {
            await fetch('/api/routes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, description, category, points: routePoints })
            });
        } finally {
            isSavingRoute = false;
        }

        closeRouteModal();

        routePoints = [];
        routePointMarkers.forEach((m) => map.removeLayer(m));
        routePointMarkers = [];
        updateFinishButtonVisibility();

        loadRoutes();
    }
});


// ---------- 9) KONUMUM (Geolocation) ----------

btnMyLocation.addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Tarayıcın konum özelliğini desteklemiyor.');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;

            map.setView([latitude, longitude], 14);

            if (myLocationMarker) {
                map.removeLayer(myLocationMarker);
            }
            myLocationMarker = L.marker([latitude, longitude], { title: 'Buradasın' })
                .addTo(map)
                .bindPopup('📍 Buradasın')
                .openPopup();

            coordDisplay.textContent = `Konumun: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        },
        (error) => {
            alert('Konum alınamadı: ' + error.message);
        }
    );
});


// ---------- 10) SAYFA AÇILINCA KAYITLI VERİLERİ YÜKLE ----------

async function loadPlaces() {
    map.eachLayer((layer) => {
        if (layer instanceof L.Marker && layer !== myLocationMarker) {
            map.removeLayer(layer);
        }
    });

    const response = await fetch('/api/places');
    const places = await response.json();
    allPlaces = places;
    places.forEach(addPlaceMarkerToMap);
    renderSidebar();
}

async function loadRoutes() {
    map.eachLayer((layer) => {
        if (layer instanceof L.Polyline) {
            map.removeLayer(layer);
        }
    });
    routeIconLayer.clearLayers();

    const response = await fetch('/api/routes');
    const routes = await response.json();
    routes.forEach((route) => {
        const distanceKm = calculateRouteDistanceKm(route.points);
        const categoryLabel = getCategory(route.category).label;

        const popupHtml = `
            <b>${escapeHtml(route.name)}</b><br>
            <small>${categoryLabel}</small><br>
            ${escapeHtml(route.description || '')}<br>
            <small>${distanceKm.toFixed(2)} km</small><br>
            <button onclick="editRoute(${route.id})">Düzenle</button>
            <button onclick="deleteRoute(${route.id})">Sil</button>
        `;
        // Çizgi
        const line = L.polyline(route.points, { color: '#f97316', weight: 4 });
        line.bindPopup(popupHtml);
        line.addTo(map);

        // Rotanın ortasına, uzaklaştırınca bile görünen bir ikon koy
        const midPoint = route.points[Math.floor(route.points.length / 2)];
        const icon = L.marker(midPoint, { icon: makeCategoryIcon(route.category) });
        icon.bindPopup(popupHtml);
        routeIconLayer.addLayer(icon);
        routeLinesById[route.id] = { line, points: route.points };
    });
    allRoutes = routes;
    renderSidebar();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ---------- 11) SAĞ PANEL (Kayıtlarım) ----------

const sidebar = document.getElementById('sidebar');
const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
const sidebarClose = document.getElementById('sidebar-close');
const sidebarSearch = document.getElementById('sidebar-search');
const sidebarPlacesList = document.getElementById('sidebar-places-list');
const sidebarRoutesList = document.getElementById('sidebar-routes-list');

btnToggleSidebar.addEventListener('click', () => {
    sidebar.classList.toggle('hidden');
});

sidebarClose.addEventListener('click', () => {
    sidebar.classList.add('hidden');
});

sidebarSearch.addEventListener('input', renderSidebar);

function renderSidebar() {
    const query = sidebarSearch.value.trim().toLowerCase();

    // --- Yerler listesi ---
    const filteredPlaces = allPlaces.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        (p.description || '').toLowerCase().includes(query)
    );

    sidebarPlacesList.innerHTML = '';
    filteredPlaces.forEach((place) => {
        const icon = getCategory(place.category).icon;
        const div = document.createElement('div');
        div.className = 'sidebar-item';
        div.innerHTML = `
            <div class="item-title"><span class="sidebar-item-icon">${icon}</span>${escapeHtml(place.name)}</div>
            <div class="item-meta">${place.lat.toFixed(4)}, ${place.lng.toFixed(4)}</div>
        `;
        div.addEventListener('click', () => {
            map.setView([place.lat, place.lng], 15);
            const marker = placeMarkersById[place.id];
            if (marker) marker.openPopup();
        });
        sidebarPlacesList.appendChild(div);
    });

    if (filteredPlaces.length === 0) {
        sidebarPlacesList.innerHTML = '<div class="item-meta">Sonuç yok</div>';
    }

    // --- Rotalar listesi ---
    const filteredRoutes = allRoutes.filter((r) =>
        r.name.toLowerCase().includes(query) ||
        (r.description || '').toLowerCase().includes(query)
    );

    sidebarRoutesList.innerHTML = '';
    filteredRoutes.forEach((route) => {
        const icon = getCategory(route.category).icon;
        const distanceKm = calculateRouteDistanceKm(route.points);
        const div = document.createElement('div');
        div.className = 'sidebar-item';
        div.innerHTML = `
            <div class="item-title"><span class="sidebar-item-icon">${icon}</span>${escapeHtml(route.name)}</div>
            <div class="item-meta">${distanceKm.toFixed(2)} km</div>
        `;
        div.addEventListener('click', () => {
            const entry = routeLinesById[route.id];
            if (entry) {
                map.fitBounds(entry.line.getBounds());
                entry.line.openPopup();
            }
        });
        sidebarRoutesList.appendChild(div);
    });

    if (filteredRoutes.length === 0) {
        sidebarRoutesList.innerHTML = '<div class="item-meta">Sonuç yok</div>';
    }
}

loadPlaces();
loadRoutes();

function syncToolbarOffset() {
    const tabbar = document.getElementById('bottom-tabbar');
    if (tabbar) {
        document.documentElement.style.setProperty('--tabbar-height', tabbar.offsetHeight + 'px');
    }
}
window.addEventListener('load', syncToolbarOffset);
window.addEventListener('resize', syncToolbarOffset);

// ---------- ÖZEL AÇILIR MENÜ (SVG ikonlu) ----------
function buildCustomSelect(containerId, defaultKey) {
    const container = document.getElementById(containerId);
    container.dataset.value = defaultKey;

    const trigger = container.querySelector('.custom-select-trigger');
    const optionsBox = container.querySelector('.custom-select-options');

    function renderTrigger() {
        const cat = getCategory(container.dataset.value);
        trigger.innerHTML = `
            <span class="custom-select-icon">${cat.icon}</span>
            <span class="custom-select-label">${cat.label}</span>
            <svg class="custom-select-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        `;
    }

    function renderOptions() {
        optionsBox.innerHTML = CATEGORIES.map(cat => `
            <div class="custom-select-option" data-key="${cat.key}">
                <span class="custom-select-icon">${cat.icon}</span>
                <span>${cat.label}</span>
            </div>
        `).join('');
        optionsBox.querySelectorAll('.custom-select-option').forEach(opt => {
            opt.addEventListener('click', () => {
                container.dataset.value = opt.dataset.key;
                renderTrigger();
                optionsBox.classList.add('hidden');
            });
        });
    }

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.custom-select-options').forEach(box => {
            if (box !== optionsBox) box.classList.add('hidden');
        });
        optionsBox.classList.toggle('hidden');
    });

    document.addEventListener('click', () => optionsBox.classList.add('hidden'));

    renderTrigger();
    renderOptions();
}

function getCustomSelectValue(containerId) {
    return document.getElementById(containerId).dataset.value;
}

buildCustomSelect('place-category-select', 'kamp');
buildCustomSelect('route-category-select', 'yuruyus');