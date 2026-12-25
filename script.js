const WHATSAPP_NUMBER = '201224923387';
const STORAGE_KEY = 'shimulina_order_v1';

let cart = loadCart();

function loadCart() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter(item => item && typeof item.name === 'string' && item.name.trim())
            .map(item => ({
                name: item.name.trim(),
                qty: Math.max(1, parseInt(item.qty, 10) || 1)
            }));
    } catch {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
        // تجاهل خطأ التخزين المحلي إذا كان غير متاح
    }
}

function getElements() {
    return {
        openBtn: document.getElementById('openOrderBtn'),
        closeBtn: document.getElementById('closeOrderBtn'),
        drawer: document.getElementById('orderDrawer'),
        list: document.getElementById('cartItems'),
        count: document.getElementById('cartCount'),
        sendBtn: document.getElementById('sendWhatsappBtn'),
        clearBtn: document.getElementById('clearCartBtn')
    };
}

function renderCart() {
    const { list, count } = getElements();
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

    if (count) {
        count.textContent = String(totalQty);
    }

    if (!list) return;

    list.innerHTML = '';

    if (cart.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty-cart';
        empty.textContent = 'لم تقم بإضافة منتجات بعد.';
        list.appendChild(empty);
        return;
    }

    cart.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'cart-item';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'cart-item-name';
        nameSpan.textContent = item.name;

        const controls = document.createElement('div');
        controls.className = 'cart-item-controls';

        const qtyBox = document.createElement('div');
        qtyBox.className = 'qty-box';
        qtyBox.dir = 'ltr';

        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'qty-btn';
        minusBtn.setAttribute('aria-label', `تقليل كمية ${item.name}`);
        minusBtn.textContent = '−';
        minusBtn.addEventListener('click', () => changeQty(index, -1));

        const qtyValue = document.createElement('span');
        qtyValue.className = 'qty-value';
        qtyValue.textContent = String(item.qty);

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'qty-btn';
        plusBtn.setAttribute('aria-label', `زيادة كمية ${item.name}`);
        plusBtn.textContent = '+';
        plusBtn.addEventListener('click', () => changeQty(index, 1));

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = 'حذف';
        removeBtn.addEventListener('click', () => removeItem(index));

        qtyBox.append(minusBtn, qtyValue, plusBtn);
        controls.append(qtyBox, removeBtn);
        li.append(nameSpan, controls);
        list.appendChild(li);
    });
}

function addItem(name) {
    const cleanName = (name || '').trim();
    if (!cleanName) return;

    const existing = cart.find(item => item.name === cleanName);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name: cleanName, qty: 1 });
    }

    saveCart();
    renderCart();
}

function changeQty(index, delta) {
    if (!cart[index]) return;
    cart[index].qty += delta;

    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    renderCart();
}

function removeItem(index) {
    if (index < 0 || index >= cart.length) return;
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCart();
    renderCart();
}

function setDrawerState(open) {
    const { drawer, closeBtn, openBtn } = getElements();
    if (!drawer) return;

    const wasOpen = drawer.classList.contains('open') || drawer.classList.contains('active');
    drawer.classList.toggle('open', open);
    drawer.classList.toggle('active', open);
    drawer.setAttribute('aria-hidden', String(!open));

    if (open && closeBtn) {
        closeBtn.focus();
    } else if (!open && wasOpen && openBtn) {
        openBtn.focus();
    }
}

function initFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    const rows = document.querySelectorAll('.product-row');
    if (!buttons.length || !rows.length) return;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category || 'all';

            buttons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            rows.forEach(row => {
                const match = category === 'all' || row.dataset.category === category;
                row.style.display = match ? '' : 'none';
            });
        });
    });
}

function sendOrderToWhatsApp() {
    if (cart.length === 0) {
        alert('من فضلك أضيفي منتجًا واحدًا على الأقل إلى قائمة الطلب.');
        return;
    }

    const lines = cart.map((item, idx) => `${idx + 1}. ${item.name} × ${item.qty}`);
    const message = [
        'مرحبًا شركة شيمولينا، أرغب في تأكيد الطلب التالي:',
        ...lines
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

function initNavLinks() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', event => {
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');

            const href = link.getAttribute('href');
            if (href === '#home' || href === '#') {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                if (window.location.hash) {
                    history.replaceState(null, '', window.location.pathname + window.location.search);
                }
            }
        });
    });

    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('click', event => {
            const href = logo.getAttribute('href');
            if (href === '#home' || href === '#') {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                if (window.location.hash) {
                    history.replaceState(null, '', window.location.pathname + window.location.search);
                }
            }
        });
    }
}

function initEvents() {
    const { openBtn, closeBtn, drawer, sendBtn, clearBtn } = getElements();

    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            const row = btn.closest('.product-row');
            const fallbackName = row ? row.querySelector('h3')?.textContent : '';
            addItem(btn.dataset.name || fallbackName);
            setDrawerState(true);
        });
    });

    if (openBtn) openBtn.addEventListener('click', () => setDrawerState(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setDrawerState(false));

    if (drawer) {
        drawer.addEventListener('click', event => {
            if (event.target === drawer) setDrawerState(false);
        });
    }

    if (clearBtn) clearBtn.addEventListener('click', clearCart);
    if (sendBtn) sendBtn.addEventListener('click', sendOrderToWhatsApp);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') setDrawerState(false);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initFilters();
    initEvents();
    initNavLinks();
    renderCart();
});