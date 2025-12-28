// Database Simulation using LocalStorage
let users = JSON.parse(localStorage.getItem('users') || '[]');
let products = JSON.parse(localStorage.getItem('products') || '[]');
let cart = JSON.parse(localStorage.getItem('cart') || '[]');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

// Icons fallback
const icons = {
    'فخار': '🏺',
    'نحاسيات': '⚱️',
    'منسوجات': '🧵',
    'فنون شعبية': '🎨',
    'كتب ثقافية': '📚'
};

function showMessage(elementId, text, type) {
    const msgElement = document.getElementById(elementId);
    if (msgElement) {
        msgElement.textContent = text;
        msgElement.className = 'message ' + type;
        msgElement.style.display = 'block';
        setTimeout(() => {
            msgElement.style.display = 'none';
        }, 5000);
    }
}

function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    const targetPage = document.getElementById(pageName + 'Page');
    if (targetPage) targetPage.classList.add('active');

    if (pageName === 'home' || pageName === 'products') {
        displayProducts();
    } else if (pageName === 'cart') {
        displayCart();
    }
    window.scrollTo(0, 0);
}

function handleAuth() {
    if (currentUser) {
        if (confirm('هل تريد تسجيل الخروج؟')) {
            currentUser = null;
            localStorage.removeItem('currentUser');
            updateAuthButton();
            showPage('home');
        }
    } else {
        showPage('login');
    }
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        updateAuthButton();
        showPage('home');
        showMessage('loginMessage', 'مرحباً ' + user.name + '!', 'success');
    } else {
        showMessage('loginMessage', 'البريد الإلكتروني أو كلمة المرور غير صحيحة', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const type = document.getElementById('registerType').value;

    if (users.find(u => u.email === email)) {
        showMessage('registerMessage', 'البريد الإلكتروني مسجل بالفعل', 'error');
        return;
    }

    const newUser = { id: Date.now(), name, email, password, type };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    showMessage('registerMessage', 'تم إنشاء الحساب بنجاح!', 'success');
    setTimeout(() => showPage('login'), 1500);
}

function updateAuthButton() {
    const btn = document.getElementById('authBtn');
    if (currentUser) {
        btn.textContent = `خروج (${currentUser.name})`;
        if (currentUser.type === 'seller') {
            const nav = document.querySelector('.nav-links');
            if (!document.getElementById('addProductLink')) {
                const link = document.createElement('a');
                link.id = 'addProductLink';
                link.href = '#';
                link.textContent = 'إضافة منتج';
                link.onclick = () => showPage('addProduct');
                nav.insertBefore(link, btn);
            }
        }
    } else {
        btn.textContent = 'تسجيل الدخول';
        const link = document.getElementById('addProductLink');
        if (link) link.remove();
    }
}

function displayProducts(filterQuery = null) {
    let filteredProducts = products;

    if (filterQuery) {
        filteredProducts = products.filter(p =>
            p.category.includes(filterQuery) ||
            p.name.toLowerCase().includes(filterQuery.toLowerCase())
        );
    }

    const isSeller = currentUser && currentUser.type === 'seller';

    const productHTML = filteredProducts.map(p => {
        const canDelete = isSeller && p.seller === currentUser.name;
        const imageHTML = p.image ?
            `<img src="${p.image}" alt="${p.name}" class="product-image">` :
            `<div class="product-image fallback">${icons[p.category] || '📦'}</div>`;

        return `
                    <div class="product-card" onclick="showProductDetails(${p.id})">
                        ${imageHTML}
                        <div class="product-info">
                            <div class="product-category">${p.category}</div>
                            <div class="product-name">${p.name}</div>
                            <div class="product-price">${p.price} جنيه</div>
                            <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})">
                                أضف للسلة
                            </button>
                            ${canDelete ? `
                            <button class="remove-btn" style="margin-top: 0.8rem; width: 100%;" onclick="event.stopPropagation(); deleteProduct(${p.id})">
                                حذف المنتج
                            </button>` : ''}
                        </div>
                    </div>
                `;
    }).join('');

const emptyHomeMsg = `
    <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 60vh; /* يأخذ معظم ارتفاع الشاشة */
        text-align: center;
        padding: 2rem;
        color: #4a3a20;
        width: 100%;
    ">
        <p style="font-size: 2.5rem; margin-bottom: 1.5rem;">🏺 مرحباً بك في تراثنا!</p>
        <p style="font-size: 1.6rem; margin-bottom: 2rem;">لا توجد منتجات متاحة حالياً.</p>
        
        ${isSeller ? 
            `<div style="font-size: 1.3rem;">
                <strong style="display: block; margin-bottom: 1rem;">كن أول بائع يعرض منتجات تراثية أصيلة!</strong>
                <a href="#" onclick="showPage('addProduct')" style="
                    color: #8b6914; 
                    text-decoration: underline; 
                    font-size: 1.4rem; 
                    font-weight: bold;
                ">
                    ➕ اضغط هنا لإضافة منتج جديد
                </a>
            </div>` 
            : 
            `<p style="font-size: 1.4rem; margin-top: 1rem;">
                تابعنا قريباً... الحرفيين هينضموا ويضيفوا روائعهم! ✨
            </p>`
        }
    </div>
`;

    const featuredDiv = document.getElementById('featuredProducts');
    const allDiv = document.getElementById('allProducts');

    if (filteredProducts.length === 0) {
        if (featuredDiv) featuredDiv.innerHTML = emptyHomeMsg;
        if (allDiv) allDiv.innerHTML = '<div class="empty-message">لا توجد منتجات متاحة حالياً</div>';
    } else {
        if (featuredDiv) featuredDiv.innerHTML = productHTML;
        if (allDiv) allDiv.innerHTML = productHTML;
    }
}

function deleteProduct(productId) {
    if (!currentUser || currentUser.type !== 'seller') return alert('غير مسموح لك بحذف المنتجات');

    const product = products.find(p => p.id === productId);
    if (!product || product.seller !== currentUser.name) return alert('لا يمكنك حذف هذا المنتج');

    if (confirm('هل أنت متأكد من حذف هذا المنتج نهائياً؟')) {
        products = products.filter(p => p.id !== productId);
        localStorage.setItem('products', JSON.stringify(products));
        displayProducts();
        alert('تم حذف المنتج بنجاح');
    }
}

function showProductDetails(id) {
    const product = products.find(p => p.id === id);
    if (!product) return showPage('products');

    const isSeller = currentUser && currentUser.type === 'seller';
    const canDelete = isSeller && product.seller === currentUser.name;

    const imageHTML = product.image ?
        `<img src="${product.image}" alt="${product.name}" class="product-details-image">` :
        `<div class="product-details-image fallback">${icons[product.category] || '📦'}</div>`;

    const html = `
                <div class="product-details">
                    ${imageHTML}
                    <div class="product-details-info">
                        <h2>${product.name}</h2>
                        <div class="product-category">${product.category}</div>
                        <div class="product-price">${product.price} جنيه</div>
                        <div class="product-description">${product.description}</div>
                        <div class="seller-info">
                            <strong>البائع:</strong> ${product.seller}<br>
                            <a href="#">تواصل عبر البريد</a> | 
                            <a href="#">تواصل عبر واتساب</a>
                        </div>
                        <button class="btn" onclick="addToCart(${product.id})" style="margin-bottom: 1rem;">أضف للسلة</button>
                        ${canDelete ? `
                        <button class="remove-btn" style="width: 100%; padding: 1rem;" onclick="deleteProduct(${product.id})">
                            حذف المنتج
                        </button>` : ''}
                    </div>
                </div>
            `;

    document.getElementById('productDetailsContent').innerHTML = html;
    showPage('productDetails');
}

function addToCart(productId) {
    if (!currentUser) {
        alert('يجب تسجيل الدخول أولاً');
        showPage('login');
        return;
    }

    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    alert('تم إضافة المنتج للسلة');
}

function displayCart() {
    const cartItemsDiv = document.getElementById('cartItems');
    const cartTotalDiv = document.getElementById('cartTotal');

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<div class="empty-message">السلة فارغة</div>';
        cartTotalDiv.innerHTML = '';
        return;
    }

    const html = cart.map(item => {
        const imageHTML = item.image ?
            `<img src="${item.image}" alt="${item.name}" class="cart-item-image">` :
            `<div class="cart-item-image fallback">${icons[item.category] || '📦'}</div>`;

        return `
                    <div class="cart-item">
                        ${imageHTML}
                        <div class="cart-item-info">
                            <h3>${item.name}</h3>
                            <p>السعر: ${item.price} جنيه</p>
                            <p>الكمية: ${item.quantity}</p>
                        </div>
                        <div>
                            <p style="font-size: 1.2rem; font-weight: bold; color: #8b6914;">
                                ${item.price * item.quantity} جنيه
                            </p>
                            <button class="remove-btn" onclick="removeFromCart(${item.id})">حذف</button>
                        </div>
                    </div>
                `;
    }).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartItemsDiv.innerHTML = html;
    cartTotalDiv.innerHTML = `الإجمالي: ${total} جنيه`;
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    displayCart();
}

function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartBadge').textContent = totalItems;
}

function checkout() {
    if (cart.length === 0) return alert('السلة فارغة');
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    alert(`شكراً لشرائك!\nالمجموع: ${total} جنيه\nسيتم التواصل معك قريباً.`);
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
    displayCart();
}

function handleAddProduct(e) {
    e.preventDefault();
    if (!currentUser || currentUser.type !== 'seller') {
        showMessage('addProductMessage', 'يجب أن تكون بائعاً لإضافة منتجات', 'error');
        return;
    }

    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value;
    const price = parseInt(document.getElementById('productPrice').value);
    const description = document.getElementById('productDescription').value.trim();
    const imageInput = document.getElementById('productImage');

    if (!name || !description || isNaN(price) || price <= 0) {
        showMessage('addProductMessage', 'يرجى ملء جميع الحقول بشكل صحيح', 'error');
        return;
    }

    let imageUrl = null;
    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            imageUrl = e.target.result;
            saveProduct(imageUrl);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        saveProduct(null);
    }

    function saveProduct(image) {
        const newProduct = {
            id: Date.now(),
            name,
            category,
            price,
            description,
            seller: currentUser.name,
            image: image,
            icon: icons[category] || '📦'
        };

        products.push(newProduct);
        localStorage.setItem('products', JSON.stringify(products));

        showMessage('addProductMessage', 'تم إضافة المنتج بنجاح!', 'success');
        e.target.reset();
        document.getElementById('imagePreview').innerHTML = '';
        setTimeout(() => showPage('products'), 1500);
    }
}

// معاينة الصورة قبل الرفع
document.getElementById('productImage')?.addEventListener('change', function (e) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    if (e.target.files && e.target.files[0]) {
        const reader = new FileReader();
        reader.onload = function (ev) {
            const img = document.createElement('img');
            img.src = ev.target.result;
            preview.appendChild(img);
        };
        reader.readAsDataURL(e.target.files[0]);
    }
});

function filterByCategory(category) {
    showPage('products');
    displayProducts(category);
}

function searchProducts() {
    const query = document.getElementById('searchInput').value.trim();
    showPage('products');
    displayProducts(query);
}

window.onload = () => {
    updateAuthButton();
    updateCartBadge();
    showPage('home');
};