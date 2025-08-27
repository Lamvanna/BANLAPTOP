/**
 * File data.js chịu trách nhiệm khởi tạo dữ liệu mẫu cho ứng dụng
 * Sẽ tự động tạo dữ liệu nếu chưa tồn tại trong localStorage
 */

/**
 * Khởi tạo dữ liệu mẫu cho website
 */
function initializeData() {
    // Tạo dữ liệu tài khoản quản trị nếu chưa có
    const adminAccounts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, []);
    if (adminAccounts.length === 0) {
        const sampleAdminAccounts = [
            {
                id: 'admin1',
                username: 'admin',
                password: 'admin123',
                name: 'Quản trị viên',
                role: 'admin',
                permissions: ['all'],
                status: 'active'
            },
            {
                id: 'manager1',
                username: 'manager',
                password: 'manager123',
                name: 'Quản lý cửa hàng',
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
                name: 'Nhân viên bán hàng',
                role: 'staff',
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
            }
        ];
        
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ADMIN_ACCOUNTS, sampleAdminAccounts);
        console.log('Đã khởi tạo dữ liệu tài khoản quản trị mẫu');
    }

    // Tạo dữ liệu sản phẩm mẫu nếu chưa có
    const products = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, []);
    if (products.length === 0) {
        const sampleProducts = [
            {
                id: 'p1',
                name: 'Dell XPS 13',
                brand: 'Dell',
                price: 29990000,
                image: 'https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/xps-13-9320/media-gallery/xs9320t-cnb-00055lf110-sl.psd?fmt=pjpg&pscan=auto&scl=1&wid=3635&hei=2548&qlt=100,0&resMode=sharp2&size=3635,2548',
                quantity: 10,
                description: 'Dell XPS 13 là laptop cao cấp với thiết kế siêu mỏng nhẹ, màn hình InfinityEdge tuyệt đẹp và hiệu suất mạnh mẽ.',
                specs: {
                    cpu: 'Intel Core i7-1260P',
                    ram: '16GB LPDDR5',
                    storage: '512GB SSD',
                    display: '13.4" FHD+ (1920 x 1200) InfinityEdge',
                    gpu: 'Intel Iris Xe Graphics',
                    os: 'Windows 11 Home',
                    weight: '1.27 kg',
                    battery: '52WHr'
                }
            },
            {
                id: 'p2',
                name: 'MacBook Air M2',
                brand: 'Apple',
                price: 32990000,
                image: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/macbook-air-midnight-select-20220606?wid=904&hei=840&fmt=jpeg&qlt=90&.v=1653084303665',
                quantity: 15,
                description: 'MacBook Air với chip M2 mang đến hiệu suất đáng kinh ngạc trong thiết kế siêu mỏng và nhẹ. Thời lượng pin lên đến 18 giờ.',
                specs: {
                    cpu: 'Apple M2 chip',
                    ram: '8GB RAM',
                    storage: '256GB SSD',
                    display: '13.6" Liquid Retina (2560 x 1664)',
                    gpu: 'Apple M2 GPU',
                    os: 'macOS',
                    weight: '1.24 kg',
                    battery: '52.6 WHr'
                }
            },
            {
                id: 'p3',
                name: 'Lenovo ThinkPad X1 Carbon Gen 10',
                brand: 'Lenovo',
                price: 36990000,
                image: 'https://p1-ofp.static.pub/medias/bWFzdGVyfHJvb3R8MzI3NjM2fGltYWdlL3BuZ3xoZWQvaDIwLzEzMzEyNDI1MTIzODcwLnBuZ3wxZmM2ZTJkMzI5ZWU4MWY1N2RiMGQzYzY4Y2IzYTRlYjU1MmE3NDBmY2M3MWFjNzJmZWMzMTU1N2Q0OWM2OGJm/lenovo-laptops-thinkpad-x1-carbon-gen-10-14-intel-hero.png',
                quantity: 8,
                description: 'ThinkPad X1 Carbon Gen 10 là laptop cao cấp dành cho doanh nhân với độ bền đạt chuẩn quân đội, bảo mật tối tân và hiệu suất mạnh mẽ.',
                specs: {
                    cpu: 'Intel Core i7-1270P vPro',
                    ram: '16GB LPDDR5',
                    storage: '1TB SSD',
                    display: '14" WUXGA (1920 x 1200) IPS',
                    gpu: 'Intel Iris Xe Graphics',
                    os: 'Windows 11 Pro',
                    weight: '1.12 kg',
                    battery: '57Wh'
                }
            },
            {
                id: 'p4',
                name: 'ASUS ROG Zephyrus G14',
                brand: 'ASUS',
                price: 42990000,
                image: 'https://dlcdnwebimgs.asus.com/gain/9cdb83a0-6864-4a9f-8c3c-71eabeb16517/',
                quantity: 12,
                description: 'ROG Zephyrus G14 là laptop gaming mỏng nhẹ nhất thế giới với sức mạnh của AMD Ryzen 9 và RTX 3060, màn hình 2K 120Hz.',
                specs: {
                    cpu: 'AMD Ryzen 9 6900HS',
                    ram: '16GB DDR5',
                    storage: '1TB SSD',
                    display: '14" 2K (2560 x 1440) 120Hz',
                    gpu: 'NVIDIA GeForce RTX 3060 6GB',
                    os: 'Windows 11 Home',
                    weight: '1.72 kg',
                    battery: '76WHr'
                }
            },
            {
                id: 'p5',
                name: 'HP Spectre x360 14',
                brand: 'HP',
                price: 34990000,
                image: 'https://ssl-product-images.www8-hp.com/digmedialib/prodimg/lowres/c08012528.png',
                quantity: 7,
                description: 'HP Spectre x360 14 là laptop 2-in-1 cao cấp với thiết kế sang trọng, màn hình OLED tuyệt đẹp và pin lâu.',
                specs: {
                    cpu: 'Intel Core i7-1255U',
                    ram: '16GB LPDDR4x',
                    storage: '1TB SSD',
                    display: '14" 3K2K (3000 x 2000) OLED',
                    gpu: 'Intel Iris Xe Graphics',
                    os: 'Windows 11 Home',
                    weight: '1.36 kg',
                    battery: '66WHr'
                }
            },
            {
                id: 'p6',
                name: 'Acer Swift 5',
                brand: 'Acer',
                price: 26990000,
                image: 'https://static-ecpa.acer.com/media/catalog/product/cache/a2e755bb2f5b00fa33d64e76db4af4b9/s/f/sf514-56t-blue_01_2_1.jpg',
                quantity: 20,
                description: 'Acer Swift 5 là ultrabook siêu nhẹ với thân máy bằng hợp kim magie-nhôm cao cấp, màn hình cảm ứng và hiệu suất mạnh mẽ.',
                specs: {
                    cpu: 'Intel Core i7-1260P',
                    ram: '16GB LPDDR5',
                    storage: '512GB SSD',
                    display: '14" FHD IPS Touch',
                    gpu: 'Intel Iris Xe Graphics',
                    os: 'Windows 11 Home',
                    weight: '1.2 kg',
                    battery: '56WHr'
                }
            },
            {
                id: 'p7',
                name: 'MSI Creator Z16',
                brand: 'MSI',
                price: 49990000,
                image: 'https://storage-asset.msi.com/global/picture/image/feature/nb/CreatorZ16/Z16-KV-2.png',
                quantity: 6,
                description: 'MSI Creator Z16 là laptop dành cho nhà sáng tạo nội dung với màn hình 16:10 120Hz, card đồ họa RTX và vi xử lý Intel thế hệ 12.',
                specs: {
                    cpu: 'Intel Core i9-12900H',
                    ram: '32GB DDR5',
                    storage: '2TB SSD',
                    display: '16" QHD+ (2560 x 1600) 120Hz',
                    gpu: 'NVIDIA GeForce RTX 3060 6GB',
                    os: 'Windows 11 Pro',
                    weight: '2.2 kg',
                    battery: '90WHr'
                }
            },
            {
                id: 'p8',
                name: 'Microsoft Surface Laptop 5',
                brand: 'Microsoft',
                price: 27990000,
                image: 'https://img-prod-cms-rt-microsoft-com.akamaized.net/cms/api/am/imageFileData/RE4LqQX?ver=fe15',
                quantity: 18,
                description: 'Surface Laptop 5 kết hợp hiệu suất mạnh mẽ với thiết kế mỏng nhẹ sang trọng, màn hình cảm ứng độ phân giải cao và thời lượng pin dài.',
                specs: {
                    cpu: 'Intel Core i5-1235U',
                    ram: '8GB LPDDR5x',
                    storage: '256GB SSD',
                    display: '13.5" PixelSense (2256 x 1504) Touch',
                    gpu: 'Intel Iris Xe Graphics',
                    os: 'Windows 11 Home',
                    weight: '1.27 kg',
                    battery: '47.4WHr'
                }
            },
            {
                id: 'p9',
                name: 'LG Gram 17',
                brand: 'LG',
                price: 39990000,
                image: 'https://www.lg.com/us/images/laptops/md08000001/gallery/desktop-01.jpg',
                quantity: 9,
                description: 'LG Gram 17 là laptop siêu nhẹ với màn hình lớn 17 inch. Chỉ nặng 1.35kg nhưng mang lại hiệu suất mạnh mẽ và pin lên đến 19.5 giờ.',
                specs: {
                    cpu: 'Intel Core i7-1260P',
                    ram: '16GB LPDDR5',
                    storage: '1TB SSD',
                    display: '17" WQXGA (2560 x 1600) IPS',
                    gpu: 'Intel Iris Xe Graphics',
                    os: 'Windows 11 Home',
                    weight: '1.35 kg',
                    battery: '80WHr'
                }
            },
            {
                id: 'p10',
                name: 'Razer Blade 15',
                brand: 'Razer',
                price: 62990000,
                image: 'https://assets3.razerzone.com/GWGHsx8_xKz5EbQEUNmzMJCGYMA=/1500x1000/https%3A%2F%2Fhybrismediaprod.blob.core.windows.net%2Fsys-master-phoenix-images-container%2Fh3d%2Fh65%2F9110417088542%2FBlade15-1-500x500.png',
                quantity: 5,
                description: 'Razer Blade 15 kết hợp sức mạnh gaming cao cấp trong một thiết kế mỏng, cứng cáp bằng nhôm nguyên khối. Màn hình 360Hz cho trải nghiệm gaming mượt mà.',
                specs: {
                    cpu: 'Intel Core i9-12900H',
                    ram: '32GB DDR5',
                    storage: '1TB SSD',
                    display: '15.6" FHD 360Hz',
                    gpu: 'NVIDIA GeForce RTX 3080 Ti 16GB',
                    os: 'Windows 11 Home',
                    weight: '2.01 kg',
                    battery: '80WHr'
                }
            }
        ];
        
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, sampleProducts);
        console.log('Đã khởi tạo dữ liệu sản phẩm mẫu');
    }

    // Tạo dữ liệu mã giảm giá mẫu nếu chưa có
    const promos = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PROMOS, []);
    if (promos.length === 0) {
        const now = new Date();
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        
        const samplePromos = [
            {
                code: 'WELCOME10',
                type: 'percent',
                value: 10,
                startDate: now.toISOString().split('T')[0],
                endDate: nextMonth.toISOString().split('T')[0],
                status: 'active'
            },
            {
                code: 'SUMMER2025',
                type: 'percent',
                value: 15,
                startDate: now.toISOString().split('T')[0],
                endDate: nextMonth.toISOString().split('T')[0],
                status: 'active'
            },
            {
                code: 'FREESHIP',
                type: 'fixed',
                value: 30000,
                startDate: now.toISOString().split('T')[0],
                endDate: nextMonth.toISOString().split('T')[0],
                status: 'active'
            }
        ];
        
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.PROMOS, samplePromos);
        console.log('Đã khởi tạo dữ liệu mã giảm giá mẫu');
    }
    
    // Khởi tạo mảng người dùng nếu chưa có
    const users = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.USERS, []);
    if (users.length === 0) {
        const sampleUsers = [
            {
                name: 'Nguyễn Văn A',
                email: 'nguyenvana@example.com',
                orders: 2,
                totalSpent: 72980000
            }
        ];
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.USERS, sampleUsers);
        console.log('Đã khởi tạo dữ liệu người dùng mẫu');
    }
    
    // Khởi tạo mảng đơn hàng nếu chưa có
    let orders = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.ORDERS, []);
    if (orders.length === 0) {
        // Lấy sản phẩm mẫu để tạo đơn hàng
        const sampleProducts = SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.PRODUCTS, []);
        if (sampleProducts.length > 0) {
            const now = new Date();
            const lastMonth = new Date();
            lastMonth.setMonth(lastMonth.getMonth() - 1);
            
            const sampleOrders = [
                {
                    id: 'ORD1001',
                    items: [
                        {
                            id: sampleProducts[0].id,
                            name: sampleProducts[0].name,
                            price: sampleProducts[0].price,
                            image: sampleProducts[0].image,
                            quantity: 1
                        },
                        {
                            id: sampleProducts[1].id,
                            name: sampleProducts[1].name,
                            price: sampleProducts[1].price,
                            image: sampleProducts[1].image,
                            quantity: 1
                        }
                    ],
                    customer: {
                        name: 'Nguyễn Văn A',
                        email: 'nguyenvana@example.com',
                        phone: '0987654321',
                        address: 'Số 123, Đường ABC, Quận 1, TP.HCM'
                    },
                    payment: 'cod',
                    status: 'completed',
                    total: sampleProducts[0].price + sampleProducts[1].price + 30000,
                    subtotal: sampleProducts[0].price + sampleProducts[1].price,
                    discount: 0,
                    shippingFee: 30000,
                    date: lastMonth.toLocaleDateString('vi-VN')
                },
                {
                    id: 'ORD1002',
                    items: [
                        {
                            id: sampleProducts[2].id,
                            name: sampleProducts[2].name,
                            price: sampleProducts[2].price,
                            image: sampleProducts[2].image,
                            quantity: 1
                        }
                    ],
                    customer: {
                        name: 'Nguyễn Văn A',
                        email: 'nguyenvana@example.com',
                        phone: '0987654321',
                        address: 'Số 123, Đường ABC, Quận 1, TP.HCM'
                    },
                    payment: 'bank',
                    status: 'completed',
                    total: sampleProducts[2].price + 30000,
                    subtotal: sampleProducts[2].price,
                    discount: 0,
                    shippingFee: 30000,
                    date: now.toLocaleDateString('vi-VN')
                }
            ];
            
            SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.ORDERS, sampleOrders);
            console.log('Đã khởi tạo dữ liệu đơn hàng mẫu');
            
            // Cập nhật biến toàn cục
            window.orders = sampleOrders;
        }
    }
    
    // Thông báo thay đổi để đồng bộ với các trang khác
    SharedUtils.notifyDataChange('order');
    
    // Khởi tạo giỏ hàng nếu chưa có
    if (!SharedUtils.getFromStorage(SharedUtils.STORAGE_KEYS.CART)) {
        SharedUtils.saveToStorage(SharedUtils.STORAGE_KEYS.CART, []);
    }
}

// Khởi chạy hàm khởi tạo dữ liệu khi trang được load
document.addEventListener('DOMContentLoaded', initializeData);