/**
 * Các hàm tiện ích dùng chung cho cả giao diện khách hàng và quản trị
 * Lưu ý: Để tránh xung đột namespace, tất cả các hàm và biến dùng chung
 * đều được đặt trong đối tượng window.SharedUtils
 */

// Khởi tạo namespace SharedUtils
window.SharedUtils = {};

// Các key lưu trữ cho localStorage
window.SharedUtils.STORAGE_KEYS = {
    PRODUCTS: 'products',
    CART: 'cart',
    ORDERS: 'orders',
    USERS: 'users',
    PROMOS: 'promos',
    ADMIN_ACCOUNTS: 'adminAccounts',
    LOGGED_IN_USER: 'loggedInUser',
    LOGGED_IN_ADMIN: 'loggedInAdmin',
    LAST_PRODUCT_UPDATE: 'last_product_update',
    LAST_ORDER_UPDATE: 'last_order_update',
    LAST_PROMO_UPDATE: 'last_promo_update',
    STORE_SETTINGS: 'storeSettings',
    ACTIVITY_LOGS: 'activityLogs'
};

/**
 * Lấy dữ liệu từ localStorage
 * @param {string} key - Tên key để lưu trữ
 * @param {any} defaultValue - Giá trị mặc định nếu không tìm thấy dữ liệu
 * @returns {any} - Dữ liệu đã lưu trữ hoặc giá trị mặc định
 */
window.SharedUtils.getFromStorage = function(key, defaultValue = null) {
    try {
        const stored = localStorage.getItem(key);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (error) {
        console.error(`Lỗi khi lấy dữ liệu từ localStorage với key ${key}:`, error);
    }
    return defaultValue;
};

/**
 * Lưu dữ liệu vào localStorage
 * @param {string} key - Tên key để lưu trữ
 * @param {any} data - Dữ liệu cần lưu trữ
 */
window.SharedUtils.saveToStorage = function(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error(`Lỗi khi lưu dữ liệu vào localStorage với key ${key}:`, error);
    }
};

/**
 * Thông báo sự thay đổi dữ liệu để đồng bộ giữa các trang
 * @param {string} dataType - Loại dữ liệu đã thay đổi (product, order, promo)
 */
window.SharedUtils.notifyDataChange = function(dataType) {
    // Cập nhật thời gian lần cuối cùng thay đổi dữ liệu
    const updateTimeKey = `last_${dataType}_update`;
    localStorage.setItem(updateTimeKey, Date.now().toString());
    
    // Kích hoạt sự kiện storage để các tab khác biết về sự thay đổi
    const event = new StorageEvent('storage', {
        key: updateTimeKey,
        newValue: Date.now().toString(),
        url: window.location.href
    });
    
    // Kích hoạt sự kiện trên window để cho cùng tab
    window.dispatchEvent(event);
};

/**
 * Định dạng số tiền theo định dạng Việt Nam
 * @param {number} amount - Số tiền cần định dạng
 * @returns {string} - Số tiền đã định dạng (vd: 15.000.000₫)
 */
window.SharedUtils.formatCurrency = function(amount) {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
};

/**
 * Lấy ngày hiện tại theo định dạng Việt Nam (DD/MM/YYYY)
 * @returns {string} - Ngày hiện tại theo định dạng Việt Nam
 */
window.SharedUtils.getCurrentDate = function() {
    const now = new Date();
    return now.toLocaleDateString('vi-VN');
};

/**
 * Tạo ID ngẫu nhiên
 * @param {string} prefix - Tiền tố cho ID (mặc định: '')
 * @returns {string} - ID ngẫu nhiên
 */
window.SharedUtils.generateId = function(prefix = '') {
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 10000);
    return `${prefix}${timestamp}${random}`;
};

/**
 * Hiển thị thông báo toast
 * @param {string} message - Nội dung thông báo
 * @param {string} type - Kiểu thông báo (info, success, warning, error)
 */
window.SharedUtils.showToast = function(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    
    // Tạo toast mới
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon tương ứng với loại thông báo
    let icon;
    switch (type) {
        case 'success':
            icon = 'check-circle';
            break;
        case 'warning':
            icon = 'exclamation-triangle';
            break;
        case 'error':
            icon = 'times-circle';
            break;
        default:
            icon = 'info-circle';
    }
    
    // Nội dung HTML của toast
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas fa-${icon}"></i>
        </div>
        <div class="toast-message">${message}</div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
        <div class="toast-progress"></div>
    `;
    
    // Thêm toast vào container
    toastContainer.appendChild(toast);
    
    // Sự kiện khi click vào nút close
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        toast.remove();
    });
    
    // Tự động xóa toast sau 5 giây
    setTimeout(() => {
        toast.remove();
    }, 5000);
};

/**
 * Ghi log hoạt động của người dùng admin
 * @param {string} adminId - ID của admin thực hiện hành động
 * @param {string} adminName - Tên của admin thực hiện hành động
 * @param {string} action - Hành động đã thực hiện
 * @param {string} details - Chi tiết về hành động
 */
window.SharedUtils.logActivity = function(adminId, adminName, action, details) {
    const logs = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ACTIVITY_LOGS, []);
    
    const newLog = {
        id: SharedUtils.generateId('log_'),
        admin_id: adminId,
        admin_name: adminName,
        action: action,
        details: details,
        timestamp: new Date().toISOString()
    };
    
    logs.unshift(newLog); // Thêm vào đầu mảng để dễ dàng lấy log mới nhất
    
    // Giới hạn số lượng log để tránh quá nhiều dữ liệu trong localStorage
    const MAX_LOGS = 1000;
    if (logs.length > MAX_LOGS) {
        logs.length = MAX_LOGS;
    }
    
    SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ACTIVITY_LOGS, logs);
};

/**
 * Kiểm tra quyền hạn của người dùng admin
 * @param {Array} userPermissions - Mảng các quyền của người dùng
 * @param {string} requiredPermission - Quyền cần kiểm tra
 * @returns {boolean} - true nếu người dùng có quyền, false nếu không
 */
window.SharedUtils.checkPermission = function(userPermissions, requiredPermission) {
    // Nếu người dùng có quyền 'all', họ có thể truy cập tất cả chức năng
    if (userPermissions.includes('all')) {
        return true;
    }
    
    // Kiểm tra quyền cụ thể
    return userPermissions.includes(requiredPermission);
};

/**
 * Khởi tạo dữ liệu mẫu cho tài khoản admin
 * Chỉ chạy nếu chưa có dữ liệu admin trong localStorage
 */
window.SharedUtils.initializeAdminAccounts = function() {
    const adminAccounts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, []);
    
    // Chỉ khởi tạo nếu không có dữ liệu
    if (adminAccounts.length === 0) {
        const defaultAdmins = [
            {
                id: 'admin1',
                username: 'admin',
                password: 'admin123',
                name: 'Administrator',
                role: 'admin',
                permissions: ['all'],
                status: 'active'
            },
            {
                id: 'manager1',
                username: 'manager',
                password: 'manager123',
                name: 'Store Manager',
                role: 'manager',
                permissions: [
                    'view_dashboard',
                    'manage_products',
                    'view_products',
                    'manage_orders',
                    'view_orders',
                    'manage_promos',
                    'manage_inventory',
                    'view_logs'
                ],
                status: 'active'
            },
            {
                id: 'staff1',
                username: 'staff',
                password: 'staff123',
                name: 'Sales Staff',
                role: 'staff',
                permissions: [
                    'view_products',
                    'view_orders'
                ],
                status: 'active'
            }
        ];
        
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, defaultAdmins);
        console.log('Đã khởi tạo tài khoản admin mặc định');
    }
};

/**
 * Khởi tạo thiết lập cửa hàng mặc định
 * Chỉ chạy nếu chưa có dữ liệu thiết lập trong localStorage
 */
window.SharedUtils.initializeStoreSettings = function() {
    const storeSettings = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.STORE_SETTINGS, null);
    
    // Chỉ khởi tạo nếu không có dữ liệu
    if (!storeSettings) {
        const defaultSettings = {
            store_name: 'LaptopStore',
            logo_url: 'logo.png',
            address: '123 Đường ABC, Quận 1, TP. HCM',
            phone: '0123456789',
            email: 'contact@laptopstore.com',
            payment_methods: [
                {id: 'cod', name: 'Thanh toán khi nhận hàng', enabled: true},
                {id: 'bank', name: 'Chuyển khoản ngân hàng', enabled: true}
            ],
            shipping_fee: 30000
        };
        
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.STORE_SETTINGS, defaultSettings);
        console.log('Đã khởi tạo thiết lập cửa hàng mặc định');
    }
};

// Khởi tạo dữ liệu mẫu khi script được load
window.SharedUtils.initializeAdminAccounts();
window.SharedUtils.initializeStoreSettings();