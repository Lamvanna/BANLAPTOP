/**
 * File main.js
 * Xử lý logic cho giao diện khách hàng (index.html)
 */

// Biến toàn cục
let products = [];          // Danh sách sản phẩm
let filteredProducts = [];  // Danh sách sản phẩm đã lọc
let cart = [];              // Giỏ hàng
let promos = [];            // Mã giảm giá
let currentUser = null;     // Người dùng hiện tại
let appliedPromo = null;    // Mã giảm giá đã áp dụng

// Các phần tử DOM thường xuyên sử dụng
const productList = document.getElementById('product-list');
const productModal = document.getElementById('product-modal');
const cartModal = document.getElementById('cart-modal');
const checkoutModal = document.getElementById('checkout-modal');
const loginModal = document.getElementById('login-modal');
const ordersModal = document.getElementById('orders-modal');
const successModal = document.getElementById('success-modal');

/**
 * Tải dữ liệu từ localStorage khi trang được load
 */
function loadData() {
    console.log("Đang tải dữ liệu từ localStorage...");
    
    // Lấy dữ liệu từ localStorage
    products = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, []);
    cart = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.CART, []);
    promos = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PROMOS, []);
    
    // Tải danh sách đơn hàng
    window.orders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
    console.log("Dữ liệu đơn hàng khi tải trang:", orders);
    
    // Tạo bản sao của danh sách sản phẩm để lọc
    filteredProducts = [...products];
    
    // Cập nhật giao diện
    displayProducts(filteredProducts);
    populateBrandFilter(products);
    
    // Kiểm tra người dùng đã đăng nhập
    const loggedInUser = localStorage.getItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_USER);
    if (loggedInUser) {
        currentUser = JSON.parse(loggedInUser);
        updateUI();
    }
    
    // Kiểm tra cập nhật dữ liệu từ trang admin
    checkForDataUpdates();
}

/**
 * Điền các thương hiệu vào bộ lọc
 * @param {Array} products - Danh sách sản phẩm
 */
function populateBrandFilter(products) {
    const brandFilter = document.getElementById('brand-filter');
    
    // Lấy danh sách các thương hiệu duy nhất
    const brands = [...new Set(products.map(product => product.brand))];
    
    // Xóa các tùy chọn hiện tại (trừ tùy chọn mặc định)
    while (brandFilter.options.length > 1) {
        brandFilter.remove(1);
    }
    
    // Thêm các thương hiệu vào bộ lọc
    brands.forEach(brand => {
        const option = document.createElement('option');
        option.value = brand;
        option.textContent = brand;
        brandFilter.appendChild(option);
    });
}

/**
 * Thiết lập các sự kiện cho trang
 */
function setupEventListeners() {
    // Sự kiện cho bộ lọc
    document.getElementById('brand-filter').addEventListener('change', filterProducts);
    document.getElementById('price-filter').addEventListener('change', filterProducts);
    document.getElementById('ram-filter').addEventListener('change', filterProducts);
    document.getElementById('storage-filter').addEventListener('change', filterProducts);
    
    // Sự kiện cho sắp xếp
    document.getElementById('sort-select').addEventListener('change', (e) => {
        sortProducts(e.target.value);
    });
    
    // Sự kiện cho tìm kiếm
    document.getElementById('search-button').addEventListener('click', () => {
        const searchTerm = document.getElementById('search-input').value.trim().toLowerCase();
        
        // Lọc sản phẩm theo từ khóa tìm kiếm
        if (searchTerm) {
            filteredProducts = products.filter(product => 
                product.name.toLowerCase().includes(searchTerm) || 
                product.brand.toLowerCase().includes(searchTerm) ||
                (product.description && product.description.toLowerCase().includes(searchTerm))
            );
        } else {
            filteredProducts = [...products];
        }
        
        displayProducts(filteredProducts);
    });
    
    // Sự kiện cho phím Enter trong ô tìm kiếm
    document.getElementById('search-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('search-button').click();
        }
    });
    
    // Sự kiện cho giỏ hàng
    document.querySelector('.cart-icon').addEventListener('click', openCartModal);
    
    // Sự kiện cho nút đăng nhập
    document.getElementById('login-button').addEventListener('click', (e) => {
        e.preventDefault();
        openModal(loginModal);
    });
    
    // Sự kiện cho nút đăng ký
    document.getElementById('register-button').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-form-container').style.display = 'none';
        document.getElementById('register-form-container').style.display = 'block';
        openModal(loginModal);
    });
    
    // Sự kiện cho nút chuyển đổi giữa form đăng nhập và đăng ký
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-form-container').style.display = 'none';
        document.getElementById('register-form-container').style.display = 'block';
    });
    
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('register-form-container').style.display = 'none';
        document.getElementById('login-form-container').style.display = 'block';
    });
    
    // Sự kiện cho form đăng nhập
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        handleLogin();
    });
    
    // Sự kiện cho form đăng ký
    document.getElementById('register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        handleRegister();
    });
    
    // Sự kiện cho nút đăng xuất
    document.getElementById('logout-button').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
    
    // Sự kiện cho nút xem đơn hàng
    document.getElementById('view-orders').addEventListener('click', (e) => {
        e.preventDefault();
        
        if (!currentUser) {
            SharedUtils.showToast('Vui lòng đăng nhập để xem đơn hàng của bạn.', 'warning');
            return;
        }
        
        // Tải lại dữ liệu đơn hàng từ localStorage
        const latestOrders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
        console.log("Tải lại đơn hàng từ localStorage:", latestOrders);
        orders = latestOrders;
        
        openOrdersModal();
    });
    
    // Sự kiện cho nút xem trang quản trị
    document.getElementById('admin-panel').addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'admin.html';
    });
    
    // Sự kiện cho nút áp dụng mã giảm giá
    document.getElementById('apply-promo').addEventListener('click', applyPromoCode);
    
    // Sự kiện cho nút thanh toán
    document.getElementById('checkout-button').addEventListener('click', openCheckoutModal);
    
    // Sự kiện cho form thanh toán
    document.getElementById('checkout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        handleCheckout();
    });
    
    // Sự kiện đóng modal
    document.querySelectorAll('.modal .close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            closeAllModals();
        });
    });
    
    // Đóng modal khi click bên ngoài
    window.addEventListener('click', (e) => {
        document.querySelectorAll('.modal').forEach(modal => {
            if (e.target === modal) {
                closeAllModals();
            }
        });
    });
    
    // Sự kiện cho nút tiếp tục mua sắm
    document.getElementById('continue-shopping').addEventListener('click', () => {
        closeAllModals();
    });
    
    // Thiết lập theo dõi thay đổi dữ liệu từ trang admin
    setupDataSyncListener();
    
    // Sự kiện cho dropdown menu
    setupAccountDropdown();
}

/**
 * Thiết lập dropdown menu cho tài khoản người dùng
 */
function setupAccountDropdown() {
    const userAccount = document.querySelector('.user-account');
    const accountDropdown = document.querySelector('.account-dropdown');
    
    // Chuyển từ hover thành click để tương thích tốt hơn với thiết bị di động
    userAccount.addEventListener('click', (e) => {
        e.stopPropagation();
        // Toggle dropdown
        if (accountDropdown.style.display === 'block') {
            accountDropdown.style.display = 'none';
        } else {
            accountDropdown.style.display = 'block';
        }
    });
    
    // Đóng dropdown khi click ra ngoài
    document.addEventListener('click', () => {
        accountDropdown.style.display = 'none';
    });
    
    // Ngăn sự kiện click trong dropdown lan ra ngoài
    accountDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

/**
 * Cập nhật giao diện dựa trên trạng thái đăng nhập
 */
function updateUI() {
    // Cập nhật số lượng sản phẩm trong giỏ hàng
    document.querySelector('.cart-count').textContent = cart.reduce((total, item) => total + item.quantity, 0);
    
    // Cập nhật giao diện người dùng
    const userInfo = document.getElementById('user-info');
    const loggedInMenu = document.getElementById('logged-in-menu');
    const adminPanel = document.getElementById('admin-panel');
    const viewOrders = document.getElementById('view-orders');
    
    if (currentUser) {
        userInfo.style.display = 'none';
        loggedInMenu.style.display = 'block';
        document.getElementById('user-name').textContent = currentUser.name;
        
        // Luôn hiển thị nút xem đơn hàng cho mọi người dùng đã đăng nhập
        viewOrders.style.display = 'block';
        
        // Chỉ hiển thị nút đến trang quản trị nếu là admin/manager/staff
        if (currentUser.isAdmin) {
            adminPanel.style.display = 'block';
            
            // Thêm nhãn vai trò vào tên đăng nhập cho admin/manager/staff
            if (currentUser.role) {
                const roleName = {
                    'admin': 'Quản trị viên',
                    'manager': 'Quản lý',
                    'staff': 'Nhân viên'
                }[currentUser.role] || currentUser.role;
                
                document.getElementById('user-name').textContent = `${currentUser.name} (${roleName})`;
            }
        } else {
            // Ẩn nút quản lý cho người dùng thông thường
            adminPanel.style.display = 'none';
        }
    } else {
        // Người dùng chưa đăng nhập
        userInfo.style.display = 'block';
        loggedInMenu.style.display = 'none';
    }
}

/**
 * Kiểm tra nếu người dùng là admin
 * @param {string} userEmail - Email của người dùng
 * @returns {boolean} - true nếu là admin, false nếu không
 */
function checkIfUserIsAdmin(userEmail) {
    // Nếu localStorage chứa thông tin admin đã đăng nhập
    if (localStorage.getItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_ADMIN)) {
        return true;
    }
    
    // Lấy danh sách tài khoản admin
    const adminAccounts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, []);
    
    // Kiểm tra nếu người dùng có username trùng với tài khoản admin
    const adminAccount = adminAccounts.find(acc => acc.username === userEmail || acc.username === currentUser.username);
    
    if (adminAccount) {
        // Lưu thông tin admin
        localStorage.setItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_ADMIN, JSON.stringify(adminAccount));
        return true;
    }
    
    return false;
}

/**
 * Hiển thị danh sách sản phẩm
 * @param {Array} productsToDisplay - Danh sách sản phẩm cần hiển thị
 */
function displayProducts(productsToDisplay) {
    // Xóa nội dung hiện tại
    productList.innerHTML = '';
    
    if (productsToDisplay.length === 0) {
        productList.innerHTML = '<p class="no-products">Không tìm thấy sản phẩm nào.</p>';
        return;
    }
    
    // Hiển thị từng sản phẩm
    productsToDisplay.forEach(product => {
        const productCard = createProductCard(product);
        productList.appendChild(productCard);
    });
}

/**
 * Tạo thẻ sản phẩm
 * @param {Object} product - Thông tin sản phẩm
 * @returns {HTMLElement} - Thẻ sản phẩm
 */
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <div class="product-price">${SharedUtils.formatCurrency(product.price)}</div>
            <div class="product-brand">${product.brand}</div>
            <div class="product-actions">
                <button class="view-details" data-id="${product.id}">Chi tiết</button>
                <button class="add-to-cart" data-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i> Thêm vào giỏ
                </button>
            </div>
        </div>
    `;
    
    // Thêm sự kiện cho nút chi tiết
    card.querySelector('.view-details').addEventListener('click', () => {
        openProductModal(product.id);
    });
    
    // Thêm sự kiện cho nút thêm vào giỏ
    card.querySelector('.add-to-cart').addEventListener('click', () => {
        addToCartQuick(product.id);
    });
    
    return card;
}

/**
 * Lọc sản phẩm dựa trên các bộ lọc
 */
function filterProducts() {
    const brandFilter = document.getElementById('brand-filter').value;
    const priceFilter = document.getElementById('price-filter').value;
    const ramFilter = document.getElementById('ram-filter').value;
    const storageFilter = document.getElementById('storage-filter').value;
    
    // Lọc theo các điều kiện
    filteredProducts = products.filter(product => {
        // Lọc theo thương hiệu
        if (brandFilter && product.brand !== brandFilter) {
            return false;
        }
        
        // Lọc theo khoảng giá
        if (priceFilter) {
            const [minPrice, maxPrice] = priceFilter.split('-').map(Number);
            if (maxPrice && (product.price < minPrice || product.price > maxPrice)) {
                return false;
            }
            if (!maxPrice && product.price < minPrice) {
                return false;
            }
        }
        
        // Lọc theo RAM
        if (ramFilter && product.specs && !product.specs.ram.includes(ramFilter + 'GB')) {
            return false;
        }
        
        // Lọc theo dung lượng lưu trữ
        if (storageFilter && product.specs) {
            const storageGBInt = parseInt(storageFilter);
            const storageText = storageGBInt >= 1024 ? 
                `${storageGBInt / 1024}TB` : 
                `${storageGBInt}GB`;
            
            if (!product.specs.storage.includes(storageText)) {
                return false;
            }
        }
        
        return true;
    });
    
    // Hiển thị sản phẩm đã lọc
    displayProducts(filteredProducts);
}

/**
 * Sắp xếp sản phẩm theo tiêu chí
 * @param {string} sortBy - Tiêu chí sắp xếp
 */
function sortProducts(sortBy) {
    switch (sortBy) {
        case 'price-asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name-asc':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
            break;
        default:
            // Mặc định, sắp xếp theo ID (giả sử ID mới hơn có giá trị lớn hơn)
            filteredProducts.sort((a, b) => b.id.localeCompare(a.id));
    }
    
    // Hiển thị sản phẩm đã sắp xếp
    displayProducts(filteredProducts);
}

/**
 * Mở modal chi tiết sản phẩm
 * @param {string} productId - ID của sản phẩm
 */
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        SharedUtils.showToast('Không tìm thấy sản phẩm.', 'error');
        return;
    }
    
    const productDetail = document.getElementById('product-detail');
    
    // Tạo các đánh giá giả để demo
    const reviews = createDummyReviews();
    
    productDetail.innerHTML = `
        <div class="product-detail-image">
            <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="product-detail-info">
            <h2 class="product-detail-name">${product.name}</h2>
            <div class="product-detail-brand">${product.brand}</div>
            <div class="product-detail-price">${SharedUtils.formatCurrency(product.price)}</div>
            <div class="rating">
                ${reviews.stars}
                <span class="rating-count">(${reviews.count} đánh giá)</span>
            </div>
            <p class="product-detail-description">${product.description}</p>
            
            <div class="product-quantity">
                <button class="quantity-btn decrease-quantity">-</button>
                <input type="number" class="quantity-input" value="1" min="1" max="${product.quantity}">
                <button class="quantity-btn increase-quantity">+</button>
            </div>
            
            <div class="product-detail-actions">
                <button class="btn btn-primary add-to-cart-detail" data-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i> Thêm vào giỏ hàng
                </button>
            </div>
            
            <div class="product-specifications">
                <h3>Thông số kỹ thuật</h3>
                <table class="specs-table">
                    <tr>
                        <td>CPU</td>
                        <td>${product.specs.cpu}</td>
                    </tr>
                    <tr>
                        <td>RAM</td>
                        <td>${product.specs.ram}</td>
                    </tr>
                    <tr>
                        <td>Lưu trữ</td>
                        <td>${product.specs.storage}</td>
                    </tr>
                    <tr>
                        <td>Màn hình</td>
                        <td>${product.specs.display}</td>
                    </tr>
                    <tr>
                        <td>Card đồ họa</td>
                        <td>${product.specs.gpu}</td>
                    </tr>
                    <tr>
                        <td>Hệ điều hành</td>
                        <td>${product.specs.os}</td>
                    </tr>
                    <tr>
                        <td>Trọng lượng</td>
                        <td>${product.specs.weight}</td>
                    </tr>
                    <tr>
                        <td>Pin</td>
                        <td>${product.specs.battery}</td>
                    </tr>
                </table>
            </div>
        </div>
    `;
    
    // Thêm sự kiện cho nút tăng/giảm số lượng
    const quantityInput = productDetail.querySelector('.quantity-input');
    const decreaseBtn = productDetail.querySelector('.decrease-quantity');
    const increaseBtn = productDetail.querySelector('.increase-quantity');
    
    decreaseBtn.addEventListener('click', () => {
        let value = parseInt(quantityInput.value);
        if (value > 1) {
            quantityInput.value = value - 1;
        }
    });
    
    increaseBtn.addEventListener('click', () => {
        let value = parseInt(quantityInput.value);
        if (value < product.quantity) {
            quantityInput.value = value + 1;
        }
    });
    
    // Thêm sự kiện cho nút thêm vào giỏ hàng
    const addToCartBtn = productDetail.querySelector('.add-to-cart-detail');
    addToCartBtn.addEventListener('click', addToCart);
    
    // Hiển thị modal
    openModal(productModal);
}

/**
 * Tạo đánh giá giả cho sản phẩm
 * @returns {Object} - Đánh giá giả
 */
function createDummyReviews() {
    // Tạo đánh giá ngẫu nhiên từ 3.5 đến 5 sao
    const rating = Math.random() * 1.5 + 3.5;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    let starsHTML = '';
    
    // Thêm sao đầy
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }
    
    // Thêm nửa sao nếu có
    if (hasHalfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Thêm sao trống
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    for (let i = 0; i < emptyStars; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }
    
    // Số lượng đánh giá ngẫu nhiên
    const count = Math.floor(Math.random() * 50) + 5;
    
    return {
        stars: starsHTML,
        count: count,
        rating: rating.toFixed(1)
    };
}

/**
 * Thêm sản phẩm vào giỏ hàng từ trang chi tiết
 */
function addToCart() {
    // Lấy ID sản phẩm từ nút "Thêm vào giỏ hàng"
    const productId = this.getAttribute('data-id');
    const quantity = parseInt(document.querySelector('.quantity-input').value);
    
    // Tìm sản phẩm theo ID
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        SharedUtils.showToast('Không tìm thấy sản phẩm.', 'error');
        return;
    }
    
    // Kiểm tra nếu sản phẩm đã có trong giỏ hàng
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        // Cập nhật số lượng
        existingItem.quantity += quantity;
    } else {
        // Thêm sản phẩm mới vào giỏ hàng
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }
    
    // Lưu giỏ hàng vào localStorage
    saveCart();
    
    // Cập nhật giao diện
    updateUI();
    
    // Hiển thị thông báo
    SharedUtils.showToast(`Đã thêm ${product.name} vào giỏ hàng!`, 'success');
    
    // Đóng modal
    closeAllModals();
}

/**
 * Thêm nhanh sản phẩm vào giỏ hàng từ trang danh sách
 * @param {string} productId - ID của sản phẩm
 */
function addToCartQuick(productId) {
    // Tìm sản phẩm theo ID
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        SharedUtils.showToast('Không tìm thấy sản phẩm.', 'error');
        return;
    }
    
    // Kiểm tra nếu sản phẩm đã có trong giỏ hàng
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        // Cập nhật số lượng
        existingItem.quantity++;
    } else {
        // Thêm sản phẩm mới vào giỏ hàng
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    // Lưu giỏ hàng vào localStorage
    saveCart();
    
    // Cập nhật giao diện
    updateUI();
    
    // Hiển thị thông báo
    SharedUtils.showToast(`Đã thêm ${product.name} vào giỏ hàng!`, 'success');
}

/**
 * Mở modal giỏ hàng
 */
function openCartModal() {
    // Cập nhật nội dung giỏ hàng
    updateCartItems();
    
    // Hiển thị modal
    openModal(cartModal);
}

/**
 * Cập nhật các mục trong giỏ hàng
 */
function updateCartItems() {
    const cartItems = document.getElementById('cart-items');
    
    // Xóa nội dung hiện tại
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Giỏ hàng của bạn đang trống.</p>';
        return;
    }
    
    // Hiển thị từng mục trong giỏ hàng
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${SharedUtils.formatCurrency(item.price)}</div>
            </div>
            <div class="cart-item-quantity">
                <button class="cart-quantity-btn decrease" data-id="${item.id}">-</button>
                <input type="number" class="cart-quantity-input" value="${item.quantity}" min="1" data-id="${item.id}">
                <button class="cart-quantity-btn increase" data-id="${item.id}">+</button>
            </div>
            <div class="cart-item-remove" data-id="${item.id}">
                <i class="fas fa-trash"></i>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    // Thêm sự kiện cho các nút trong giỏ hàng
    addCartItemEvents();
    
    // Cập nhật tổng tiền
    updateCartTotal();
}

/**
 * Thêm sự kiện cho các nút trong giỏ hàng
 */
function addCartItemEvents() {
    // Sự kiện cho nút giảm số lượng
    document.querySelectorAll('.cart-quantity-btn.decrease').forEach(btn => {
        btn.addEventListener('click', () => {
            const itemId = btn.getAttribute('data-id');
            decreaseCartItemQuantity(itemId);
        });
    });
    
    // Sự kiện cho nút tăng số lượng
    document.querySelectorAll('.cart-quantity-btn.increase').forEach(btn => {
        btn.addEventListener('click', () => {
            const itemId = btn.getAttribute('data-id');
            increaseCartItemQuantity(itemId);
        });
    });
    
    // Sự kiện cho input số lượng
    document.querySelectorAll('.cart-quantity-input').forEach(input => {
        input.addEventListener('change', () => {
            const itemId = input.getAttribute('data-id');
            const quantity = parseInt(input.value);
            
            if (quantity > 0) {
                updateCartItemQuantity(itemId, quantity);
            } else {
                input.value = 1;
                updateCartItemQuantity(itemId, 1);
            }
        });
    });
    
    // Sự kiện cho nút xóa
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', () => {
            const itemId = btn.getAttribute('data-id');
            removeCartItem(itemId);
        });
    });
}

/**
 * Tăng số lượng sản phẩm trong giỏ hàng
 * @param {string} itemId - ID của sản phẩm
 */
function increaseCartItemQuantity(itemId) {
    const item = cart.find(item => item.id === itemId);
    
    if (item) {
        // Giới hạn số lượng theo tồn kho
        const product = products.find(p => p.id === itemId);
        if (product && item.quantity < product.quantity) {
            item.quantity++;
            
            // Cập nhật giỏ hàng
            saveCart();
            updateCartItems();
            updateUI();
        }
    }
}

/**
 * Giảm số lượng sản phẩm trong giỏ hàng
 * @param {string} itemId - ID của sản phẩm
 */
function decreaseCartItemQuantity(itemId) {
    const item = cart.find(item => item.id === itemId);
    
    if (item && item.quantity > 1) {
        item.quantity--;
        
        // Cập nhật giỏ hàng
        saveCart();
        updateCartItems();
        updateUI();
    }
}

/**
 * Cập nhật số lượng sản phẩm trong giỏ hàng
 * @param {string} itemId - ID của sản phẩm
 * @param {number} quantity - Số lượng mới
 */
function updateCartItemQuantity(itemId, quantity) {
    const item = cart.find(item => item.id === itemId);
    
    if (item) {
        // Giới hạn số lượng theo tồn kho
        const product = products.find(p => p.id === itemId);
        if (product) {
            item.quantity = Math.min(quantity, product.quantity);
            
            // Cập nhật giỏ hàng
            saveCart();
            updateCartItems();
            updateUI();
        }
    }
}

/**
 * Xóa sản phẩm khỏi giỏ hàng
 * @param {string} itemId - ID của sản phẩm
 */
function removeCartItem(itemId) {
    // Lọc ra các sản phẩm khác
    cart = cart.filter(item => item.id !== itemId);
    
    // Cập nhật giỏ hàng
    saveCart();
    updateCartItems();
    updateUI();
}

/**
 * Cập nhật tổng tiền giỏ hàng
 */
function updateCartTotal() {
    const totalAmount = document.getElementById('total-amount');
    
    // Tính tổng tiền
    const total = calculateSubtotal();
    
    // Cập nhật hiển thị
    totalAmount.textContent = SharedUtils.formatCurrency(total);
}

/**
 * Tính tổng tiền giỏ hàng
 * @returns {number} - Tổng tiền
 */
function calculateSubtotal() {
    let subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    
    // Áp dụng giảm giá nếu có
    if (appliedPromo) {
        if (appliedPromo.type === 'percent') {
            subtotal -= subtotal * (appliedPromo.value / 100);
        } else if (appliedPromo.type === 'fixed') {
            subtotal -= appliedPromo.value;
        }
        
        // Đảm bảo tổng tiền không âm
        subtotal = Math.max(0, subtotal);
    }
    
    return subtotal;
}

/**
 * Áp dụng mã giảm giá
 */
function applyPromoCode() {
    const promoCodeInput = document.getElementById('promo-code');
    const promoCode = promoCodeInput.value.trim();
    
    if (!promoCode) {
        SharedUtils.showToast('Vui lòng nhập mã giảm giá.', 'warning');
        return;
    }
    
    // Lấy danh sách mã giảm giá từ SharedUtils
    const promos = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PROMOS, []);
    
    // Tìm mã giảm giá
    const promo = promos.find(p => p.code === promoCode);
    
    if (promo) {
        appliedPromo = promo;
        updateCartTotal();
        
        SharedUtils.showToast(`Đã áp dụng mã giảm giá ${promo.discount}%!`, 'success');
    } else {
        SharedUtils.showToast('Mã giảm giá không hợp lệ hoặc đã hết hạn.', 'error');
    }
}

/**
 * Mở modal thanh toán
 */
function openCheckoutModal() {
    if (cart.length === 0) {
        SharedUtils.showToast('Giỏ hàng của bạn đang trống.', 'warning');
        return;
    }
    
    // Kiểm tra đăng nhập trước khi thanh toán
    if (!currentUser) {
        SharedUtils.showToast('Vui lòng đăng nhập trước khi thanh toán.', 'warning');
        return;
    }
    
    // Cập nhật thông tin đơn hàng
    updateOrderSummary();
    
    // Điền thông tin người dùng từ tài khoản đã đăng nhập
    if (currentUser) {
        // Điền thông tin cơ bản
        document.getElementById('customer-name').value = currentUser.name || '';
        document.getElementById('customer-email').value = currentUser.email || currentUser.username || '';
        
        // Tìm đơn hàng gần nhất của người dùng để điền thông tin còn lại
        const orders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
        const userIdentifier = currentUser.email || currentUser.username;
        
        const userOrders = orders.filter(order => 
            order.customer && 
            (order.customer.email === userIdentifier || 
             order.customer.username === userIdentifier)
        );
        
        // Nếu đã có đơn hàng trước đó, lấy thông tin từ đơn hàng gần nhất
        if (userOrders.length > 0) {
            const lastOrder = userOrders[userOrders.length - 1];
            
            // Điền số điện thoại nếu tồn tại
            if (lastOrder.customer.phone) {
                document.getElementById('customer-phone').value = lastOrder.customer.phone;
            }
            
            // Không điền địa chỉ cũ vì giờ đã dùng dropdown chọn địa chỉ
            // Để trống các dropdown để người dùng chọn lại
            
            // Nếu đơn hàng trước có ghi chú, điền vào trường ghi chú
            if (lastOrder.note) {
                const noteField = document.getElementById('customer-note');
                if (noteField) {
                    noteField.value = lastOrder.note;
                }
            }
        }
    }
    
    // Hiển thị modal
    openModal(checkoutModal);
}

/**
 * Cập nhật thông tin đơn hàng
 */
function updateOrderSummary() {
    const orderItems = document.getElementById('order-items');
    const subtotalAmount = document.getElementById('subtotal-amount');
    const discountAmount = document.getElementById('discount-amount');
    const finalAmount = document.getElementById('final-amount');
    
    // Xóa nội dung hiện tại
    orderItems.innerHTML = '';
    
    // Hiển thị từng mục trong đơn hàng
    cart.forEach(item => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        
        orderItem.innerHTML = `
            <div class="order-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="order-item-details">
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-price">${SharedUtils.formatCurrency(item.price)}</div>
                <div class="order-item-quantity">Số lượng: ${item.quantity}</div>
            </div>
        `;
        
        orderItems.appendChild(orderItem);
    });
    
    // Tính tổng tiền
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    let discount = 0;
    
    // Tính giảm giá nếu có
    if (appliedPromo) {
        if (appliedPromo.type === 'percent') {
            discount = subtotal * (appliedPromo.value / 100);
        } else if (appliedPromo.type === 'fixed') {
            discount = appliedPromo.value;
        }
    }
    
    // Phí vận chuyển
    const shippingFee = 30000;
    
    // Tổng cộng
    const total = subtotal - discount + shippingFee;
    
    // Cập nhật hiển thị
    subtotalAmount.textContent = SharedUtils.formatCurrency(subtotal);
    discountAmount.textContent = SharedUtils.formatCurrency(discount);
    finalAmount.textContent = SharedUtils.formatCurrency(total);
}

/**
 * Xử lý thanh toán
 */
function handleCheckout() {
    // Kiểm tra đăng nhập trước khi thanh toán
    if (!currentUser) {
        SharedUtils.showToast('Vui lòng đăng nhập trước khi thanh toán', 'warning');
        return;
    }
    
    // Lấy thông tin từ form
    const customerName = document.getElementById('customer-name').value.trim();
    const customerPhone = document.getElementById('customer-phone').value.trim();
    const customerEmail = document.getElementById('customer-email').value.trim() || currentUser.email || currentUser.username;
    
    // Lấy thông tin địa chỉ
    const provinceSelect = document.getElementById('customer-province');
    const districtSelect = document.getElementById('customer-district');
    const wardSelect = document.getElementById('customer-ward');
    const addressDetail = document.getElementById('customer-address-detail').value.trim();
    
    // Lấy ghi chú đơn hàng
    const orderNote = document.getElementById('customer-note').value.trim();
    
    // Tạo địa chỉ đầy đủ
    const customerAddress = getFullAddress();
    
    const paymentMethod = document.getElementById('payment-method').value;
    
    // Kiểm tra thông tin cơ bản
    if (!customerName || !customerPhone || !customerEmail) {
        SharedUtils.showToast('Vui lòng điền đầy đủ họ tên, số điện thoại và email.', 'error');
        return;
    }
    
    // Kiểm tra địa chỉ đã chọn đầy đủ chưa
    if (!provinceSelect.value || !districtSelect.value || !wardSelect.value || !addressDetail) {
        SharedUtils.showToast('Vui lòng chọn đầy đủ địa chỉ giao hàng (tỉnh/huyện/xã và địa chỉ chi tiết).', 'error');
        return;
    }
    
    // Tính tổng tiền
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    let discount = 0;
    
    // Tính giảm giá nếu có
    if (appliedPromo) {
        if (appliedPromo.type === 'percent') {
            discount = subtotal * (appliedPromo.value / 100);
        } else if (appliedPromo.type === 'fixed') {
            discount = appliedPromo.value;
        }
    }
    
    // Phí vận chuyển
    const shippingFee = 30000;
    
    // Tổng cộng
    const total = subtotal - discount + shippingFee;
    
    // Tạo đơn hàng mới
    const newOrder = {
        id: SharedUtils.generateId('ORD'),
        items: [...cart],
        customer: {
            name: customerName,
            phone: customerPhone,
            email: customerEmail,
            address: customerAddress,
            userId: currentUser.id || null, // Lưu ID người dùng để dễ truy vấn sau này
            username: currentUser.username || null // Lưu username để tìm kiếm
        },
        payment: paymentMethod,
        status: 'processing', // Thay đổi từ 'new' sang 'processing' để thống nhất
        total: total,
        subtotal: subtotal,
        discount: discount,
        shippingFee: shippingFee,
        date: SharedUtils.getCurrentDate(),
        promo: appliedPromo ? appliedPromo.code : null,
        note: orderNote || null, // Thêm ghi chú đơn hàng
        shippingAddress: {
            province: provinceSelect.options[provinceSelect.selectedIndex].text,
            district: districtSelect.options[districtSelect.selectedIndex].text,
            ward: wardSelect.options[wardSelect.selectedIndex].text,
            detail: addressDetail
        }
    };
    
    // Lấy danh sách đơn hàng từ SharedUtils
    const orders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
    
    // Thêm đơn hàng mới vào danh sách
    orders.push(newOrder);
    
    // Lưu lại vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ORDERS, orders);
    
    // Thông báo sự thay đổi để đồng bộ giữa các trang
    SharedUtils.notifyDataChange('order');
    
    // Cập nhật biến toàn cục
    window.orders = orders;
    
    // Cập nhật thông tin người dùng
    updateUserPurchase(customerName, customerEmail, total);
    
    console.log("Đã thêm đơn hàng mới:", newOrder);
    
    // Xóa giỏ hàng
    cart = [];
    saveCart();
    
    // Cập nhật giao diện
    updateUI();
    
    // Đóng modal thanh toán
    closeAllModals();
    
    // Hiển thị thông báo thành công
    showSuccessMessage('Đơn hàng của bạn đã được đặt thành công. Cảm ơn bạn đã mua hàng!');
}

/**
 * Cập nhật thông tin mua hàng của người dùng
 * @param {string} name - Tên người dùng
 * @param {string} email - Email người dùng
 * @param {number} total - Tổng tiền đơn hàng
 */
function updateUserPurchase(name, email, total) {
    // Lấy danh sách người dùng từ SharedUtils
    const users = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.USERS, []);
    
    // Tìm người dùng theo email
    let user = users.find(u => u.email === email);
    
    if (user) {
        // Cập nhật thông tin người dùng
        user.orders = (user.orders || 0) + 1;
        user.totalSpent = (user.totalSpent || 0) + total;
    } else {
        // Thêm người dùng mới
        user = {
            name: name,
            email: email,
            orders: 1,
            totalSpent: total
        };
        users.push(user);
    }
    
    // Lưu lại vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.USERS, users);
}

/**
 * Hiển thị thông báo thành công
 * @param {string} message - Nội dung thông báo
 */
function showSuccessMessage(message) {
    document.getElementById('success-message').textContent = message;
    openModal(successModal);
}

/**
 * Lưu giỏ hàng vào localStorage
 */
function saveCart() {
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.CART, cart);
}

/**
 * Thiết lập theo dõi thay đổi dữ liệu từ trang admin
 */
function setupDataSyncListener() {
    // Lắng nghe sự kiện được gửi từ trang admin
    window.addEventListener('storage', function(e) {
        console.log("Nhận sự kiện thay đổi storage:", e.key);
        
        // Cập nhật dữ liệu sản phẩm
        if (e.key === SharedUtils.STORAGE_KEYS.PRODUCTS || 
            e.key === SharedUtils.STORAGE_KEYS.LAST_PRODUCT_UPDATE) {
            console.log("Cập nhật dữ liệu sản phẩm từ admin");
            handleProductDataUpdate();
        }
        
        // Cập nhật dữ liệu đơn hàng
        if (e.key === SharedUtils.STORAGE_KEYS.ORDERS || 
            e.key === SharedUtils.STORAGE_KEYS.LAST_ORDER_UPDATE) {
            console.log("Cập nhật dữ liệu đơn hàng từ admin");
            // Tải lại danh sách đơn hàng
            orders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
            
            // Thông báo cập nhật
            if (e.key === SharedUtils.STORAGE_KEYS.LAST_ORDER_UPDATE) {
                SharedUtils.showToast("Dữ liệu đơn hàng đã được cập nhật", "info");
            }
        }
        
        // Cập nhật dữ liệu mã giảm giá
        if (e.key === SharedUtils.STORAGE_KEYS.PROMOS || 
            e.key === SharedUtils.STORAGE_KEYS.LAST_PROMO_UPDATE) {
            console.log("Cập nhật dữ liệu khuyến mãi từ admin");
            // Tải lại danh sách khuyến mãi
            promos = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PROMOS, []);
        }
    });
}

/**
 * Thiết lập dropdown menu cho tài khoản người dùng
 */
function setupAccountDropdown() {
    const userAccount = document.querySelector('.user-account');
    const accountDropdown = document.querySelector('.account-dropdown');
    
    // Sự kiện khi click vào icon tài khoản
    userAccount.addEventListener('click', (e) => {
        e.stopPropagation(); // Ngăn sự kiện lan ra ngoài
        
        // Hiển thị hoặc ẩn dropdown menu
        if (accountDropdown.style.display === 'block') {
            accountDropdown.style.display = 'none';
        } else {
            accountDropdown.style.display = 'block';
        }
    });
    
    // Đóng dropdown khi click ra ngoài
    document.addEventListener('click', () => {
        accountDropdown.style.display = 'none';
    });
    
    // Ngăn sự kiện lan ra ngoài khi click vào dropdown
    accountDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

/**
 * Xử lý cập nhật dữ liệu sản phẩm
 */
function handleProductDataUpdate() {
    console.log('Đã phát hiện thay đổi dữ liệu sản phẩm từ trang quản trị');
    
    // Tải lại dữ liệu sản phẩm từ localStorage
    products = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, []);
    filteredProducts = [...products];
    
    // Cập nhật giao diện
    displayProducts(filteredProducts);
    populateBrandFilter(products);
}

/**
 * Kiểm tra cập nhật dữ liệu từ trang admin
 */
function checkForDataUpdates() {
    const lastCheckTime = localStorage.getItem('last_client_check') || 0;
    const lastUpdateTime = localStorage.getItem('last_product_update') || 0;
    
    // Nếu có cập nhật mới, cập nhật lại dữ liệu sản phẩm
    if (parseInt(lastUpdateTime) > parseInt(lastCheckTime)) {
        handleProductDataUpdate();
    }
    
    // Cập nhật thời gian kiểm tra
    localStorage.setItem('last_client_check', new Date().getTime());
}

/**
 * Xử lý đăng nhập
 */
function handleLogin() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    
    if (!username || !password) {
        SharedUtils.showToast('Vui lòng nhập tên đăng nhập và mật khẩu.', 'warning');
        return;
    }
    
    // Kiểm tra nếu đăng nhập bằng tài khoản admin/manager/staff
    const adminAccounts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, []);
    const adminAccount = adminAccounts.find(a => a.username === username && a.password === password);
    
    if (adminAccount) {
        // Phân quyền dựa trên vai trò
        const isStaff = ['admin', 'manager', 'staff'].includes(adminAccount.role);
        
        // Lưu thông tin người dùng admin/staff
        currentUser = {
            name: adminAccount.name,
            username: adminAccount.username,
            email: adminAccount.username,
            isAdmin: isStaff, // Đánh dấu là admin/manager/staff để hiển thị nút "Quản lý"
            role: adminAccount.role
        };
        
        // Lưu thông tin người dùng vào localStorage
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.LOGGED_IN_USER, currentUser);
        
        // Lưu thông tin admin cho phiên đăng nhập
        localStorage.setItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_ADMIN, JSON.stringify(adminAccount));
        
        // Tải lại dữ liệu đơn hàng từ localStorage
        const latestOrders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
        console.log("Đơn hàng hiện tại khi đăng nhập:", latestOrders);
        orders = latestOrders;
        
        // Cập nhật giao diện
        updateUI();
        
        // Đóng modal đăng nhập
        closeAllModals();
        
        // Hiển thị thông báo
        SharedUtils.showToast(`Xin chào, ${currentUser.name}!`, 'success');
        return;
    }
    
    // Kiểm tra đăng nhập với tài khoản người dùng thông thường
    const users = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.USERS, []);
    const user = users.find(u => u.email === username);
    
    if (user) {
        // Lưu thông tin người dùng
        currentUser = {
            name: user.name,
            email: user.email,
            isAdmin: false
        };
    } else {
        // Giả lập đăng nhập thông thường nếu không tìm thấy người dùng
        currentUser = {
            name: username,
            email: username,
            isAdmin: false
        };
    }
    
    // Lưu thông tin người dùng vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.LOGGED_IN_USER, currentUser);
    
    // Tải lại dữ liệu đơn hàng từ localStorage
    const latestOrders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
    console.log("Đơn hàng hiện tại khi đăng nhập (người dùng thường):", latestOrders);
    orders = latestOrders;
    
    // Cập nhật giao diện
    updateUI();
    
    // Đóng modal đăng nhập
    closeAllModals();
    
    // Hiển thị thông báo
    SharedUtils.showToast(`Xin chào, ${currentUser.name}!`, 'success');
}

/**
 * Xử lý đăng ký
 */
function handleRegister() {
    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value.trim();
    const confirmPassword = document.getElementById('register-confirm-password').value.trim();
    
    // Kiểm tra dữ liệu nhập vào
    if (!name || !email || !username || !password || !confirmPassword) {
        SharedUtils.showToast('Vui lòng điền đầy đủ thông tin.', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        SharedUtils.showToast('Mật khẩu không khớp.', 'error');
        return;
    }
    
    // Tạo người dùng mới
    currentUser = {
        name: name,
        email: email,
        isAdmin: false
    };
    
    // Lưu thông tin người dùng vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.LOGGED_IN_USER, currentUser);
    
    // Cập nhật danh sách người dùng
    const users = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.USERS, []);
    
    // Kiểm tra xem email đã tồn tại chưa
    if (!users.some(u => u.email === email)) {
        users.push({
            name: name,
            email: email,
            orders: 0,
            totalSpent: 0
        });
        
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.USERS, users);
    }
    
    // Cập nhật giao diện
    updateUI();
    
    // Đóng modal đăng nhập
    closeAllModals();
    
    // Hiển thị thông báo
    SharedUtils.showToast(`Đăng ký thành công! Xin chào, ${name}!`, 'success');
}

/**
 * Đăng xuất
 */
function logout() {
    // Xóa thông tin người dùng
    currentUser = null;
    localStorage.removeItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_USER);
    
    // Cập nhật giao diện
    updateUI();
    
    // Hiển thị thông báo
    SharedUtils.showToast('Đã đăng xuất thành công!', 'info');
}

/**
 * Mở modal đơn hàng
 */
function openOrdersModal() {
    if (!currentUser) {
        SharedUtils.showToast('Vui lòng đăng nhập để xem đơn hàng của bạn.', 'warning');
        return;
    }
    
    // Tải dữ liệu đơn hàng mới nhất từ localStorage trước khi hiển thị
    window.orders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
    console.log("Đã tải " + orders.length + " đơn hàng từ localStorage");
    
    // Hiển thị số lượng đơn hàng đã lọc của người dùng
    const userIdentifier = currentUser.email || currentUser.username;
    const userOrders = orders.filter(order => 
        order.customer && 
        (order.customer.email === userIdentifier || 
        order.customer.username === userIdentifier)
    );
    
    console.log("Tìm thấy " + userOrders.length + " đơn hàng của người dùng " + userIdentifier);
    
    // Cập nhật và hiển thị danh sách đơn hàng
    updateOrdersList();
    
    // Hiển thị modal
    openModal(ordersModal);
}

/**
 * Cập nhật danh sách đơn hàng
 */
function updateOrdersList() {
    const userOrders = document.getElementById('user-orders');
    
    // Xóa nội dung hiện tại
    userOrders.innerHTML = '';
    
    // Tải mới danh sách đơn hàng từ localStorage để đảm bảo dữ liệu mới nhất
    const allOrders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
    console.log("Tất cả đơn hàng:", allOrders);
    
    // Cập nhật biến toàn cục
    window.orders = allOrders;
    
    // Lọc đơn hàng của người dùng hiện tại
    let myOrders = [];
    
    if (currentUser) {
        console.log("Đang tìm đơn hàng cho người dùng:", currentUser);
        
        // Kiểm tra đơn hàng của người dùng hiện tại
        const userIdentifier = currentUser.email || currentUser.username;
        
        // Nếu là admin/manager/staff, hiển thị tất cả đơn hàng (quyền cao)
        if (currentUser.isAdmin && ['admin', 'manager'].includes(currentUser.role)) {
            console.log("Tài khoản admin/manager - hiển thị tất cả đơn hàng");
            myOrders = allOrders;
        } else {
            // Người dùng bình thường hoặc nhân viên - chỉ hiển thị đơn hàng của họ
            myOrders = allOrders.filter(order => {
                // Kiểm tra theo nhiều thuộc tính để đảm bảo tìm đúng đơn hàng
                return order.customer && (
                    order.customer.email === userIdentifier ||
                    order.customer.username === userIdentifier ||
                    order.customer.userId === currentUser.id
                );
            });
            
            // Đặc biệt kiểm tra cho tài khoản mẫu
            if (myOrders.length === 0 && 
                (userIdentifier === 'nguyenvana@example.com' || 
                currentUser.name === 'Nguyễn Văn A')) {
                console.log("Đang kiểm tra đơn hàng cho tài khoản mẫu");
                myOrders = allOrders.filter(order => 
                    order.customer && (
                        order.customer.email === 'nguyenvana@example.com' || 
                        order.customer.name === 'Nguyễn Văn A'
                    )
                );
            }
        }
        
        console.log("Đã tìm thấy " + myOrders.length + " đơn hàng");
    }
    
    console.log("Đơn hàng của tôi:", myOrders);
    
    if (!myOrders || myOrders.length === 0) {
        userOrders.innerHTML = '<p class="no-orders">Bạn chưa có đơn hàng nào.</p>';
        return;
    }
    
    // Hiển thị đơn hàng của người dùng
    displayOrderItems(myOrders);
}

/**
 * Hiển thị các mục đơn hàng
 * @param {Array} orders - Danh sách đơn hàng cần hiển thị
 */
function displayOrderItems(orders) {
    const userOrders = document.getElementById('user-orders');
    
    if (!orders || orders.length === 0) {
        userOrders.innerHTML = '<p class="no-orders">Bạn chưa có đơn hàng nào.</p>';
        return;
    }
    
    // Sắp xếp đơn hàng theo ngày (mới nhất lên đầu)
    const sortedOrders = [...orders].sort((a, b) => {
        try {
            // Chuyển chuỗi ngày từ định dạng DD/MM/YYYY về chuỗi YYYYMMDD để so sánh
            const dateA = a.date.split('/').reverse().join('');
            const dateB = b.date.split('/').reverse().join('');
            return dateB.localeCompare(dateA);
        } catch (e) {
            console.warn("Lỗi khi sắp xếp ngày:", e);
            return 0;
        }
    });
    
    console.log("Hiển thị " + sortedOrders.length + " đơn hàng đã sắp xếp theo ngày mới nhất");
    
    // Hiển thị từng đơn hàng
    sortedOrders.forEach(order => {
        if (!order.items || !order.customer) {
            console.error("Đơn hàng không hợp lệ:", order);
            return;
        }
        
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        
        // Map trạng thái từ tiếng Anh sang tiếng Việt
        const statusMap = {
            'new': 'Mới',
            'processing': 'Đang xử lý',
            'shipping': 'Đang giao',
            'completed': 'Đã giao',
            'canceled': 'Đã hủy'
        };
        
        const statusText = statusMap[order.status] || order.status;
        const statusClass = `status-${order.status}`;
        
        orderCard.innerHTML = `
            <div class="order-header">
                <div class="order-id">Đơn hàng #${order.id}</div>
                <div class="order-date">Ngày: ${order.date}</div>
                <div class="order-status ${statusClass}">${statusText}</div>
            </div>
            <div class="order-content">
                <div class="order-products">
                    ${order.items.map(item => `
                        <div class="order-product">
                            <div class="order-product-image">
                                <img src="${item.image}" alt="${item.name}">
                            </div>
                            <div class="order-product-details">
                                <div class="order-product-name">${item.name}</div>
                                <div class="order-product-price">${SharedUtils.formatCurrency(item.price)}</div>
                                <div class="order-product-quantity">Số lượng: ${item.quantity}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="order-shipping">
                    <div class="order-shipping-info">
                        <h4>Thông tin giao hàng:</h4>
                        <p><strong>Người nhận:</strong> ${order.customer.name}</p>
                        <p><strong>Địa chỉ:</strong> ${order.customer.address}</p>
                        <p><strong>Điện thoại:</strong> ${order.customer.phone}</p>
                        ${order.note ? `<p><strong>Ghi chú:</strong> ${order.note}</p>` : ''}
                    </div>
                    <div class="order-payment-info">
                        <h4>Thông tin thanh toán:</h4>
                        <p><strong>Phương thức:</strong> ${order.payment === 'cod' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản ngân hàng'}</p>
                        <p><strong>Tạm tính:</strong> ${SharedUtils.formatCurrency(order.subtotal)}</p>
                        <p><strong>Giảm giá:</strong> ${SharedUtils.formatCurrency(order.discount || 0)}</p>
                        <p><strong>Phí vận chuyển:</strong> ${SharedUtils.formatCurrency(order.shippingFee || 0)}</p>
                    </div>
                </div>
            </div>
            <div class="order-footer">
                <div class="order-total">Tổng cộng: ${SharedUtils.formatCurrency(order.total)}</div>
            </div>
        `;
        
        userOrders.appendChild(orderCard);
    });
}

/**
 * Mở modal
 * @param {HTMLElement} modal - Modal cần mở
 */
function openModal(modal) {
    closeAllModals();
    modal.style.display = 'block';
}

/**
 * Đóng tất cả các modal
 */
function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.style.display = 'none';
    });
}

// Khởi tạo khi trang được load
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
});