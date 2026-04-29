// Variable Global
let allProducts = [];
let currentProduct = null;
let productBaseName = "";
let currentItemName = "";
let currentItemPrice = 0;
let quantity = 1;

// =========================================
// 0. INISIALISASI PADA SAAT WEB DIBUKA
// =========================================
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    setTimeout(() => { preloader.style.opacity = '0'; preloader.style.visibility = 'hidden'; }, 800); 

    // Atur Nomor WA dan Telegram dari setting.js secara otomatis
    document.getElementById('btnContactWa').href = `https://wa.me/${CONFIG.WA_NUMBER}`;
    document.getElementById('floatContactWa').href = `https://wa.me/${CONFIG.WA_NUMBER}`;
    
    document.getElementById('btnContactTg').href = `https://t.me/${CONFIG.TELEGRAM_USERNAME}`;
    document.getElementById('floatContactTg').href = `https://t.me/${CONFIG.TELEGRAM_USERNAME}`;

    // Atur link grup & channel WhatsApp di side menu
    const groupLink = document.getElementById('whatsappGroupLink');
    const channelLink = document.getElementById('whatsappChannelLink');
    
    if (groupLink) groupLink.href = CONFIG.WHATSAPP_GROUP;
    if (channelLink) channelLink.href = CONFIG.WHATSAPP_CHANNEL;

    // Load data produk dari products.json
    fetchProducts();
});

// Fungsi Mengambil JSON
async function fetchProducts() {
    try {
        const response = await fetch('products.json');
        allProducts = await response.json();
        renderProducts();
    } catch (error) {
        console.error("Gagal mengambil data produk JSON:", error);
    }
}

// Fungsi Mencetak HTML Kartu Produk Otomatis
function renderProducts() {
    const grid = document.getElementById('productGrid');
    grid.innerHTML = '';

    allProducts.forEach(product => {
        let prices = product.packages.map(p => p.price);
        let minPrice = Math.min(...prices);
        let maxPrice = Math.max(...prices);
        let priceString = minPrice === maxPrice ? formatNumber(minPrice) : `${formatNumber(minPrice)} - ${formatNumber(maxPrice)}`;

        const cardHTML = `
            <div class="product-card reveal" onclick="openDetail('${product.id}')">
                <div class="badge-tersedia"><i class="fa-solid fa-circle"></i> Tersedia</div>
                <img src="${product.image}" class="product-img">
                <div class="product-info">
                    <div class="product-title">${product.name}</div>
                    <div class="product-category">${product.category}</div>
                    <div class="product-price-label">MULAI DARI</div>
                    <div class="product-price">${priceString}</div>
                    <button class="btn-download">DETAIL <i class="fa-solid fa-arrow-right"></i></button>
                </div>
            </div>
        `;
        grid.insertAdjacentHTML('beforeend', cardHTML);
    });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

// =========================================
// 1. SCROLL REVEAL ANIMATION & SLIDER
// =========================================
const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('active'); observer.unobserve(entry.target); } });
}, { threshold: 0.1 });

function triggerPageAnimate(viewId) {
    const view = document.getElementById(viewId);
    view.classList.remove('page-animate');
    void view.offsetWidth; 
    view.classList.add('page-animate');
    view.querySelectorAll('.reveal').forEach(el => { el.classList.remove('active'); revealObserver.observe(el); });
}

// Slider
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');
let currentSlide = 0;

function showSlide(index) {
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    slides[index].classList.add('active');
    dots[index].classList.add('active');
}
function nextSlide() { currentSlide = (currentSlide + 1) % slides.length; showSlide(currentSlide); }
let slideInterval = setInterval(nextSlide, 4000);
dots.forEach((dot, index) => {
    dot.addEventListener('click', () => { clearInterval(slideInterval); currentSlide = index; showSlide(currentSlide); slideInterval = setInterval(nextSlide, 4000); });
});

// =========================================
// 2. FITUR PENCARIAN (SEARCH) & FILTER KATEGORI
// =========================================
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const catBtns = document.querySelectorAll('.cat-btn');
const noProductMsg = document.getElementById('noProductMsg');

function filterProducts() {
    const query = searchInput.value.toLowerCase().trim();
    const cards = document.querySelectorAll('.product-card');
    const grid = document.getElementById('productGrid');
    let foundCount = 0;

    cards.forEach(card => {
        const title = card.querySelector('.product-title').innerText.toLowerCase();
        const category = card.querySelector('.product-category').innerText.toLowerCase();
        
        if (title.includes(query) || category.includes(query)) {
            card.style.display = 'flex';
            foundCount++;
        } else {
            card.style.display = 'none';
        }
    });

    if (foundCount === 0) {
        grid.style.display = 'none';
        noProductMsg.style.display = 'block';
        noProductMsg.classList.add('active');
    } else {
        grid.style.display = 'grid';
        noProductMsg.style.display = 'none';
    }
}

searchInput.addEventListener('input', filterProducts);
searchBtn.addEventListener('click', filterProducts);

catBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        catBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const catFilter = btn.innerText.toLowerCase();
        const cards = document.querySelectorAll('.product-card');
        const grid = document.getElementById('productGrid');
        let foundCount = 0;

        cards.forEach(card => {
            const category = card.querySelector('.product-category').innerText.toLowerCase();
            if (catFilter === 'semua' || category === catFilter) {
                card.style.display = 'flex';
                foundCount++;
            } else {
                card.style.display = 'none';
            }
        });

        searchInput.value = '';
        
        if (foundCount === 0) {
            grid.style.display = 'none';
            noProductMsg.style.display = 'block';
            noProductMsg.classList.add('active');
        } else {
            grid.style.display = 'grid';
            noProductMsg.style.display = 'none';
        }
    });
});

// =========================================
// 3. LOGIKA PINDAH HALAMAN
// =========================================
const homeView = document.getElementById('home-view');
const detailView = document.getElementById('detail-view');
const infoView = document.getElementById('info-view');

if (!history.state) { history.replaceState({ page: 'home' }, '', window.location.pathname); }

window.addEventListener('popstate', function(event) {
    if (event.state) {
        if (event.state.page === 'detail') { homeView.style.display = 'none'; infoView.style.display = 'none'; detailView.style.display = 'block'; triggerPageAnimate('detail-view'); } 
        else if (event.state.page === 'info') { homeView.style.display = 'none'; detailView.style.display = 'none'; infoView.style.display = 'block'; triggerPageAnimate('info-view'); } 
        else { homeView.style.display = 'block'; detailView.style.display = 'none'; infoView.style.display = 'none'; triggerPageAnimate('home-view'); }
    } else { openHome(false); }
});

function openHome(push = true) {
    detailView.style.display = 'none'; infoView.style.display = 'none'; homeView.style.display = 'block';
    window.scrollTo(0, 0); triggerPageAnimate('home-view');
    if(push) history.pushState({ page: 'home' }, '', window.location.pathname);
}

// Buka Detail Berdasarkan Data JSON
function openDetail(productId) {
    const product = allProducts.find(p => p.id === productId);
    if(!product) return;

    currentProduct = product;
    productBaseName = product.name;

    document.getElementById('detail-title').innerText = product.name;
    document.getElementById('detail-cat').innerText = product.category;
    document.getElementById('detail-img').src = product.image;
    
    const featureUl = document.getElementById('featuresList');
    featureUl.innerHTML = '<li style="list-style:none; opacity:0.6; font-style:italic;">Pilih item/paket terlebih dahulu untuk melihat keuntungan...</li>';

    const packGrid = document.getElementById('packageGrid');
    packGrid.innerHTML = '';
    product.packages.forEach(pkg => {
        const itemHtml = `
            <div class="item-card" onclick="selectItem('${pkg.name}', ${pkg.price}, this)">
                <div class="check-icon"><i class="fa-solid fa-check"></i></div>
                <h4>${pkg.name}</h4>
                <div class="price">${formatNumber(pkg.price)}</div>
                <div class="status"><i class="fa-solid fa-circle"></i> TERSEDIA</div>
            </div>
        `;
        packGrid.innerHTML += itemHtml;
    });
    
    document.getElementById('summaryEmpty').style.display = 'block';
    document.getElementById('summaryFilled').style.display = 'none';

    homeView.style.display = 'none'; infoView.style.display = 'none'; detailView.style.display = 'block';
    window.scrollTo(0, 0); triggerPageAnimate('detail-view');
    history.pushState({ page: 'detail' }, '', '#detail');
}

function openInfo(targetId = null) {
    homeView.style.display = 'none'; detailView.style.display = 'none'; infoView.style.display = 'block';
    triggerPageAnimate('info-view'); history.pushState({ page: 'info' }, '', '#informasi');
    if (targetId) {
        setTimeout(() => {
            const targetElement = document.getElementById(targetId);
            if(targetElement) { const yOffset = targetElement.getBoundingClientRect().top + window.scrollY - 30; window.scrollTo({ top: yOffset, behavior: 'smooth' }); }
        }, 150);
    } else { window.scrollTo(0, 0); }
}

function closeDetail() {
    history.back();
}

// =========================================
// 4. LOGIKA CHECKOUT & ITEM SELECTION
// =========================================
function formatNumber(angka) { return angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

function selectItem(pkgName, pkgPrice, element) {
    document.querySelectorAll('.item-card').forEach(card => card.classList.remove('active'));
    element.classList.add('active');

    currentItemName = pkgName;
    currentItemPrice = pkgPrice;
    quantity = 1;

    if (currentProduct) {
        const selectedPkg = currentProduct.packages.find(p => p.name === pkgName);
        const featureUl = document.getElementById('featuresList');
        if (selectedPkg && selectedPkg.features) {
            featureUl.innerHTML = selectedPkg.features.map(f => `<li>${f}</li>`).join('');
        }
    }

    document.getElementById('summaryEmpty').style.display = 'none';
    document.getElementById('summaryFilled').style.display = 'block';

    updateUI();
}

function updateQty(change) {
    if (quantity + change >= 1) { quantity += change; updateUI(); }
}

function updateUI() {
    document.getElementById('sumName').innerText = `${productBaseName} (${currentItemName})`;
    document.getElementById('sumQty').innerText = quantity;
    document.getElementById('sumUnitPrice').innerText = formatNumber(currentItemPrice);
    let total = currentItemPrice * quantity;
    document.getElementById('sumTotal').innerText = formatNumber(total);
}

function orderViaWhatsApp() {
    let total = currentItemPrice * quantity;
    let textMessage = `Halo Admin ManzzyHost, saya mau order:\n\n` +
                      `📦 *Produk:* ${productBaseName}\n` +
                      `⏳ *Durasi/Paket:* ${currentItemName}\n` +
                      `🏷️ *Harga Satuan:* ${formatNumber(currentItemPrice)}\n` +
                      `🔢 *Jumlah:* ${quantity}\n` +
                      `💰 *Total Bayar:* ${formatNumber(total)}\n\n` +
                      `Mohon diproses, terima kasih.`;
                      
    let waUrl = `https://api.whatsapp.com/send?phone=${CONFIG.WA_NUMBER}&text=${encodeURIComponent(textMessage)}`;
    window.open(waUrl, '_blank');
}

// =========================================
// 5. FUNGSI WHATSAPP UNTUK HALAMAN INFO
// =========================================
function orderViaWhatsAppInfo(type) {
    let textMessage = "";
    
    switch(type) {
        case 'cara-beli':
            textMessage = `Halo Admin ManzzyHost,\n\nSaya ingin bertanya tentang CARA PEMBELIAN.\n\nApakah ada langkah-langkah yang perlu saya perhatikan? Mohon bantuannya. Terima kasih.`;
            break;
        case 'faq':
            textMessage = `Halo Admin ManzzyHost,\n\nSaya ingin bertanya tentang produk yang tersedia.\n\nApakah produk ini aman digunakan? Dan bagaimana cara klaim setelah pembayaran? Mohon informasinya. Terima kasih.`;
            break;
        case 'syarat':
            textMessage = `Halo Admin ManzzyHost,\n\nSaya ingin konfirmasi tentang SYARAT & KETENTUAN yang berlaku.\n\nApakah ada hal-hal yang perlu saya perhatikan sebelum melakukan pembelian? Terima kasih.`;
            break;
        default:
            textMessage = `Halo Admin ManzzyHost,\n\nSaya ingin bertanya tentang informasi produk yang tersedia. Mohon bantuannya. Terima kasih.`;
    }
    
    let waUrl = `https://api.whatsapp.com/send?phone=${CONFIG.WA_NUMBER}&text=${encodeURIComponent(textMessage)}`;
    window.open(waUrl, '_blank');
}

// =========================================
// 6. LOGIKA TOMBOL FLOATING CHAT BANTUAN
// =========================================
function toggleChat() {
    const menu = document.getElementById('chatMenu');
    const icon = document.getElementById('chatIcon');
    menu.classList.toggle('show');
    if(menu.classList.contains('show')) { icon.classList.remove('fa-headset'); icon.classList.add('fa-xmark'); } 
    else { icon.classList.remove('fa-xmark'); icon.classList.add('fa-headset'); }
}

// =========================================
// 7. LOGIKA MENU SIDEBAR & TEMA (DARK MODE)
// =========================================
function toggleMenu() {
    const sideMenu = document.getElementById('sideMenu');
    const overlay = document.getElementById('menuOverlay');
    sideMenu.classList.toggle('active');
    overlay.classList.toggle('active');
}

function toggleTheme() {
    const body = document.body;
    const themeText = document.getElementById('themeText');
    const themeIcon = document.getElementById('themeIcon');
    
    body.classList.toggle('dark-mode');
    
    if(body.classList.contains('dark-mode')) {
        themeText.innerText = "Mode Terang";
        themeIcon.className = "fa-solid fa-sun";
        localStorage.setItem('theme', 'dark');
    } else {
        themeText.innerText = "Mode Gelap";
        themeIcon.className = "fa-solid fa-moon";
        localStorage.setItem('theme', 'light');
    }
}

// Cek tema yang tersimpan saat pertama kali dibuka
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    if(savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        const themeText = document.getElementById('themeText');
        const themeIcon = document.getElementById('themeIcon');
        if(themeText) themeText.innerText = "Mode Terang";
        if(themeIcon) themeIcon.className = "fa-solid fa-sun";
    }
});
