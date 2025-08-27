/**
 * File admin.js
 * Xử lý logic cho giao diện quản trị (admin.html)
 */

// Biến toàn cục
let products = [];       // Danh sách sản phẩm
let orders = [];         // Danh sách đơn hàng
let promos = [];         // Mã giảm giá
let users = [];          // Người dùng đã mua hàng
let adminAccounts = [];  // Tài khoản quản trị
let currentAdmin = null; // Admin đang đăng nhập
let currentItemId = null; // ID của mục đang chỉnh sửa
let confirmAction = null; // Hành động cần xác nhận

// Các phần tử DOM thường xuyên sử dụng
const loginSection = document.getElementById('login-section');
const adminDashboard = document.getElementById('admin-dashboard');
const sectionTitle = document.getElementById('section-title');

/**
 * Kiểm tra trạng thái đăng nhập khi trang được load
 */
function checkLogin() {
    // Kiểm tra nếu đã đăng nhập
    const loggedInAdmin = localStorage.getItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_ADMIN);
    
    if (loggedInAdmin) {
        try {
            currentAdmin = JSON.parse(loggedInAdmin);
            // Hiển thị giao diện quản trị
            showDashboard();
            return true;
        } catch (error) {
            console.error('Lỗi khi phân tích dữ liệu admin đã đăng nhập:', error);
        }
    }
    
    // Nếu chưa đăng nhập, hiển thị form đăng nhập
    showLoginForm();
    return false;
}

/**
 * Tải dữ liệu từ localStorage
 */
function loadData() {
    // Lấy dữ liệu từ localStorage
    products = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, []);
    orders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
    promos = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PROMOS, []);
    users = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.USERS, []);
    adminAccounts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, []);
}

/**
 * Khởi tạo dữ liệu quản trị khi trang được load
 */
function initializeAdminData() {
    // Không cần gọi initializeDashboardData() - chức năng này sẽ được xử lý trong loadDashboardData()
    
    // Khởi tạo dữ liệu mẫu nếu chưa có
    if (!localStorage.getItem(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS)) {
        // Tài khoản quản trị mẫu đã được khởi tạo trong SharedUtils
        adminAccounts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, []);
    }
    
    // Thiết lập thời gian cập nhật dữ liệu cuối cùng nếu chưa có
    if (!localStorage.getItem(SharedUtils.STORAGE_KEYS.LAST_PRODUCT_UPDATE)) {
        localStorage.setItem(SharedUtils.STORAGE_KEYS.LAST_PRODUCT_UPDATE, Date.now().toString());
    }
    if (!localStorage.getItem(SharedUtils.STORAGE_KEYS.LAST_ORDER_UPDATE)) {
        localStorage.setItem(SharedUtils.STORAGE_KEYS.LAST_ORDER_UPDATE, Date.now().toString());
    }
    if (!localStorage.getItem(SharedUtils.STORAGE_KEYS.LAST_PROMO_UPDATE)) {
        localStorage.setItem(SharedUtils.STORAGE_KEYS.LAST_PROMO_UPDATE, Date.now().toString());
    }
}

/**
 * Thiết lập các sự kiện cho trang
 */
function setupEventListeners() {
    // Sự kiện cho form đăng nhập
    document.getElementById('admin-login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        handleLogin();
    });
    
    // Sự kiện cho nút đăng xuất
    document.getElementById('logout-admin').addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
    });
    
    // Sự kiện cho các mục trong sidebar
    document.querySelectorAll('.sidebar-nav li').forEach(item => {
        if (item.id !== 'logout-admin') {
            item.addEventListener('click', () => {
                const sectionId = item.getAttribute('data-section');
                if (sectionId) {
                    // Xóa lớp active từ tất cả các mục
                    document.querySelectorAll('.sidebar-nav li').forEach(i => {
                        i.classList.remove('active');
                    });
                    
                    // Thêm lớp active cho mục được chọn
                    item.classList.add('active');
                    
                    // Tải nội dung phần
                    loadSectionData(sectionId);
                }
            });
        }
    });
    
    // Sự kiện cho nút xem website
    document.getElementById('view-website').addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'index.html';
    });
    
    // Thêm sự kiện xử lý chọn ảnh cho sản phẩm
    const productForm = document.getElementById('product-form');
    if (productForm) {
        // Nút chọn ảnh
        const imageBrowseBtn = document.getElementById('product-image-browse');
        if (imageBrowseBtn) {
            imageBrowseBtn.addEventListener('click', () => {
                document.getElementById('product-image-file').click();
            });
        }
        
        // Xử lý khi chọn file ảnh
        const imageFileInput = document.getElementById('product-image-file');
        if (imageFileInput) {
            imageFileInput.addEventListener('change', function() {
                const file = this.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        // Cập nhật URL ảnh
                        document.getElementById('product-image').value = e.target.result;
                        
                        // Hiển thị ảnh xem trước
                        const previewImg = document.getElementById('preview-image');
                        previewImg.src = e.target.result;
                        previewImg.style.display = 'block';
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }
    
    // Sự kiện cho nút thêm sản phẩm
    document.getElementById('add-product').addEventListener('click', () => {
        document.getElementById('product-form-title').textContent = 'Thêm sản phẩm mới';
        document.getElementById('product-id').value = '';
        document.getElementById('product-form').reset();
        document.getElementById('product-quantity').value = 10;
        openModal('product-form-modal');
    });
    
    // Sự kiện cho nút thêm mã giảm giá
    document.getElementById('add-promo').addEventListener('click', () => {
        document.getElementById('promo-form-title').textContent = 'Thêm mã giảm giá';
        document.getElementById('promo-id').value = '';
        document.getElementById('promo-form').reset();
        
        // Thiết lập ngày bắt đầu và kết thúc mặc định
        const now = new Date();
        const nextMonth = new Date(now);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        
        document.getElementById('promo-start').value = now.toISOString().split('T')[0];
        document.getElementById('promo-end').value = nextMonth.toISOString().split('T')[0];
        
        openModal('promo-form-modal');
    });
    
    // Sự kiện cho nút thêm tài khoản quản trị
    document.getElementById('add-admin-account').addEventListener('click', () => {
        document.getElementById('admin-account-form-title').textContent = 'Thêm tài khoản quản trị';
        document.getElementById('admin-account-id').value = '';
        document.getElementById('admin-account-form').reset();
        document.getElementById('password-fields').style.display = 'block';
        
        // Thiết lập quyền mặc định dựa trên vai trò
        setupPermissionsForRole('staff');
        
        openModal('admin-account-form-modal');
    });
    
    // Sự kiện khi thay đổi vai trò quản trị
    document.getElementById('admin-account-role').addEventListener('change', (e) => {
        setupPermissionsForRole(e.target.value);
    });
    
    // Sự kiện cho checkbox quyền "tất cả"
    document.getElementById('perm-all').addEventListener('change', (e) => {
        const checkboxes = document.querySelectorAll('.permissions-container input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = e.target.checked;
        });
    });
    
    // Sự kiện cho form sản phẩm
    document.getElementById('product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        saveProduct();
    });
    
    // Sự kiện cho nút hủy form sản phẩm
    document.getElementById('cancel-product-form').addEventListener('click', () => {
        closeModal('product-form-modal');
    });
    
    // Sự kiện cho form mã giảm giá
    document.getElementById('promo-form').addEventListener('submit', (e) => {
        e.preventDefault();
        savePromo();
    });
    
    // Sự kiện cho nút hủy form mã giảm giá
    document.getElementById('cancel-promo-form').addEventListener('click', () => {
        closeModal('promo-form-modal');
    });
    
    // Sự kiện cho form tài khoản quản trị
    document.getElementById('admin-account-form').addEventListener('submit', (e) => {
        e.preventDefault();
        saveAdminAccount();
    });
    
    // Sự kiện cho nút hủy form tài khoản quản trị
    document.getElementById('cancel-admin-account-form').addEventListener('click', () => {
        closeModal('admin-account-form-modal');
    });
    
    // Sự kiện cho form thiết lập cửa hàng
    document.getElementById('store-settings-form').addEventListener('submit', (e) => {
        e.preventDefault();
        saveStoreSettings();
    });
    
    // Sự kiện cho nút cập nhật trạng thái đơn hàng
    document.getElementById('update-order-status').addEventListener('click', () => {
        updateOrderStatus();
    });
    
    // Sự kiện cho nút xuất báo cáo
    document.getElementById('export-report').addEventListener('click', () => {
        exportReport();
    });
    
    // Sự kiện cho các nút tìm kiếm
    document.getElementById('admin-search').addEventListener('keyup', (e) => {
        // Lấy phần đang hiển thị
        const currentSection = document.querySelector('.content-section.active');
        
        if (currentSection) {
            const sectionId = currentSection.id;
            
            // Áp dụng tìm kiếm cho từng phần
            switch (sectionId) {
                case 'products-section':
                    searchProducts();
                    break;
                case 'orders-section':
                    searchOrders();
                    break;
                case 'users-section':
                    searchUsers();
                    break;
                // Thêm các trường hợp tìm kiếm khác nếu cần
            }
        }
    });
    
    // Sự kiện cho các bộ lọc trong phần sản phẩm
    document.getElementById('product-search').addEventListener('keyup', searchProducts);
    document.getElementById('product-brand-filter').addEventListener('change', searchProducts);
    document.getElementById('product-price-filter').addEventListener('change', searchProducts);
    
    // Sự kiện cho các bộ lọc trong phần đơn hàng
    document.getElementById('order-search').addEventListener('keyup', searchOrders);
    document.getElementById('order-status-filter').addEventListener('change', searchOrders);
    document.getElementById('order-time-filter').addEventListener('change', searchOrders);
    
    // Sự kiện cho các bộ lọc trong phần người dùng
    document.getElementById('user-search').addEventListener('keyup', searchUsers);
    
    // Sự kiện cho các nút xem tất cả
    document.querySelectorAll('.view-all').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = button.getAttribute('data-target');
            
            // Tìm và kích hoạt mục sidebar tương ứng
            const sidebarItem = document.querySelector(`.sidebar-nav li[data-section="${targetSection}"]`);
            if (sidebarItem) {
                sidebarItem.click();
            }
        });
    });
    
    // Sự kiện cho modal xác nhận
    document.getElementById('confirm-ok').addEventListener('click', () => {
        if (typeof confirmAction === 'function') {
            confirmAction();
        }
        closeModal('confirm-modal');
    });
    
    document.getElementById('confirm-cancel').addEventListener('click', () => {
        closeModal('confirm-modal');
    });
    
    // Sự kiện cho các nút đóng modal
    document.querySelectorAll('.close').forEach(button => {
        button.addEventListener('click', function() {
            const modalId = this.closest('.modal').id;
            closeModal(modalId);
        });
    });
    
    // Đóng modal khi click bên ngoài
    window.addEventListener('click', (e) => {
        document.querySelectorAll('.modal').forEach(modal => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Tùy chỉnh quyền hiển thị dựa trên vai trò
    if (currentAdmin) {
        hideRestrictedSections(currentAdmin.permissions);
    }
}

/**
 * Xử lý đăng nhập
 */
function handleLogin() {
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value.trim();
    
    if (!username || !password) {
        SharedUtils.showToast('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu', 'warning');
        return;
    }
    
    // Lấy danh sách tài khoản quản trị
    adminAccounts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, []);
    
    // Tìm tài khoản
    const account = adminAccounts.find(
        acc => acc.username === username && acc.password === password && acc.status !== 'inactive'
    );
    
    if (account) {
        // Lưu thông tin tài khoản đã đăng nhập
        currentAdmin = account;
        localStorage.setItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_ADMIN, JSON.stringify(account));
        
        // Hiển thị giao diện quản trị
        showDashboard();
        
        // Ghi log hoạt động
        SharedUtils.logActivity(account.id, account.name, 'login', 'Đăng nhập vào hệ thống quản trị');
        
        // Thông báo đăng nhập thành công
        SharedUtils.showToast(`Xin chào ${account.name}! Đăng nhập thành công.`, 'success');
        
        // Tùy chỉnh giao diện dựa trên quyền
        hideRestrictedSections(account.permissions);
    } else {
        // Thông báo đăng nhập thất bại
        SharedUtils.showToast('Tên đăng nhập hoặc mật khẩu không đúng!', 'error');
    }
}

/**
 * Ẩn các phần mà người dùng không có quyền truy cập
 * @param {Array} permissions - Danh sách quyền của người dùng
 */
function hideRestrictedSections(permissions) {
    // Nếu có quyền "all", hiển thị tất cả
    if (permissions.includes('all')) {
        return;
    }
    
    // Ẩn các phần tương ứng với quyền
    const permissionMap = {
        'dashboard-section': 'view_dashboard',
        'products-section': ['manage_products', 'view_products'],
        'orders-section': ['manage_orders', 'view_orders'],
        'promos-section': 'manage_promos',
        'users-section': 'manage_users',
        'inventory-section': 'manage_inventory',
        'admin-accounts-section': 'manage_admins',
        'settings-section': 'manage_settings',
        'logs-section': 'view_logs'
    };
    
    // Duyệt qua các mục trong sidebar
    document.querySelectorAll('.sidebar-nav li[data-section]').forEach(item => {
        const sectionId = item.getAttribute('data-section');
        const requiredPermissions = permissionMap[sectionId];
        
        // Kiểm tra quyền truy cập
        let hasAccess = false;
        
        if (Array.isArray(requiredPermissions)) {
            // Nếu có bất kỳ quyền nào trong danh sách, cho phép truy cập
            hasAccess = requiredPermissions.some(perm => permissions.includes(perm));
        } else {
            // Kiểm tra một quyền
            hasAccess = permissions.includes(requiredPermissions);
        }
        
        // Ẩn/hiện mục menu
        if (!hasAccess) {
            item.style.display = 'none';
        } else {
            item.style.display = 'block';
        }
    });
    
    // Tìm mục đầu tiên được hiển thị và kích hoạt
    const firstVisibleItem = document.querySelector('.sidebar-nav li[data-section][style="display: block"]');
    if (firstVisibleItem) {
        firstVisibleItem.click();
    }
}

/**
 * Xử lý đăng xuất
 */
function handleLogout() {
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(currentAdmin.id, currentAdmin.name, 'logout', 'Đăng xuất khỏi hệ thống quản trị');
    }
    
    // Xóa thông tin đăng nhập
    currentAdmin = null;
    localStorage.removeItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_ADMIN);
    
    // Hiển thị form đăng nhập
    showLoginForm();
    
    // Thông báo đăng xuất thành công
    SharedUtils.showToast('Đã đăng xuất thành công', 'info');
}

/**
 * Hiển thị form đăng nhập
 */
function showLoginForm() {
    loginSection.style.display = 'flex';
    adminDashboard.style.display = 'none';
}

/**
 * Hiển thị giao diện quản trị
 */
function showDashboard() {
    loginSection.style.display = 'none';
    adminDashboard.style.display = 'flex';
    
    // Cập nhật thông tin người dùng
    document.getElementById('admin-name').textContent = currentAdmin.name;
    document.getElementById('admin-role').textContent = currentAdmin.role.charAt(0).toUpperCase() + currentAdmin.role.slice(1);
    
    // Hiển thị dashboard ban đầu
    loadDashboardData();
}

/**
 * Tải dữ liệu cho từng phần
 * @param {string} sectionId - ID của phần cần tải
 */
function loadSectionData(sectionId) {
    // Ẩn tất cả các phần
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Hiển thị phần được chọn
    const selectedSection = document.getElementById(sectionId);
    if (selectedSection) {
        selectedSection.classList.add('active');
    }
    
    // Cập nhật tiêu đề
    sectionTitle.textContent = document.querySelector(`.sidebar-nav li[data-section="${sectionId}"] a`).textContent.trim();
    
    // Tải dữ liệu cho từng phần
    switch (sectionId) {
        case 'dashboard-section':
            loadDashboardData();
            break;
        case 'products-section':
            displayProducts();
            break;
        case 'orders-section':
            displayOrders();
            break;
        case 'promos-section':
            displayPromos();
            break;
        case 'users-section':
            displayUsers();
            break;
        case 'inventory-section':
            displayInventory();
            break;
        case 'admin-accounts-section':
            displayAdminAccounts();
            break;
        case 'settings-section':
            loadStoreSettings();
            break;
        case 'logs-section':
            displayActivityLogs();
            break;
    }
}

/**
 * Tải dữ liệu cho dashboard
 */
function loadDashboardData() {
    // Lấy dữ liệu từ localStorage
    loadData();
    
    try {
        // Cập nhật số liệu thống kê
        updateStatistics();
        
        // Cập nhật biểu đồ
        drawCharts();
        
        // Hiển thị đơn hàng gần đây
        displayRecentOrders();
        
        // Hiển thị sản phẩm bán chạy
        displayTopProducts();
    } catch (error) {
        console.error("Lỗi khi tải dữ liệu dashboard:", error);
        SharedUtils.showToast("Có lỗi khi tải dữ liệu tổng quan", "error");
    }
}

/**
 * Cập nhật số liệu thống kê
 */
function updateStatistics() {
    // Số lượng đơn hàng
    document.getElementById('total-orders').textContent = orders.length;
    
    // Tổng doanh thu
    const revenue = calculateRevenue();
    document.getElementById('total-revenue').textContent = SharedUtils.formatCurrency(revenue.total);
    
    // Số lượng sản phẩm
    document.getElementById('total-products').textContent = products.length;
    
    // Số lượng khách hàng
    document.getElementById('total-customers').textContent = users.length;
    
    // Doanh thu hôm nay
    document.getElementById('today-revenue').textContent = SharedUtils.formatCurrency(revenue.today);
    
    // Doanh thu tháng này
    document.getElementById('month-revenue').textContent = SharedUtils.formatCurrency(revenue.thisMonth);
}

/**
 * Tính doanh thu
 * @returns {Object} - Dữ liệu doanh thu
 */
function calculateRevenue() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    
    let total = 0;
    let todayRevenue = 0;
    let thisMonthRevenue = 0;
    let lastMonthRevenue = 0;
    
    // Duyệt qua tất cả đơn hàng
    orders.forEach(order => {
        if (order.status === 'completed' || order.status === 'shipping') {
            // Tính tổng doanh thu
            total += order.total;
            
            // Chuyển đổi ngày string sang Date object
            try {
                const orderDateParts = order.date.split('/');
                if (orderDateParts.length === 3) {
                    const orderDate = new Date(
                        parseInt(orderDateParts[2]), // năm
                        parseInt(orderDateParts[1]) - 1, // tháng (0-11)
                        parseInt(orderDateParts[0]) // ngày
                    ).getTime();
                    
                    // Doanh thu hôm nay
                    if (orderDate >= today) {
                        todayRevenue += order.total;
                    }
                    
                    // Doanh thu tháng này
                    if (orderDate >= thisMonth) {
                        thisMonthRevenue += order.total;
                    }
                    
                    // Doanh thu tháng trước
                    if (orderDate >= lastMonth && orderDate < thisMonth) {
                        lastMonthRevenue += order.total;
                    }
                }
            } catch (error) {
                console.error("Lỗi khi xử lý ngày tháng của đơn hàng:", order.id, error);
            }
        }
    });
    
    return {
        total,
        today: todayRevenue,
        thisMonth: thisMonthRevenue,
        lastMonth: lastMonthRevenue,
        
        // Tính tăng trưởng
        growth: lastMonthRevenue > 0 
            ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(2) 
            : 100
    };
}

/**
 * Vẽ biểu đồ
 */
function drawCharts() {
    // Mô phỏng vẽ biểu đồ, trong thực tế sẽ sử dụng thư viện như Chart.js
    console.log('Vẽ biểu đồ - chức năng giả lập');
    
    // Hiển thị thông báo
    const chartElements = document.querySelectorAll('.chart-container');
    chartElements.forEach(chart => {
        chart.innerHTML = `
            <div class="chart-placeholder">
                <i class="fas fa-chart-bar"></i>
                <p>Biểu đồ đang được tải...</p>
            </div>
        `;
    });
}

/**
 * Hiển thị đơn hàng gần đây
 */
function displayRecentOrders() {
    const tableBody = document.getElementById('recent-orders-table');
    
    // Xóa nội dung hiện tại
    if (tableBody) {
        tableBody.innerHTML = '';
        
        if (orders.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="5" class="text-center">Chưa có đơn hàng nào.</td>';
            tableBody.appendChild(row);
            return;
        }
        
        // Sắp xếp đơn hàng theo thời gian (mới nhất trước)
        const sortedOrders = [...orders].sort((a, b) => {
            try {
                const dateA = a.date.split('/').reverse().join('');
                const dateB = b.date.split('/').reverse().join('');
                return dateB.localeCompare(dateA);
            } catch (error) {
                console.error("Lỗi khi sắp xếp đơn hàng theo ngày:", error);
                return 0;
            }
        });
        
        // Lấy 5 đơn hàng gần nhất
        const recentOrders = sortedOrders.slice(0, 5);
        
        // Map trạng thái từ tiếng Anh sang tiếng Việt
        const statusMap = {
            'new': 'Mới',
            'processing': 'Đang xử lý',
            'shipping': 'Đang giao',
            'completed': 'Đã giao',
            'canceled': 'Đã hủy'
        };
        
        // Hiển thị từng đơn hàng
        recentOrders.forEach(order => {
            const row = document.createElement('tr');
            
            const statusText = statusMap[order.status] || order.status;
            const statusClass = `status-${order.status}`;
            
            row.innerHTML = `
                <td>${order.id}</td>
                <td>${order.customer.name}</td>
                <td>${SharedUtils.formatCurrency(order.total)}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td>${order.date}</td>
            `;
            
            tableBody.appendChild(row);
        });
    }
}

/**
 * Hiển thị sản phẩm bán chạy
 */
function displayTopProducts() {
    const tableBody = document.getElementById('top-products-table');
    
    // Xóa nội dung hiện tại
    if (tableBody) {
        tableBody.innerHTML = '';
        
        if (orders.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="3" class="text-center">Chưa có dữ liệu bán hàng.</td>';
            tableBody.appendChild(row);
            return;
        }
        
        // Tạo bản đồ đếm số lượng bán của từng sản phẩm
        const productSales = {};
        
        // Duyệt qua tất cả đơn hàng đã hoàn thành
        orders.forEach(order => {
            if (order.status === 'completed' || order.status === 'shipping') {
                order.items.forEach(item => {
                    if (!productSales[item.id]) {
                        productSales[item.id] = {
                            id: item.id,
                            name: item.name,
                            image: item.image,
                            price: item.price,
                            sold: 0,
                            revenue: 0
                        };
                    }
                    
                    productSales[item.id].sold += item.quantity;
                    productSales[item.id].revenue += item.price * item.quantity;
                });
            }
        });
        
        // Chuyển đổi sang mảng và sắp xếp theo số lượng bán
        const topProducts = Object.values(productSales)
            .sort((a, b) => b.sold - a.sold)
            .slice(0, 5);
        
        if (topProducts.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="3" class="text-center">Chưa có dữ liệu bán hàng.</td>';
            tableBody.appendChild(row);
            return;
        }
        
        // Hiển thị từng sản phẩm
        topProducts.forEach(product => {
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td>
                    <div class="product-info">
                        <div class="product-image">
                            <img src="${product.image}" alt="${product.name}">
                        </div>
                        <div class="product-name">${product.name}</div>
                    </div>
                </td>
                <td>${product.sold}</td>
                <td>${SharedUtils.formatCurrency(product.revenue)}</td>
            `;
            
            tableBody.appendChild(row);
        });
    }
}

/**
 * Xuất báo cáo
 */
function exportReport() {
    try {
        // Lấy dữ liệu
        const revenueData = calculateRevenue();
        const productsData = products.map(p => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            price: p.price,
            quantity: p.quantity
        }));
        const ordersData = orders.map(o => ({
            id: o.id,
            customer: o.customer.name,
            email: o.customer.email,
            total: o.total,
            status: o.status,
            date: o.date
        }));
        const usersData = users.map(u => ({
            name: u.name,
            email: u.email,
            orders: u.orders || 0,
            totalSpent: u.totalSpent || 0
        }));
        
        // Tạo đối tượng báo cáo
        const report = {
            generatedAt: new Date().toISOString(),
            generatedBy: currentAdmin ? currentAdmin.name : 'Unknown',
            revenue: revenueData,
            products: productsData,
            orders: ordersData,
            users: usersData,
            summary: {
                totalProducts: products.length,
                totalOrders: orders.length,
                totalUsers: users.length,
                totalRevenue: revenueData.total
            }
        };
        
        // Chuyển đổi thành chuỗi JSON
        const reportJson = JSON.stringify(report, null, 2);
        
        // Tạo URL cho file JSON
        const blob = new Blob([reportJson], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        // Tạo liên kết tải xuống
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `laptop-store-report-${new Date().toISOString().split('T')[0]}.json`;
        
        // Thêm vào trang và nhấp vào liên kết
        document.body.appendChild(a);
        a.click();
        
        // Dọn dẹp
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        // Ghi log hoạt động
        if (currentAdmin) {
            SharedUtils.logActivity(
                currentAdmin.id,
                currentAdmin.name,
                'export_report',
                'Xuất báo cáo dữ liệu cửa hàng'
            );
        }
        
        // Thông báo thành công
        SharedUtils.showToast('Đã xuất báo cáo thành công!', 'success');
    } catch (error) {
        // Thông báo lỗi
        SharedUtils.showToast(`Lỗi khi xuất báo cáo: ${error.message}`, 'error');
    }
}

/**
 * Hiển thị danh sách sản phẩm
 * @param {Array} productsToDisplay - Danh sách sản phẩm cần hiển thị (mặc định: tất cả sản phẩm)
 */
function displayProducts(productsToDisplay = products) {
    const tableBody = document.getElementById('products-table-body');
    tableBody.innerHTML = '';
    
    // Cập nhật danh sách thương hiệu cho bộ lọc
    updateBrandFilter(products);
    
    // Hiển thị từng sản phẩm
    productsToDisplay.forEach(product => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${product.id}</td>
            <td><img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover;"></td>
            <td>${product.name}</td>
            <td>${product.brand}</td>
            <td>${SharedUtils.formatCurrency(product.price)}</td>
            <td>${product.quantity || 0}</td>
            <td>
                <div class="table-actions">
                    <button class="edit" data-id="${product.id}" title="Chỉnh sửa">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="view" data-id="${product.id}" title="Xem chi tiết">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="delete" data-id="${product.id}" title="Xóa">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Thêm sự kiện cho các nút
    addProductButtonEvents();
}

/**
 * Cập nhật bộ lọc thương hiệu
 * @param {Array} products - Danh sách sản phẩm
 */
function updateBrandFilter(products) {
    const brandFilter = document.getElementById('product-brand-filter');
    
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
 * Thêm sự kiện cho các nút trong bảng sản phẩm
 */
function addProductButtonEvents() {
    // Sự kiện cho nút chỉnh sửa
    document.querySelectorAll('#products-table-body .edit').forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.getAttribute('data-id');
            editProduct(productId);
        });
    });
    
    // Sự kiện cho nút xem chi tiết
    document.querySelectorAll('#products-table-body .view').forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.getAttribute('data-id');
            viewProductDetails(productId);
        });
    });
    
    // Sự kiện cho nút xóa
    document.querySelectorAll('#products-table-body .delete').forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.getAttribute('data-id');
            showConfirmModal('Bạn có chắc chắn muốn xóa sản phẩm này?', deleteProduct, productId);
        });
    });
}

/**
 * Tìm kiếm sản phẩm
 */
function searchProducts() {
    const searchTerm = document.getElementById('product-search').value.trim().toLowerCase();
    const brandFilter = document.getElementById('product-brand-filter').value;
    const priceFilter = document.getElementById('product-price-filter').value;
    
    // Lọc sản phẩm
    const filteredProducts = products.filter(product => {
        // Lọc theo từ khóa tìm kiếm
        if (searchTerm && !product.name.toLowerCase().includes(searchTerm) && 
            !product.brand.toLowerCase().includes(searchTerm) && 
            !product.id.toLowerCase().includes(searchTerm)) {
            return false;
        }
        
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
        
        return true;
    });
    
    // Hiển thị sản phẩm đã lọc
    displayProducts(filteredProducts);
}

/**
 * Chỉnh sửa sản phẩm
 * @param {string} productId - ID của sản phẩm
 */
function editProduct(productId) {
    // Tìm sản phẩm theo ID
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        SharedUtils.showToast('Không tìm thấy sản phẩm!', 'error');
        return;
    }
    
    // Cập nhật tiêu đề modal
    document.getElementById('product-form-title').textContent = 'Chỉnh sửa sản phẩm';
    
    // Điền thông tin sản phẩm vào form
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-brand').value = product.brand;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-image').value = product.image;
    document.getElementById('product-quantity').value = product.quantity || 0;
    document.getElementById('product-description').value = product.description || '';
    
    // Hiển thị ảnh xem trước
    const previewImg = document.getElementById('preview-image');
    if (previewImg && product.image) {
        previewImg.src = product.image;
        previewImg.style.display = 'block';
    } else if (previewImg) {
        previewImg.style.display = 'none';
    }
    
    // Điền thông số kỹ thuật
    if (product.specs) {
        document.getElementById('product-cpu').value = product.specs.cpu || '';
        document.getElementById('product-ram').value = product.specs.ram || '';
        document.getElementById('product-storage').value = product.specs.storage || '';
        document.getElementById('product-display').value = product.specs.display || '';
        document.getElementById('product-gpu').value = product.specs.gpu || '';
        document.getElementById('product-os').value = product.specs.os || '';
        document.getElementById('product-weight').value = product.specs.weight || '';
        document.getElementById('product-battery').value = product.specs.battery || '';
    }
    
    // Hiển thị modal
    openModal('product-form-modal');
}

/**
 * Xem chi tiết sản phẩm
 * @param {string} productId - ID của sản phẩm
 */
function viewProductDetails(productId) {
    // Tìm sản phẩm theo ID
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        SharedUtils.showToast('Không tìm thấy sản phẩm!', 'error');
        return;
    }
    
    // Chuyển đến trang chi tiết sản phẩm
    // Mở trang chi tiết sản phẩm trong tab mới
    window.open(`index.html?product=${product.id}`, '_blank');
}

/**
 * Đặt lại form sản phẩm
 */
function resetProductForm() {
    // Reset form fields
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';
    document.getElementById('product-quantity').value = 10;
    
    // Reset preview image
    const previewImg = document.getElementById('preview-image');
    if (previewImg) {
        previewImg.src = '';
        previewImg.style.display = 'none';
    }
    
    // Reset file input
    const fileInput = document.getElementById('product-image-file');
    if (fileInput) {
        fileInput.value = '';
    }
}

/**
 * Lưu sản phẩm
 */
function saveProduct() {
    // Lấy thông tin từ form
    const productId = document.getElementById('product-id').value;
    const name = document.getElementById('product-name').value.trim();
    const brand = document.getElementById('product-brand').value.trim();
    const price = parseFloat(document.getElementById('product-price').value);
    const image = document.getElementById('product-image').value.trim();
    const quantity = parseInt(document.getElementById('product-quantity').value);
    const description = document.getElementById('product-description').value.trim();
    
    // Lấy thông số kỹ thuật
    const specs = {
        cpu: document.getElementById('product-cpu').value.trim(),
        ram: document.getElementById('product-ram').value.trim(),
        storage: document.getElementById('product-storage').value.trim(),
        display: document.getElementById('product-display').value.trim(),
        gpu: document.getElementById('product-gpu').value.trim(),
        os: document.getElementById('product-os').value.trim(),
        weight: document.getElementById('product-weight').value.trim(),
        battery: document.getElementById('product-battery').value.trim()
    };
    
    // Kiểm tra thông tin
    if (!name || !brand || isNaN(price) || !image) {
        SharedUtils.showToast('Vui lòng điền đầy đủ các trường bắt buộc: Tên, Hãng, Giá và Hình ảnh', 'error');
        return;
    }
    
    try {
        // Lấy dữ liệu sản phẩm
        loadData();
        
        let product;
        
        if (productId) {
            // Cập nhật sản phẩm hiện có
            product = products.find(p => p.id === productId);
            if (product) {
                product.name = name;
                product.brand = brand;
                product.price = price;
                product.image = image;
                product.quantity = quantity;
                product.description = description;
                product.specs = specs;
                
                SharedUtils.showToast('Đã cập nhật sản phẩm thành công!', 'success');
                
                // Ghi log hoạt động
                if (currentAdmin) {
                    SharedUtils.logActivity(
                        currentAdmin.id,
                        currentAdmin.name,
                        'update_product',
                        `Cập nhật sản phẩm: ${name} (${productId})`
                    );
                }
            }
        } else {
            // Thêm sản phẩm mới
            product = {
                id: 'p' + Date.now().toString().slice(-6),
                name,
                brand,
                price,
                image,
                quantity,
                description,
                specs
            };
            
            products.push(product);
            
            SharedUtils.showToast('Đã thêm sản phẩm mới thành công!', 'success');
            
            // Ghi log hoạt động
            if (currentAdmin) {
                SharedUtils.logActivity(
                    currentAdmin.id,
                    currentAdmin.name,
                    'add_product',
                    `Thêm sản phẩm mới: ${name} (${product.id})`
                );
            }
        }
        
        // Lưu vào localStorage sử dụng SharedUtils
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, products);
        
        // Đóng modal
        closeModal('product-form-modal');
        
        // Thông báo thay đổi dữ liệu sản phẩm
        SharedUtils.notifyDataChange('product');
        
        // Cập nhật hiển thị
        displayProducts();
    } catch (error) {
        SharedUtils.showToast('Đã xảy ra lỗi khi lưu sản phẩm', 'error');
        console.error('Lỗi khi lưu sản phẩm:', error);
    }
    
    // Đã chuyển sang sử dụng showToast trong hàm saveProduct()
}

// Gửi sự kiện thông báo có sự thay đổi trong dữ liệu sản phẩm
function sendProductUpdateEvent() {
    console.log('Gửi thông báo cập nhật dữ liệu sản phẩm');
    SharedUtils.notifyDataChange('product');
}

// Gửi sự kiện thông báo có sự thay đổi trong dữ liệu khuyến mãi
function sendPromoUpdateEvent() {
    console.log('Gửi thông báo cập nhật dữ liệu mã giảm giá');
    SharedUtils.notifyDataChange('promo');
}

// Gửi sự kiện thông báo có sự thay đổi trong dữ liệu đơn hàng
function sendOrderUpdateEvent() {
    console.log('Gửi thông báo cập nhật dữ liệu đơn hàng');
    SharedUtils.notifyDataChange('order');
}

/**
 * Hiển thị danh sách đơn hàng
 * @param {Array} ordersToDisplay - Danh sách đơn hàng cần hiển thị (mặc định: tất cả đơn hàng)
 */
function displayOrders(ordersToDisplay = orders) {
    const tableBody = document.getElementById('orders-table-body');
    tableBody.innerHTML = '';
    
    // Map trạng thái từ tiếng Anh sang tiếng Việt
    const statusMap = {
        'new': 'Mới',
        'processing': 'Đang xử lý',
        'shipping': 'Đang giao',
        'completed': 'Đã giao',
        'canceled': 'Đã hủy'
    };
    
    // Hiển thị từng đơn hàng
    ordersToDisplay.forEach(order => {
        const row = document.createElement('tr');
        
        const statusText = statusMap[order.status] || order.status;
        const statusClass = `status-${order.status}`;
        
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customer.name}</td>
            <td>${order.customer.email}</td>
            <td>${SharedUtils.formatCurrency(order.total)}</td>
            <td><span class="status ${statusClass}">${statusText}</span></td>
            <td>${order.date}</td>
            <td>
                <div class="table-actions">
                    <button class="view" data-id="${order.id}" title="Xem chi tiết">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="delete" data-id="${order.id}" title="Xóa">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Thêm sự kiện cho các nút
    addOrderButtonEvents();
}

/**
 * Thêm sự kiện cho các nút trong bảng đơn hàng
 */
function addOrderButtonEvents() {
    // Sự kiện cho nút xem chi tiết
    document.querySelectorAll('#orders-table-body .view').forEach(button => {
        button.addEventListener('click', () => {
            const orderId = button.getAttribute('data-id');
            viewOrderDetails(orderId);
        });
    });
    
    // Sự kiện cho nút xóa
    document.querySelectorAll('#orders-table-body .delete').forEach(button => {
        button.addEventListener('click', () => {
            const orderId = button.getAttribute('data-id');
            showConfirmModal('Bạn có chắc chắn muốn xóa đơn hàng này?', deleteOrder, orderId);
        });
    });
}

/**
 * Tìm kiếm đơn hàng
 */
function searchOrders() {
    const searchTerm = document.getElementById('order-search').value.trim().toLowerCase();
    const statusFilter = document.getElementById('order-status-filter').value;
    
    // Lấy bộ lọc thời gian
    let timeFilter;
    try {
        timeFilter = document.getElementById('order-time-filter').value;
    } catch(error) {
        console.error('Lỗi: Không thể tìm thấy phần tử lọc thời gian', error);
        SharedUtils.showToast('Lỗi: Không thể tìm thấy phần tử lọc thời gian', 'error');
        return;
    }
    
    // Lọc đơn hàng
    const filteredOrders = orders.filter(order => {
        // Lọc theo từ khóa tìm kiếm
        if (searchTerm && 
            !order.id.toLowerCase().includes(searchTerm) && 
            !order.customer.name.toLowerCase().includes(searchTerm) && 
            !order.customer.email.toLowerCase().includes(searchTerm)) {
            return false;
        }
        
        // Lọc theo trạng thái
        if (statusFilter && order.status !== statusFilter) {
            return false;
        }
        
        // Lọc theo thời gian
        if (timeFilter) {
            const orderDate = new Date(order.date.split('/').reverse().join('-'));
            const now = new Date();
            
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            
            // Đầu tuần (Thứ 2)
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
            
            // Đầu tháng
            const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
            
            switch (timeFilter) {
                case 'today':
                    if (orderDate < today || orderDate >= new Date(today.getTime() + 24 * 60 * 60 * 1000)) {
                        return false;
                    }
                    break;
                case 'week':
                    if (orderDate < weekStart) {
                        return false;
                    }
                    break;
                case 'month':
                    if (orderDate < monthStart) {
                        return false;
                    }
                    break;
            }
        }
        
        return true;
    });
    
    // Hiển thị đơn hàng đã lọc
    displayOrders(filteredOrders);
}

/**
 * Xem chi tiết đơn hàng
 * @param {string} orderId - ID của đơn hàng
 */
function viewOrderDetails(orderId) {
    // Tìm đơn hàng theo ID
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
        SharedUtils.showToast('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    // Lưu ID đơn hàng hiện tại
    currentItemId = orderId;
    
    // Điền thông tin đơn hàng vào modal
    document.getElementById('order-id').textContent = order.id;
    document.getElementById('customer-name-info').textContent = order.customer.name;
    document.getElementById('customer-email-info').textContent = order.customer.email;
    document.getElementById('customer-phone-info').textContent = order.customer.phone || 'N/A';
    document.getElementById('customer-address-info').textContent = order.customer.address || 'N/A';
    
    // Thiết lập trạng thái đơn hàng
    document.getElementById('order-status').value = order.status;
    
    // Hiển thị danh sách sản phẩm
    const orderItemsBody = document.getElementById('order-items-body');
    orderItemsBody.innerHTML = '';
    
    let subtotal = 0;
    
    order.items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div style="display: flex; align-items: center;">
                    <img src="${item.image}" alt="${item.name}" style="width: 40px; height: 40px; object-fit: cover; margin-right: 10px;">
                    <span>${item.name}</span>
                </div>
            </td>
            <td>${SharedUtils.formatCurrency(item.price)}</td>
            <td>${item.quantity}</td>
            <td>${SharedUtils.formatCurrency(itemTotal)}</td>
        `;
        
        orderItemsBody.appendChild(row);
    });
    
    // Cập nhật tổng tiền
    document.getElementById('order-subtotal').textContent = SharedUtils.formatCurrency(subtotal);
    document.getElementById('order-discount').textContent = SharedUtils.formatCurrency(order.discount || 0);
    document.getElementById('order-shipping').textContent = SharedUtils.formatCurrency(order.shippingFee || 30000);
    document.getElementById('order-total').textContent = SharedUtils.formatCurrency(order.total);
    
    // Hiển thị modal
    openModal('order-detail-modal');
    
    // Thêm sự kiện cho nút in đơn hàng
    document.getElementById('print-order').addEventListener('click', () => printOrder(orderId));
    
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(
            currentAdmin.id,
            currentAdmin.name,
            'view_order',
            `Xem chi tiết đơn hàng: ${order.id}`
        );
    }
}

/**
 * Cập nhật trạng thái đơn hàng
 */
function updateOrderStatus() {
    // Lấy ID đơn hàng hiện tại
    const orderId = currentItemId;
    
    if (!orderId) {
        SharedUtils.showToast('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    // Tìm đơn hàng theo ID
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
        SharedUtils.showToast('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    // Lấy trạng thái mới
    const newStatus = document.getElementById('order-status').value;
    
    // Cập nhật trạng thái
    order.status = newStatus;
    
    // Lưu vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ORDERS, orders);
    
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(
            currentAdmin.id,
            currentAdmin.name,
            'update_order_status',
            `Cập nhật trạng thái đơn hàng ${order.id} thành "${newStatus}"`
        );
    }
    
    // Thông báo cập nhật thành công
    SharedUtils.showToast('Đã cập nhật trạng thái đơn hàng!', 'success');
    
    // Cập nhật hiển thị
    displayOrders();
    
    // Đóng modal
    closeModal('order-detail-modal');
    
    // Thông báo thay đổi dữ liệu đơn hàng
    sendOrderUpdateEvent();
}

/**
 * Hiển thị danh sách mã giảm giá
 */
function displayPromos() {
    const tableBody = document.getElementById('promos-table-body');
    tableBody.innerHTML = '';
    
    // Hiển thị từng mã giảm giá
    promos.forEach(promo => {
        const row = document.createElement('tr');
        
        // Xác định trạng thái của mã giảm giá
        let status = 'active';
        let statusText = 'Đang hoạt động';
        
        // Kiểm tra ngày hết hạn
        if (promo.endDate) {
            const now = new Date();
            const endDate = new Date(promo.endDate);
            
            if (endDate < now) {
                status = 'expired';
                statusText = 'Đã hết hạn';
            }
        }
        
        // Kiểm tra trạng thái đã đặt
        if (promo.status === 'inactive') {
            status = 'inactive';
            statusText = 'Đã tắt';
        }
        
        row.innerHTML = `
            <td>${promo.code}</td>
            <td>${promo.type === 'percent' ? `${promo.value}%` : SharedUtils.formatCurrency(promo.value)}</td>
            <td>${promo.type === 'percent' ? 'Phần trăm' : 'Số tiền cố định'}</td>
            <td>${promo.startDate || 'N/A'}</td>
            <td>${promo.endDate || 'N/A'}</td>
            <td><span class="status status-${status}">${statusText}</span></td>
            <td>
                <div class="table-actions">
                    <button class="edit" data-code="${promo.code}" title="Chỉnh sửa">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete" data-code="${promo.code}" title="Xóa">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Thêm sự kiện cho các nút
    addPromoButtonEvents();
}

/**
 * Thêm sự kiện cho các nút trong bảng mã giảm giá
 */
function addPromoButtonEvents() {
    // Sự kiện cho nút chỉnh sửa
    document.querySelectorAll('#promos-table-body .edit').forEach(button => {
        button.addEventListener('click', () => {
            const promoCode = button.getAttribute('data-code');
            editPromo(promoCode);
        });
    });
    
    // Sự kiện cho nút xóa
    document.querySelectorAll('#promos-table-body .delete').forEach(button => {
        button.addEventListener('click', () => {
            const promoCode = button.getAttribute('data-code');
            showConfirmModal('Bạn có chắc chắn muốn xóa mã giảm giá này?', deletePromo, promoCode);
        });
    });
}

/**
 * Chỉnh sửa mã giảm giá
 * @param {string} promoCode - Mã giảm giá
 */
function editPromo(promoCode) {
    // Tìm mã giảm giá theo mã
    const promo = promos.find(p => p.code === promoCode);
    
    if (!promo) {
        SharedUtils.showToast('Không tìm thấy mã giảm giá!', 'error');
        return;
    }
    
    // Cập nhật tiêu đề modal
    document.getElementById('promo-form-title').textContent = 'Chỉnh sửa mã giảm giá';
    
    // Điền thông tin mã giảm giá vào form
    document.getElementById('promo-id').value = promo.code;
    document.getElementById('promo-code').value = promo.code;
    document.getElementById('promo-type').value = promo.type;
    document.getElementById('promo-value').value = promo.value;
    
    if (promo.startDate) {
        document.getElementById('promo-start').value = promo.startDate;
    }
    
    if (promo.endDate) {
        document.getElementById('promo-end').value = promo.endDate;
    }
    
    // Hiển thị modal
    openModal('promo-form-modal');
}

/**
 * Đặt lại form mã giảm giá
 */
function resetPromoForm() {
    document.getElementById('promo-form').reset();
    document.getElementById('promo-id').value = '';
    
    // Thiết lập ngày bắt đầu và kết thúc mặc định
    const now = new Date();
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    
    document.getElementById('promo-start').value = now.toISOString().split('T')[0];
    document.getElementById('promo-end').value = nextMonth.toISOString().split('T')[0];
}

/**
 * Lưu mã giảm giá
 */
function savePromo() {
    // Lấy thông tin từ form
    const existingPromoId = document.getElementById('promo-id').value;
    const code = document.getElementById('promo-code').value.trim();
    const type = document.getElementById('promo-type').value;
    const valueStr = document.getElementById('promo-value').value.trim();
    const startDate = document.getElementById('promo-start').value;
    const endDate = document.getElementById('promo-end').value;
    
    // Kiểm tra thông tin
    if (!code) {
        SharedUtils.showToast('Vui lòng nhập mã giảm giá', 'warning');
        return;
    }
    
    // Chuyển đổi giá trị sang số
    const value = parseFloat(valueStr);
    if (isNaN(value) || value <= 0 || (type === 'percent' && value > 100)) {
        SharedUtils.showToast('Vui lòng nhập giá trị giảm giá hợp lệ. Nếu là phần trăm, giá trị từ 1-100', 'warning');
        return;
    }
    
    // Kiểm tra xem mã giảm giá đã tồn tại chưa (trong trường hợp thêm mới)
    if (!existingPromoId && promos.some(p => p.code === code)) {
        SharedUtils.showToast('Mã giảm giá này đã tồn tại!', 'error');
        return;
    }
    
    try {
        // Lấy dữ liệu mã giảm giá
        loadData();
        
        let promo;
        
        if (existingPromoId) {
            // Cập nhật mã giảm giá hiện có
            promo = promos.find(p => p.code === existingPromoId);
            if (promo) {
                promo.code = code;
                promo.type = type;
                promo.value = value;
                promo.startDate = startDate;
                promo.endDate = endDate;
                promo.status = 'active';
            }
        } else {
            // Thêm mã giảm giá mới
            promo = {
                code,
                type,
                value,
                startDate,
                endDate,
                status: 'active'
            };
            
            promos.push(promo);
        }
        
        // Lưu vào localStorage sử dụng SharedUtils
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.PROMOS, promos);
        
        // Thông báo thay đổi dữ liệu mã giảm giá
        sendPromoUpdateEvent();
        
        // Ghi log hoạt động
        if (currentAdmin) {
            SharedUtils.logActivity(
                currentAdmin.id,
                currentAdmin.name,
                existingPromoId ? 'update_promo' : 'add_promo',
                `${existingPromoId ? 'Cập nhật' : 'Thêm'} mã giảm giá: ${code}`
            );
        }
        
        // Thông báo thành công
        SharedUtils.showToast(`Đã thêm mã giảm giá ${code} thành công!`, 'success');
        
        // Cập nhật hiển thị
        displayPromos();
    } catch (error) {
        SharedUtils.showToast('Đã xảy ra lỗi khi lưu mã giảm giá', 'error');
        console.error('Lỗi khi lưu mã giảm giá:', error);
    }
    
    // Đóng modal
    closeModal('promo-form-modal');
}

/**
 * Hiển thị danh sách người dùng
 * @param {Array} usersToDisplay - Danh sách người dùng cần hiển thị (mặc định: tất cả người dùng)
 */
function displayUsers(usersToDisplay = users) {
    const tableBody = document.getElementById('users-table-body');
    tableBody.innerHTML = '';
    
    if (usersToDisplay.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="5" class="text-center">Chưa có người dùng nào.</td>';
        tableBody.appendChild(row);
        return;
    }
    
    // Hiển thị từng người dùng
    usersToDisplay.forEach(user => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.orders || 0}</td>
            <td>${SharedUtils.formatCurrency(user.totalSpent || 0)}</td>
            <td>
                <div class="table-actions">
                    <button class="view" data-email="${user.email}" title="Xem chi tiết">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Thêm sự kiện cho các nút
    addUserButtonEvents();
}

/**
 * Thêm sự kiện cho các nút trong bảng người dùng
 */
function addUserButtonEvents() {
    // Sự kiện cho nút xem chi tiết
    document.querySelectorAll('#users-table-body .view').forEach(button => {
        button.addEventListener('click', () => {
            const userEmail = button.getAttribute('data-email');
            viewUserDetails(userEmail);
        });
    });
}

/**
 * Tìm kiếm người dùng
 */
function searchUsers() {
    const searchTerm = document.getElementById('user-search').value.trim().toLowerCase();
    
    // Lọc người dùng
    const filteredUsers = users.filter(user => {
        return user.name.toLowerCase().includes(searchTerm) || 
               user.email.toLowerCase().includes(searchTerm);
    });
    
    // Hiển thị người dùng đã lọc
    displayUsers(filteredUsers);
}

/**
 * Xem chi tiết người dùng
 * @param {string} userEmail - Email của người dùng
 */
function viewUserDetails(userEmail) {
    // Tìm người dùng theo email
    const user = users.find(u => u.email === userEmail);
    
    if (!user) {
        SharedUtils.showToast('Không tìm thấy người dùng!', 'error');
        return;
    }
    
    // Điền thông tin người dùng vào modal
    document.getElementById('user-name-info').textContent = user.name;
    document.getElementById('user-email-info').textContent = user.email;
    document.getElementById('user-orders-count').textContent = user.orders || 0;
    document.getElementById('user-total-spent').textContent = SharedUtils.formatCurrency(user.totalSpent || 0);
    
    // Hiển thị đơn hàng của người dùng
    const userOrdersBody = document.getElementById('user-orders-body');
    userOrdersBody.innerHTML = '';
    
    // Lấy đơn hàng của người dùng
    const userOrders = orders.filter(o => o.customer.email === userEmail);
    
    if (userOrders.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="4" class="text-center">Không có đơn hàng nào.</td>';
        userOrdersBody.appendChild(row);
    } else {
        // Map trạng thái từ tiếng Anh sang tiếng Việt
        const statusMap = {
            'new': 'Mới',
            'processing': 'Đang xử lý',
            'shipping': 'Đang giao',
            'completed': 'Đã giao',
            'canceled': 'Đã hủy'
        };
        
        // Hiển thị đơn hàng gần đây (tối đa 5 đơn)
        userOrders.slice(0, 5).forEach(order => {
            const row = document.createElement('tr');
            
            const statusText = statusMap[order.status] || order.status;
            const statusClass = `status-${order.status}`;
            
            row.innerHTML = `
                <td>${order.id}</td>
                <td>${order.date}</td>
                <td>${SharedUtils.formatCurrency(order.total)}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
            `;
            
            userOrdersBody.appendChild(row);
        });
    }
    
    // Hiển thị modal
    openModal('user-detail-modal');
    
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(
            currentAdmin.id,
            currentAdmin.name,
            'view_user',
            `Xem thông tin người dùng: ${user.name} (${user.email})`
        );
    }
}

/**
 * Hiển thị modal xác nhận
 * @param {string} message - Nội dung thông báo
 * @param {Function} action - Hàm sẽ được gọi khi xác nhận
 * @param {string} itemId - ID của mục cần xử lý (sẽ được truyền vào hàm action)
 */
function showConfirmModal(message, action, itemId) {
    document.getElementById('confirm-message').textContent = message;
    confirmAction = () => action(itemId);
    openModal('confirm-modal');
}

/**
 * Xử lý hành động xóa được xác nhận
 * @param {string} itemId - ID của mục cần xóa
 */
function handleDelete() {
    if (typeof confirmAction === 'function') {
        confirmAction();
    }
    closeModal('confirm-modal');
}

/**
 * Xóa sản phẩm
 * @param {string} productId - ID của sản phẩm
 */
function deleteProduct(productId) {
    // Tìm sản phẩm theo ID
    const productIndex = products.findIndex(p => p.id === productId);
    
    if (productIndex === -1) {
        SharedUtils.showToast('Không tìm thấy sản phẩm!', 'error');
        return;
    }
    
    // Lấy tên sản phẩm để thông báo
    const productName = products[productIndex].name;
    
    try {
        // Xóa sản phẩm
        products.splice(productIndex, 1);
        
        // Lưu vào localStorage
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, products);
        
        // Thông báo thay đổi dữ liệu sản phẩm
        sendProductUpdateEvent();
        
        // Cập nhật hiển thị
        displayProducts();
        
        // Ghi log hoạt động
        if (currentAdmin) {
            SharedUtils.logActivity(
                currentAdmin.id,
                currentAdmin.name,
                'delete_product',
                `Xóa sản phẩm: ${productName} (${productId})`
            );
        }
        
        // Thông báo thành công
        SharedUtils.showToast(`Đã xóa sản phẩm "${productName}" thành công!`, 'success');
    } catch (error) {
        SharedUtils.showToast('Đã xảy ra lỗi khi xóa sản phẩm', 'error');
        console.error('Lỗi khi xóa sản phẩm:', error);
    }
}

/**
 * Xóa đơn hàng
 * @param {string} orderId - ID của đơn hàng
 */
function deleteOrder(orderId) {
    // Tìm đơn hàng theo ID
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex === -1) {
        SharedUtils.showToast('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    try {
        // Lấy mã đơn hàng để thông báo
        const orderCode = orders[orderIndex].id;
        
        // Xóa đơn hàng
        orders.splice(orderIndex, 1);
        
        // Lưu vào localStorage
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ORDERS, orders);
        
        // Thông báo thay đổi dữ liệu đơn hàng
        sendOrderUpdateEvent();
        
        // Cập nhật hiển thị
        displayOrders();
        
        // Ghi log hoạt động
        if (currentAdmin) {
            SharedUtils.logActivity(
                currentAdmin.id,
                currentAdmin.name,
                'delete_order',
                `Xóa đơn hàng: ${orderCode}`
            );
        }
        
        // Thông báo thành công
        SharedUtils.showToast(`Đã xóa đơn hàng #${orderCode} thành công!`, 'success');
    } catch (error) {
        SharedUtils.showToast('Đã xảy ra lỗi khi xóa đơn hàng', 'error');
        console.error('Lỗi khi xóa đơn hàng:', error);
    }
}

/**
 * Xóa mã giảm giá
 * @param {string} promoCode - Mã giảm giá
 */
function deletePromo(promoCode) {
    // Tìm mã giảm giá theo mã
    const promoIndex = promos.findIndex(p => p.code === promoCode);
    
    if (promoIndex === -1) {
        SharedUtils.showToast('Không tìm thấy mã giảm giá!', 'error');
        return;
    }
    
    try {
        // Lấy tên mã giảm giá để thông báo
        const promoName = promos[promoIndex].code;
        
        // Xóa mã giảm giá
        promos.splice(promoIndex, 1);
        
        // Lưu vào localStorage
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.PROMOS, promos);
        
        // Thông báo thay đổi dữ liệu mã giảm giá
        sendPromoUpdateEvent();
        
        // Cập nhật hiển thị
        displayPromos();
        
        // Ghi log hoạt động
        if (currentAdmin) {
            SharedUtils.logActivity(
                currentAdmin.id,
                currentAdmin.name,
                'delete_promo',
                `Xóa mã giảm giá: ${promoName}`
            );
        }
        
        // Thông báo thành công
        SharedUtils.showToast(`Đã xóa mã giảm giá "${promoName}" thành công!`, 'success');
    } catch (error) {
        SharedUtils.showToast('Đã xảy ra lỗi khi xóa mã giảm giá', 'error');
        console.error('Lỗi khi xóa mã giảm giá:', error);
    }
}

/**
 * Thiết lập sự kiện đóng modal
 */
function setupModalCloseEvents() {
    // Đóng modal khi click vào nút đóng
    document.querySelectorAll('.modal .close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            const modal = closeBtn.closest('.modal');
            if (modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Đóng modal khi click bên ngoài
    window.addEventListener('click', (e) => {
        document.querySelectorAll('.modal').forEach(modal => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

/**
 * Mở modal
 * @param {string} modalId - ID của modal cần mở
 */
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

/**
 * Đóng modal
 * @param {string} modalId - ID của modal cần đóng
 */
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

/**
 * Hiển thị thông báo toast
 * @param {string} message - Nội dung thông báo
 * @param {string} type - Kiểu thông báo (info, success, warning, error)
 */
function showToast(message, type = 'info') {
    // Gọi hàm showToast từ SharedUtils
    SharedUtils.showToast(message, type);
}

/**
 * In đơn hàng
 * @param {string} orderId - ID của đơn hàng cần in
 */
function printOrder(orderId) {
    // Tìm đơn hàng theo ID
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
        SharedUtils.showToast('Không tìm thấy đơn hàng!', 'error');
        return;
    }
    
    // Tạo nội dung in
    let printContent = `
        <html>
        <head>
            <title>Đơn hàng #${order.id}</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    line-height: 1.5;
                    margin: 0;
                    padding: 20px;
                }
                .invoice-header {
                    text-align: center;
                    margin-bottom: 30px;
                    border-bottom: 1px solid #ddd;
                    padding-bottom: 20px;
                }
                .invoice-title {
                    font-size: 24px;
                    font-weight: bold;
                    margin-bottom: 10px;
                }
                .store-info {
                    margin-bottom: 10px;
                }
                .invoice-date {
                    margin-bottom: 5px;
                }
                .order-id {
                    font-weight: bold;
                }
                .section {
                    margin-bottom: 20px;
                }
                .section-title {
                    font-size: 18px;
                    font-weight: bold;
                    margin-bottom: 10px;
                    border-bottom: 1px solid #eee;
                    padding-bottom: 5px;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
                }
                th, td {
                    border: 1px solid #ddd;
                    padding: 10px;
                    text-align: left;
                }
                th {
                    background-color: #f5f5f5;
                }
                .text-right {
                    text-align: right;
                }
                .total-row {
                    font-weight: bold;
                }
                .footer {
                    margin-top: 30px;
                    text-align: center;
                    font-size: 12px;
                    color: #777;
                }
                .status-label {
                    display: inline-block;
                    padding: 5px 10px;
                    border-radius: 4px;
                    font-weight: bold;
                    text-transform: uppercase;
                    font-size: 12px;
                }
                .status-new, .status-processing {
                    color: #0d6efd;
                    background-color: #cfe2ff;
                }
                .status-shipping {
                    color: #fd7e14;
                    background-color: #fff3cd;
                }
                .status-completed {
                    color: #198754;
                    background-color: #d1e7dd;
                }
                .status-canceled {
                    color: #dc3545;
                    background-color: #f8d7da;
                }
            </style>
        </head>
        <body>
            <div class="invoice-header">
                <div class="invoice-title">HÓA ĐƠN BÁN HÀNG</div>
                <div class="store-info">Laptop Store - Cửa hàng laptop chính hãng</div>
                <div class="store-info">Địa chỉ: 123 Nguyễn Huệ, Quận 1, TP.HCM</div>
                <div class="store-info">Điện thoại: 0123456789 - Email: contact@laptopstore.com</div>
                <div class="invoice-date">Ngày đặt hàng: ${order.date}</div>
                <div class="order-id">Mã đơn hàng: ${order.id}</div>
                <div>Trạng thái: 
                    <span class="status-label status-${order.status}">
                        ${formatOrderStatus(order.status)}
                    </span>
                </div>
            </div>
            
            <div class="section">
                <div class="section-title">THÔNG TIN KHÁCH HÀNG</div>
                <div>Khách hàng: ${order.customer.name}</div>
                <div>Địa chỉ: ${order.customer.address}</div>
                <div>Điện thoại: ${order.customer.phone}</div>
                <div>Email: ${order.customer.email}</div>
                ${order.note ? `<div>Ghi chú: ${order.note}</div>` : ''}
            </div>
            
            <div class="section">
                <div class="section-title">CHI TIẾT ĐƠN HÀNG</div>
                <table>
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Tên sản phẩm</th>
                            <th>Đơn giá</th>
                            <th>Số lượng</th>
                            <th>Thành tiền</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map((item, index) => `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${item.name}</td>
                                <td class="text-right">${SharedUtils.formatCurrency(item.price)}</td>
                                <td class="text-right">${item.quantity}</td>
                                <td class="text-right">${SharedUtils.formatCurrency(item.price * item.quantity)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="section">
                <table>
                    <tr>
                        <td>Tạm tính:</td>
                        <td class="text-right">${SharedUtils.formatCurrency(order.subtotal)}</td>
                    </tr>
                    <tr>
                        <td>Giảm giá:</td>
                        <td class="text-right">${SharedUtils.formatCurrency(order.discount || 0)}</td>
                    </tr>
                    <tr>
                        <td>Phí vận chuyển:</td>
                        <td class="text-right">${SharedUtils.formatCurrency(order.shippingFee || 30000)}</td>
                    </tr>
                    <tr class="total-row">
                        <td>Tổng cộng:</td>
                        <td class="text-right">${SharedUtils.formatCurrency(order.total)}</td>
                    </tr>
                </table>
            </div>
            
            <div class="section">
                <div class="section-title">THÔNG TIN THANH TOÁN</div>
                <div>Phương thức thanh toán: ${order.payment === 'cod' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản ngân hàng'}</div>
            </div>
            
            <div class="footer">
                <p>Cảm ơn quý khách đã mua hàng tại Laptop Store!</p>
                <p>Mọi thắc mắc về đơn hàng vui lòng liên hệ hotline: 0123456789</p>
            </div>
        </body>
        </html>
    `;
    
    // Mở cửa sổ in mới
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Chờ tải xong nội dung
    printWindow.onload = function() {
        printWindow.print();
        // Cửa sổ in sẽ tự đóng sau khi in xong trong một số trình duyệt
        // Nếu không, người dùng có thể tự đóng
    };
    
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(
            currentAdmin.id,
            currentAdmin.name,
            'print_order',
            `In đơn hàng: ${order.id}`
        );
    }
    
    SharedUtils.showToast('Đang chuẩn bị trang in...', 'info');
}

/**
 * Định dạng trạng thái đơn hàng
 * @param {string} status - Trạng thái đơn hàng
 * @returns {string} - Trạng thái đã định dạng
 */
function formatOrderStatus(status) {
    switch(status) {
        case 'new': return 'Mới';
        case 'processing': return 'Đang xử lý';
        case 'shipping': return 'Đang giao';
        case 'completed': return 'Đã giao';
        case 'canceled': return 'Đã hủy';
        default: return status;
    }
}

/**
 * Các hàm bổ sung cần triển khai
 */

/**
 * Hiển thị đơn hàng gần đây
 */
function displayRecentOrders() {
    const recentOrdersBody = document.getElementById('recent-orders-body');
    recentOrdersBody.innerHTML = '';
    
    // Sắp xếp đơn hàng theo ngày giảm dần
    const sortedOrders = [...orders].sort((a, b) => {
        const dateA = new Date(a.date.split('/').reverse().join('-'));
        const dateB = new Date(b.date.split('/').reverse().join('-'));
        return dateB - dateA;
    });
    
    // Lấy 5 đơn hàng gần nhất
    const recentOrders = sortedOrders.slice(0, 5);
    
    if (recentOrders.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="5" class="text-center">Chưa có đơn hàng nào.</td>';
        recentOrdersBody.appendChild(row);
        return;
    }
    
    // Map trạng thái từ tiếng Anh sang tiếng Việt
    const statusMap = {
        'new': 'Mới',
        'processing': 'Đang xử lý',
        'shipping': 'Đang giao',
        'completed': 'Đã giao',
        'canceled': 'Đã hủy'
    };
    
    // Hiển thị từng đơn hàng
    recentOrders.forEach(order => {
        const row = document.createElement('tr');
        
        const statusText = statusMap[order.status] || order.status;
        const statusClass = `status-${order.status}`;
        
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customer.name}</td>
            <td>${SharedUtils.formatCurrency(order.total)}</td>
            <td><span class="status ${statusClass}">${statusText}</span></td>
            <td>${order.date}</td>
        `;
        
        recentOrdersBody.appendChild(row);
    });
}

/**
 * Hiển thị sản phẩm bán chạy
 */
function displayTopProducts() {
    const topProductsBody = document.getElementById('top-products-body');
    topProductsBody.innerHTML = '';
    
    // Tạo map của số lượng đã bán cho mỗi sản phẩm
    const productSalesMap = new Map();
    
    // Duyệt qua tất cả đơn hàng để tính số lượng đã bán
    orders.forEach(order => {
        order.items.forEach(item => {
            const currentCount = productSalesMap.get(item.id) || 0;
            productSalesMap.set(item.id, currentCount + item.quantity);
        });
    });
    
    // Chuyển đổi map thành mảng
    const productSales = Array.from(productSalesMap.entries()).map(([id, count]) => {
        const product = products.find(p => p.id === id);
        return {
            id,
            name: product ? product.name : 'Sản phẩm không còn tồn tại',
            price: product ? product.price : 0,
            count,
            image: product ? product.image : ''
        };
    });
    
    // Sắp xếp theo số lượng đã bán giảm dần
    productSales.sort((a, b) => b.count - a.count);
    
    // Lấy 5 sản phẩm bán chạy nhất
    const topProducts = productSales.slice(0, 5);
    
    if (topProducts.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="3" class="text-center">Chưa có dữ liệu bán hàng.</td>';
        topProductsBody.appendChild(row);
        return;
    }
    
    // Hiển thị từng sản phẩm
    topProducts.forEach(product => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>
                <div style="display: flex; align-items: center;">
                    <img src="${product.image}" alt="${product.name}" style="width: 40px; height: 40px; object-fit: cover; margin-right: 10px;">
                    <span>${product.name}</span>
                </div>
            </td>
            <td>${SharedUtils.formatCurrency(product.price)}</td>
            <td>${product.count}</td>
        `;
        
        topProductsBody.appendChild(row);
    });
}

/**
 * Cập nhật số liệu thống kê
 */
function updateStatistics() {
    // Tính doanh thu
    const revenueData = calculateRevenue();
    
    // Cập nhật hiển thị
    document.getElementById('total-revenue').textContent = SharedUtils.formatCurrency(revenueData.total);
    document.getElementById('total-orders').textContent = orders.length;
    document.getElementById('total-products').textContent = products.length;
    document.getElementById('total-users').textContent = users.length;
}

/**
 * Tính doanh thu
 * @returns {Object} - Dữ liệu doanh thu
 */
function calculateRevenue() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Đầu tuần (Thứ 2)
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
    
    // Đầu tháng
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    
    let totalRevenue = 0;
    let todayRevenue = 0;
    let weekRevenue = 0;
    let monthRevenue = 0;
    
    // Tính doanh thu
    orders.forEach(order => {
        const orderDate = new Date(order.date.split('/').reverse().join('-'));
        
        // Tổng doanh thu
        totalRevenue += order.total;
        
        // Doanh thu hôm nay
        if (orderDate >= today) {
            todayRevenue += order.total;
        }
        
        // Doanh thu tuần này
        if (orderDate >= weekStart) {
            weekRevenue += order.total;
        }
        
        // Doanh thu tháng này
        if (orderDate >= monthStart) {
            monthRevenue += order.total;
        }
    });
    
    return {
        total: totalRevenue,
        today: todayRevenue,
        week: weekRevenue,
        month: monthRevenue
    };
}

/**
 * Vẽ biểu đồ
 */
function drawCharts() {
    // Đoạn code vẽ biểu đồ sẽ được thêm vào sau
    // Có thể sử dụng thư viện như Chart.js để vẽ biểu đồ
    
    console.log('Đang vẽ biểu đồ...');
}

/**
 * Hiển thị danh sách kho hàng
 */
function displayInventory() {
    const tableBody = document.getElementById('inventory-table-body');
    tableBody.innerHTML = '';
    
    // Hiển thị từng sản phẩm trong kho
    products.forEach(product => {
        const row = document.createElement('tr');
        
        // Xác định trạng thái tồn kho
        let status = 'in';
        let statusText = 'Còn hàng';
        
        if (product.quantity <= 0) {
            status = 'out';
            statusText = 'Hết hàng';
        } else if (product.quantity <= 5) {
            status = 'low';
            statusText = 'Sắp hết';
        }
        
        row.innerHTML = `
            <td>${product.id}</td>
            <td>
                <div style="display: flex; align-items: center;">
                    <img src="${product.image}" alt="${product.name}" style="width: 40px; height: 40px; object-fit: cover; margin-right: 10px;">
                    <span>${product.name}</span>
                </div>
            </td>
            <td>${product.brand}</td>
            <td>${product.quantity || 0}</td>
            <td><span class="inventory-status inventory-${status}">${statusText}</span></td>
            <td>
                <div class="table-actions">
                    <button class="edit" data-id="${product.id}" title="Thêm số lượng">
                        <i class="fas fa-plus-circle"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Thêm sự kiện cho các nút
    document.querySelectorAll('#inventory-table-body .edit').forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.getAttribute('data-id');
            openInventoryForm(productId);
        });
    });
}

/**
 * Mở form cập nhật số lượng
 * @param {string} productId - ID của sản phẩm
 */
function openInventoryForm(productId) {
    // Tìm sản phẩm theo ID
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        SharedUtils.showToast('Không tìm thấy sản phẩm!', 'error');
        return;
    }
    
    // Điền thông tin sản phẩm vào form
    document.getElementById('inventory-product-id').value = product.id;
    document.getElementById('inventory-product-name').textContent = product.name;
    document.getElementById('inventory-current-quantity').textContent = product.quantity || 0;
    document.getElementById('inventory-add-quantity').value = 1;
    document.getElementById('inventory-note').value = '';
    
    // Hiển thị modal
    openModal('inventory-form-modal');
}

/**
 * Cập nhật số lượng sản phẩm
 */
function updateInventory() {
    // Lấy thông tin từ form
    const productId = document.getElementById('inventory-product-id').value;
    const addQuantity = parseInt(document.getElementById('inventory-add-quantity').value);
    const note = document.getElementById('inventory-note').value.trim();
    
    // Tìm sản phẩm theo ID
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        SharedUtils.showToast('Không tìm thấy sản phẩm!', 'error');
        return;
    }
    
    // Kiểm tra thông tin
    if (isNaN(addQuantity) || addQuantity <= 0) {
        SharedUtils.showToast('Vui lòng nhập số lượng hợp lệ!', 'warning');
        return;
    }
    
    // Cập nhật số lượng
    product.quantity = (product.quantity || 0) + addQuantity;
    
    // Lưu vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, products);
    
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(
            currentAdmin.id,
            currentAdmin.name,
            'update_inventory',
            `Thêm ${addQuantity} sản phẩm vào kho: ${product.name} (${product.id})` + (note ? ` - Ghi chú: ${note}` : '')
        );
    }
    
    // Thông báo thành công
    SharedUtils.showToast(`Đã thêm ${addQuantity} sản phẩm vào kho!`, 'success');
    
    // Đóng modal
    closeModal('inventory-form-modal');
    
    // Cập nhật hiển thị
    displayInventory();
    
    // Thông báo thay đổi dữ liệu sản phẩm
    sendProductUpdateEvent();
}

/**
 * Hiển thị danh sách tài khoản quản trị
 */
function displayAdminAccounts() {
    const tableBody = document.getElementById('admin-accounts-table-body');
    tableBody.innerHTML = '';
    
    // Hiển thị từng tài khoản
    adminAccounts.forEach(account => {
        const row = document.createElement('tr');
        
        // Map vai trò từ tiếng Anh sang tiếng Việt
        const roleMap = {
            'admin': 'Quản trị viên',
            'manager': 'Quản lý',
            'staff': 'Nhân viên'
        };
        
        const roleName = roleMap[account.role] || account.role;
        
        // Trạng thái tài khoản
        const isActive = account.status !== 'inactive';
        const statusClass = isActive ? 'account-active' : 'account-inactive';
        const statusText = isActive ? 'Đang hoạt động' : 'Đã khóa';
        
        row.innerHTML = `
            <td>${account.id}</td>
            <td>${account.name}</td>
            <td>${account.username}</td>
            <td>${roleName}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
            <td>
                <div class="table-actions">
                    <button class="edit" data-id="${account.id}" title="Chỉnh sửa">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="toggle-status" data-id="${account.id}" title="${isActive ? 'Khóa' : 'Mở khóa'}">
                        <i class="fas fa-${isActive ? 'lock' : 'unlock'}"></i>
                    </button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Thêm sự kiện cho các nút
    document.querySelectorAll('#admin-accounts-table-body .edit').forEach(button => {
        button.addEventListener('click', () => {
            const accountId = button.getAttribute('data-id');
            editAdminAccount(accountId);
        });
    });
    
    document.querySelectorAll('#admin-accounts-table-body .toggle-status').forEach(button => {
        button.addEventListener('click', () => {
            const accountId = button.getAttribute('data-id');
            toggleAdminStatus(accountId);
        });
    });
}

/**
 * Chỉnh sửa tài khoản quản trị
 * @param {string} accountId - ID của tài khoản
 */
function editAdminAccount(accountId) {
    // Tìm tài khoản theo ID
    const account = adminAccounts.find(a => a.id === accountId);
    
    if (!account) {
        SharedUtils.showToast('Không tìm thấy tài khoản!', 'error');
        return;
    }
    
    // Cập nhật tiêu đề modal
    document.getElementById('admin-account-form-title').textContent = 'Chỉnh sửa tài khoản quản trị';
    
    // Điền thông tin tài khoản vào form
    document.getElementById('admin-account-id').value = account.id;
    document.getElementById('admin-account-name').value = account.name;
    document.getElementById('admin-account-username').value = account.username;
    document.getElementById('admin-account-role').value = account.role;
    
    // Ẩn trường mật khẩu khi chỉnh sửa
    document.getElementById('password-fields').style.display = 'none';
    
    // Thiết lập quyền
    setupPermissionsForRole(account.role);
    
    // Thiết lập các checkbox quyền
    document.querySelectorAll('.permissions-container input[type="checkbox"]').forEach(checkbox => {
        const permValue = checkbox.value;
        checkbox.checked = account.permissions.includes(permValue) || account.permissions.includes('all');
    });
    
    // Hiển thị modal
    openModal('admin-account-form-modal');
}

/**
 * Thiết lập quyền dựa trên vai trò
 * @param {string} role - Vai trò (admin, manager, staff)
 */
function setupPermissionsForRole(role) {
    // Đặt lại tất cả các checkbox
    document.querySelectorAll('.permissions-container input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Thiết lập quyền mặc định dựa trên vai trò
    switch (role) {
        case 'admin':
            // Admin có tất cả quyền
            document.getElementById('perm-all').checked = true;
            break;
        case 'manager':
            // Manager có hầu hết quyền trừ quản lý admin
            document.querySelectorAll('.permissions-container input[type="checkbox"]').forEach(checkbox => {
                if (checkbox.value !== 'all' && checkbox.value !== 'manage_admins') {
                    checkbox.checked = true;
                }
            });
            break;
        case 'staff':
            // Staff chỉ có quyền xem và quản lý đơn hàng cơ bản
            document.getElementById('perm-view-dashboard').checked = true;
            document.getElementById('perm-view-products').checked = true;
            document.getElementById('perm-view-orders').checked = true;
            break;
    }
}

/**
 * Bật/tắt trạng thái tài khoản quản trị
 * @param {string} accountId - ID của tài khoản
 */
function toggleAdminStatus(accountId) {
    // Tìm tài khoản theo ID
    const account = adminAccounts.find(a => a.id === accountId);
    
    if (!account) {
        SharedUtils.showToast('Không tìm thấy tài khoản!', 'error');
        return;
    }
    
    // Không cho phép khóa tài khoản của chính mình
    if (currentAdmin && account.id === currentAdmin.id) {
        SharedUtils.showToast('Không thể khóa tài khoản của chính bạn!', 'warning');
        return;
    }
    
    // Bật/tắt trạng thái
    const isActive = account.status !== 'inactive';
    account.status = isActive ? 'inactive' : 'active';
    
    // Lưu vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, adminAccounts);
    
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(
            currentAdmin.id,
            currentAdmin.name,
            isActive ? 'deactivate_admin' : 'activate_admin',
            `${isActive ? 'Khóa' : 'Mở khóa'} tài khoản quản trị: ${account.name} (${account.id})`
        );
    }
    
    // Thông báo thành công
    SharedUtils.showToast(`Đã ${isActive ? 'khóa' : 'mở khóa'} tài khoản ${account.name}!`, 'success');
    
    // Cập nhật hiển thị
    displayAdminAccounts();
}

/**
 * Lưu tài khoản quản trị
 */
function saveAdminAccount() {
    // Lấy thông tin từ form
    const accountId = document.getElementById('admin-account-id').value;
    const name = document.getElementById('admin-account-name').value.trim();
    const username = document.getElementById('admin-account-username').value.trim();
    const role = document.getElementById('admin-account-role').value;
    
    // Lấy danh sách quyền
    const permissions = [];
    document.querySelectorAll('.permissions-container input[type="checkbox"]:checked').forEach(checkbox => {
        permissions.push(checkbox.value);
    });
    
    // Kiểm tra thông tin cơ bản
    if (!name || !username) {
        SharedUtils.showToast('Vui lòng điền đầy đủ tên hiển thị và tên đăng nhập!', 'warning');
        return;
    }
    
    // Kiểm tra mật khẩu khi thêm mới
    let password = null;
    if (!accountId) {
        password = document.getElementById('admin-account-password').value.trim();
        const confirmPassword = document.getElementById('admin-account-confirm-password').value.trim();
        
        if (!password) {
            SharedUtils.showToast('Vui lòng nhập mật khẩu!', 'warning');
            return;
        }
        
        if (password !== confirmPassword) {
            SharedUtils.showToast('Mật khẩu xác nhận không khớp!', 'warning');
            return;
        }
    }
    
    // Kiểm tra xem username đã tồn tại chưa (khi thêm mới)
    if (!accountId && adminAccounts.some(a => a.username === username)) {
        SharedUtils.showToast('Tên đăng nhập đã tồn tại!', 'warning');
        return;
    }
    
    try {
        let account;
        
        if (accountId) {
            // Cập nhật tài khoản hiện có
            account = adminAccounts.find(a => a.id === accountId);
            if (account) {
                account.name = name;
                account.username = username;
                account.role = role;
                account.permissions = permissions;
                
                SharedUtils.showToast('Đã cập nhật tài khoản quản trị thành công!', 'success');
                
                // Ghi log hoạt động
                if (currentAdmin) {
                    SharedUtils.logActivity(
                        currentAdmin.id,
                        currentAdmin.name,
                        'update_admin',
                        `Cập nhật tài khoản quản trị: ${name} (${accountId})`
                    );
                }
                
                // Nếu cập nhật tài khoản hiện tại, cập nhật thông tin trong localStorage
                if (currentAdmin && currentAdmin.id === accountId) {
                    currentAdmin = account;
                    localStorage.setItem(SharedUtils.STORAGE_KEYS.LOGGED_IN_ADMIN, JSON.stringify(account));
                }
            }
        } else {
            // Thêm tài khoản mới
            account = {
                id: 'admin' + Date.now().toString().slice(-6),
                name,
                username,
                password,
                role,
                permissions,
                status: 'active'
            };
            
            adminAccounts.push(account);
            
            SharedUtils.showToast('Đã thêm tài khoản quản trị mới thành công!', 'success');
            
            // Ghi log hoạt động
            if (currentAdmin) {
                SharedUtils.logActivity(
                    currentAdmin.id,
                    currentAdmin.name,
                    'add_admin',
                    `Thêm tài khoản quản trị mới: ${name} (${account.id})`
                );
            }
        }
        
        // Lưu vào localStorage
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, adminAccounts);
        
        // Đóng modal
        closeModal('admin-account-form-modal');
        
        // Cập nhật hiển thị
        displayAdminAccounts();
    } catch (error) {
        SharedUtils.showToast('Đã xảy ra lỗi khi lưu tài khoản!', 'error');
        console.error('Lỗi khi lưu tài khoản:', error);
    }
}

/**
 * Tải thiết lập cửa hàng
 */
function loadStoreSettings() {
    const settings = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.STORE_SETTINGS, null);
    
    if (!settings) {
        return;
    }
    
    // Điền thông tin vào form
    document.getElementById('store-name').value = settings.store_name || '';
    document.getElementById('store-logo').value = settings.logo_url || '';
    document.getElementById('store-address').value = settings.address || '';
    document.getElementById('store-phone').value = settings.phone || '';
    document.getElementById('store-email').value = settings.email || '';
    document.getElementById('shipping-fee').value = settings.shipping_fee || 30000;
    
    // Thiết lập phương thức thanh toán
    if (settings.payment_methods) {
        document.getElementById('payment-cod').checked = settings.payment_methods.some(p => p.id === 'cod' && p.enabled);
        document.getElementById('payment-bank').checked = settings.payment_methods.some(p => p.id === 'bank' && p.enabled);
    }
}

/**
 * Lưu thiết lập cửa hàng
 */
function saveStoreSettings() {
    // Lấy thông tin từ form
    const storeName = document.getElementById('store-name').value.trim();
    const logoUrl = document.getElementById('store-logo').value.trim();
    const address = document.getElementById('store-address').value.trim();
    const phone = document.getElementById('store-phone').value.trim();
    const email = document.getElementById('store-email').value.trim();
    const shippingFee = parseInt(document.getElementById('shipping-fee').value);
    
    // Lấy phương thức thanh toán
    const paymentMethods = [
        {
            id: 'cod',
            name: 'Thanh toán khi nhận hàng',
            enabled: document.getElementById('payment-cod').checked
        },
        {
            id: 'bank',
            name: 'Chuyển khoản ngân hàng',
            enabled: document.getElementById('payment-bank').checked
        }
    ];
    
    // Tạo đối tượng thiết lập
    const settings = {
        store_name: storeName,
        logo_url: logoUrl,
        address,
        phone,
        email,
        payment_methods: paymentMethods,
        shipping_fee: isNaN(shippingFee) ? 30000 : shippingFee
    };
    
    // Lưu vào localStorage
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.STORE_SETTINGS, settings);
    
    // Ghi log hoạt động
    if (currentAdmin) {
        SharedUtils.logActivity(
            currentAdmin.id,
            currentAdmin.name,
            'update_settings',
            'Cập nhật thiết lập cửa hàng'
        );
    }
    
    // Thông báo thành công
    SharedUtils.showToast('Đã lưu thiết lập cửa hàng thành công!', 'success');
}

/**
 * Hiển thị nhật ký hoạt động
 */
function displayActivityLogs() {
    const logs = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ACTIVITY_LOGS, []);
    const tableBody = document.getElementById('logs-table-body');
    tableBody.innerHTML = '';
    
    // Điền danh sách admin vào bộ lọc
    updateLogUserFilter();
    
    if (logs.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="4" class="text-center">Chưa có nhật ký hoạt động nào.</td>';
        tableBody.appendChild(row);
        return;
    }
    
    // Hiển thị từng log
    logs.forEach(log => {
        const row = document.createElement('tr');
        
        // Chuyển đổi thời gian từ ISO sang định dạng đẹp hơn
        const timestamp = new Date(log.timestamp);
        const formattedTime = `${timestamp.toLocaleDateString('vi-VN')} ${timestamp.toLocaleTimeString('vi-VN')}`;
        
        row.innerHTML = `
            <td>${formattedTime}</td>
            <td>${log.admin_name}</td>
            <td>${formatActionType(log.action)}</td>
            <td>${log.details}</td>
        `;
        
        tableBody.appendChild(row);
    });
    
    // Thêm sự kiện cho các bộ lọc
    document.getElementById('log-search').addEventListener('keyup', filterLogs);
    document.getElementById('log-type-filter').addEventListener('change', filterLogs);
    document.getElementById('log-user-filter').addEventListener('change', filterLogs);
}

/**
 * Cập nhật bộ lọc người dùng trong nhật ký
 */
function updateLogUserFilter() {
    const userFilter = document.getElementById('log-user-filter');
    
    // Xóa các tùy chọn hiện tại (trừ tùy chọn mặc định)
    while (userFilter.options.length > 1) {
        userFilter.remove(1);
    }
    
    // Lấy danh sách các admin duy nhất từ logs
    const logs = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ACTIVITY_LOGS, []);
    const admins = [...new Set(logs.map(log => log.admin_name))];
    
    // Thêm các admin vào bộ lọc
    admins.forEach(admin => {
        const option = document.createElement('option');
        option.value = admin;
        option.textContent = admin;
        userFilter.appendChild(option);
    });
}

/**
 * Lọc nhật ký hoạt động
 */
function filterLogs() {
    const searchTerm = document.getElementById('log-search').value.trim().toLowerCase();
    const typeFilter = document.getElementById('log-type-filter').value;
    const userFilter = document.getElementById('log-user-filter').value;
    
    // Lấy tất cả các log
    const logs = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ACTIVITY_LOGS, []);
    
    // Lọc log
    const filteredLogs = logs.filter(log => {
        // Lọc theo từ khóa tìm kiếm
        if (searchTerm && 
            !log.details.toLowerCase().includes(searchTerm) && 
            !log.action.toLowerCase().includes(searchTerm)) {
            return false;
        }
        
        // Lọc theo loại hành động
        if (typeFilter && !log.action.startsWith(typeFilter)) {
            return false;
        }
        
        // Lọc theo người dùng
        if (userFilter && log.admin_name !== userFilter) {
            return false;
        }
        
        return true;
    });
    
    // Hiển thị log đã lọc
    const tableBody = document.getElementById('logs-table-body');
    tableBody.innerHTML = '';
    
    if (filteredLogs.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="4" class="text-center">Không tìm thấy nhật ký hoạt động nào.</td>';
        tableBody.appendChild(row);
        return;
    }
    
    // Hiển thị từng log
    filteredLogs.forEach(log => {
        const row = document.createElement('tr');
        
        // Chuyển đổi thời gian từ ISO sang định dạng đẹp hơn
        const timestamp = new Date(log.timestamp);
        const formattedTime = `${timestamp.toLocaleDateString('vi-VN')} ${timestamp.toLocaleTimeString('vi-VN')}`;
        
        row.innerHTML = `
            <td>${formattedTime}</td>
            <td>${log.admin_name}</td>
            <td>${formatActionType(log.action)}</td>
            <td>${log.details}</td>
        `;
        
        tableBody.appendChild(row);
    });
}

/**
 * Định dạng loại hành động
 * @param {string} action - Loại hành động
 * @returns {string} - Tên hành động đã định dạng
 */
function formatActionType(action) {
    // Map hành động từ tiếng Anh sang tiếng Việt
    const actionMap = {
        'login': 'Đăng nhập',
        'logout': 'Đăng xuất',
        'add_product': 'Thêm sản phẩm',
        'update_product': 'Cập nhật sản phẩm',
        'delete_product': 'Xóa sản phẩm',
        'view_order': 'Xem đơn hàng',
        'update_order_status': 'Cập nhật trạng thái đơn hàng',
        'delete_order': 'Xóa đơn hàng',
        'add_promo': 'Thêm mã giảm giá',
        'update_promo': 'Cập nhật mã giảm giá',
        'delete_promo': 'Xóa mã giảm giá',
        'view_user': 'Xem thông tin người dùng',
        'update_inventory': 'Cập nhật kho hàng',
        'add_admin': 'Thêm tài khoản quản trị',
        'update_admin': 'Cập nhật tài khoản quản trị',
        'deactivate_admin': 'Khóa tài khoản quản trị',
        'activate_admin': 'Mở khóa tài khoản quản trị',
        'update_settings': 'Cập nhật thiết lập cửa hàng',
        'export_report': 'Xuất báo cáo'
    };
    
    // Tìm hành động trong map
    for (const [key, value] of Object.entries(actionMap)) {
        if (action.startsWith(key)) {
            return value;
        }
    }
    
    // Trả về hành động gốc nếu không tìm thấy
    return action;
}

// Chạy các hàm khởi tạo khi trang được load
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initializeAdminData();
    checkLogin();
    setupEventListeners();
    setupModalCloseEvents();
});