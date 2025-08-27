/**
 * Xử lý chọn địa chỉ tỉnh/huyện/xã
 */

/**
 * Khởi tạo các dropdown chọn địa chỉ
 */
function initAddressSelectors() {
    // Lấy các thẻ select
    const provinceSelect = document.getElementById('customer-province');
    const districtSelect = document.getElementById('customer-district');
    const wardSelect = document.getElementById('customer-ward');
    
    // Nếu không tìm thấy các phần tử, thoát khỏi hàm
    if (!provinceSelect || !districtSelect || !wardSelect) {
        console.error("Không tìm thấy các phần tử select địa chỉ");
        return;
    }
    
    // Xóa tất cả các option hiện tại ngoại trừ option đầu tiên
    function clearOptions(selectElement) {
        while (selectElement.options.length > 1) {
            selectElement.remove(1);
        }
    }
    
    // Thêm các tỉnh/thành phố
    for (const provinceCode in ADDRESS_DATA) {
        const province = ADDRESS_DATA[provinceCode];
        const option = document.createElement('option');
        option.value = provinceCode;
        option.textContent = province.name;
        provinceSelect.appendChild(option);
    }
    
    // Xử lý sự kiện khi chọn tỉnh/thành phố
    provinceSelect.addEventListener('change', function() {
        // Xóa hết quận/huyện cũ
        clearOptions(districtSelect);
        clearOptions(wardSelect);
        
        // Vô hiệu hóa select ward
        wardSelect.disabled = true;
        
        // Lấy mã tỉnh đã chọn
        const selectedProvinceCode = this.value;
        
        if (!selectedProvinceCode) {
            // Nếu chưa chọn tỉnh, vô hiệu hóa select quận/huyện
            districtSelect.disabled = true;
            return;
        }
        
        // Lấy danh sách quận/huyện của tỉnh đã chọn
        const districts = ADDRESS_DATA[selectedProvinceCode].districts;
        
        // Thêm các quận/huyện vào select
        for (const districtCode in districts) {
            const district = districts[districtCode];
            const option = document.createElement('option');
            option.value = districtCode;
            option.textContent = district.name;
            districtSelect.appendChild(option);
        }
        
        // Kích hoạt select quận/huyện
        districtSelect.disabled = false;
    });
    
    // Xử lý sự kiện khi chọn quận/huyện
    districtSelect.addEventListener('change', function() {
        // Xóa hết phường/xã cũ
        clearOptions(wardSelect);
        
        // Lấy mã tỉnh và mã huyện đã chọn
        const selectedProvinceCode = provinceSelect.value;
        const selectedDistrictCode = this.value;
        
        if (!selectedDistrictCode) {
            // Nếu chưa chọn huyện, vô hiệu hóa select phường/xã
            wardSelect.disabled = true;
            return;
        }
        
        // Lấy danh sách phường/xã của quận/huyện đã chọn
        const wards = ADDRESS_DATA[selectedProvinceCode].districts[selectedDistrictCode].wards;
        
        // Thêm các phường/xã vào select
        for (const wardCode in wards) {
            const wardName = wards[wardCode];
            const option = document.createElement('option');
            option.value = wardCode;
            option.textContent = wardName;
            wardSelect.appendChild(option);
        }
        
        // Kích hoạt select phường/xã
        wardSelect.disabled = false;
    });
}

/**
 * Lấy địa chỉ đầy đủ từ các trường đã chọn
 * @returns {string} Địa chỉ đầy đủ
 */
function getFullAddress() {
    const provinceSelect = document.getElementById('customer-province');
    const districtSelect = document.getElementById('customer-district');
    const wardSelect = document.getElementById('customer-ward');
    const addressDetail = document.getElementById('customer-address-detail');
    
    if (!provinceSelect || !districtSelect || !wardSelect || !addressDetail) {
        return '';
    }
    
    // Lấy tên các địa điểm đã chọn
    let provinceName = '';
    let districtName = '';
    let wardName = '';
    
    if (provinceSelect.value) {
        provinceName = ADDRESS_DATA[provinceSelect.value].name;
        
        if (districtSelect.value) {
            districtName = ADDRESS_DATA[provinceSelect.value].districts[districtSelect.value].name;
            
            if (wardSelect.value) {
                wardName = ADDRESS_DATA[provinceSelect.value].districts[districtSelect.value].wards[wardSelect.value];
            }
        }
    }
    
    // Ghép lại thành địa chỉ đầy đủ
    const parts = [
        addressDetail.value.trim(),
        wardName,
        districtName,
        provinceName
    ].filter(part => part); // Loại bỏ các phần rỗng
    
    return parts.join(', ');
}

// Khởi tạo khi trang được tải
document.addEventListener('DOMContentLoaded', function() {
    initAddressSelectors();
});