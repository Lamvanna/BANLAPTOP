/**
 * Dữ liệu địa chỉ hành chính Việt Nam (rút gọn)
 * Chỉ bao gồm một số tỉnh thành phổ biến
 */

const ADDRESS_DATA = {
    // Thành phố Hà Nội
    "01": {
        name: "Thành phố Hà Nội",
        districts: {
            "001": {
                name: "Quận Ba Đình",
                wards: {
                    "00001": "Phường Phúc Xá",
                    "00004": "Phường Trúc Bạch",
                    "00006": "Phường Vĩnh Phúc",
                    "00007": "Phường Cống Vị",
                    "00008": "Phường Liễu Giai"
                }
            },
            "002": {
                name: "Quận Hoàn Kiếm",
                wards: {
                    "00010": "Phường Phúc Tân",
                    "00013": "Phường Đồng Xuân",
                    "00016": "Phường Hàng Mã",
                    "00019": "Phường Hàng Buồm",
                    "00022": "Phường Hàng Đào"
                }
            },
            "003": {
                name: "Quận Tây Hồ",
                wards: {
                    "00031": "Phường Phú Thượng",
                    "00034": "Phường Nhật Tân",
                    "00037": "Phường Tứ Liên",
                    "00040": "Phường Quảng An",
                    "00043": "Phường Xuân La"
                }
            }
        }
    },
    // Thành phố Hồ Chí Minh
    "79": {
        name: "Thành phố Hồ Chí Minh",
        districts: {
            "760": {
                name: "Quận 1",
                wards: {
                    "26734": "Phường Bến Nghé",
                    "26737": "Phường Bến Thành",
                    "26740": "Phường Cầu Kho",
                    "26743": "Phường Cầu Ông Lãnh",
                    "26746": "Phường Cô Giang"
                }
            },
            "761": {
                name: "Quận 12",
                wards: {
                    "26788": "Phường Thạnh Xuân",
                    "26791": "Phường Thạnh Lộc",
                    "26794": "Phường Hiệp Thành",
                    "26797": "Phường Thới An",
                    "26800": "Phường Tân Chánh Hiệp"
                }
            },
            "764": {
                name: "Quận Gò Vấp",
                wards: {
                    "26884": "Phường 1",
                    "26887": "Phường 3",
                    "26890": "Phường 4",
                    "26893": "Phường 5",
                    "26896": "Phường 7"
                }
            }
        }
    },
    // Thành phố Đà Nẵng
    "48": {
        name: "Thành phố Đà Nẵng",
        districts: {
            "490": {
                name: "Quận Liên Chiểu",
                wards: {
                    "20194": "Phường Hòa Hiệp Bắc",
                    "20195": "Phường Hòa Hiệp Nam",
                    "20197": "Phường Hòa Khánh Bắc",
                    "20198": "Phường Hòa Khánh Nam",
                    "20200": "Phường Hòa Minh"
                }
            },
            "491": {
                name: "Quận Thanh Khê",
                wards: {
                    "20203": "Phường Tam Thuận",
                    "20206": "Phường Thanh Khê Đông",
                    "20207": "Phường Thanh Khê Tây",
                    "20209": "Phường Xuân Hà",
                    "20212": "Phường Tân Chính"
                }
            },
            "492": {
                name: "Quận Hải Châu",
                wards: {
                    "20215": "Phường Thạch Thang",
                    "20218": "Phường Hải Châu I",
                    "20221": "Phường Hải Châu II",
                    "20224": "Phường Phước Ninh",
                    "20227": "Phường Hòa Thuận Tây"
                }
            }
        }
    },
    // Tỉnh Thừa Thiên Huế
    "46": {
        name: "Tỉnh Thừa Thiên Huế",
        districts: {
            "474": {
                name: "Thành phố Huế",
                wards: {
                    "19888": "Phường Phú Thuận",
                    "19891": "Phường Phú Bình",
                    "19894": "Phường Tây Lộc",
                    "19897": "Phường Thuận Lộc",
                    "19900": "Phường Phú Hiệp"
                }
            },
            "479": {
                name: "Huyện Phú Lộc",
                wards: {
                    "19954": "Thị trấn Phú Lộc",
                    "19957": "Xã Vinh Hưng",
                    "19960": "Xã Vinh Mỹ",
                    "19963": "Xã Vinh Hải",
                    "19966": "Xã Giang Hải"
                }
            }
        }
    },
    // Tỉnh Cần Thơ
    "92": {
        name: "Thành phố Cần Thơ",
        districts: {
            "916": {
                name: "Quận Ninh Kiều",
                wards: {
                    "31117": "Phường Cái Khế",
                    "31120": "Phường An Hòa",
                    "31123": "Phường Thới Bình",
                    "31126": "Phường An Nghiệp",
                    "31129": "Phường An Cư"
                }
            },
            "917": {
                name: "Quận Ô Môn",
                wards: {
                    "31132": "Phường Châu Văn Liêm",
                    "31135": "Phường Thới Hòa",
                    "31138": "Phường Thới Long",
                    "31141": "Phường Long Hưng",
                    "31144": "Phường Thới An"
                }
            }
        }
    }
};