const bcrypt = require("bcryptjs");
const AccountAdmin = require("../models/account-admin.model");
const Role = require("../models/role.model");
const City = require("../models/city.model");
const Category = require("../models/category.model");
const Tour = require("../models/tour.model");
const Order = require("../models/order.model");
const Contact = require("../models/contact.model");
const SettingWebsiteInfo = require("../models/setting-website-info.model");
const { permissionList } = require("../config/permission");

const futureDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(7, 0, 0, 0);
  return date;
};

const dateInMonthOffset = (monthOffset, day) => {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1, 10, 30, 0);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, maxDay));
  return target;
};

async function runSeed({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      SettingWebsiteInfo.deleteMany({}),
      Role.deleteMany({}),
      AccountAdmin.deleteMany({}),
      City.deleteMany({}),
      Category.deleteMany({}),
      Tour.deleteMany({}),
      Order.deleteMany({}),
      Contact.deleteMany({})
    ]);
  }

  // 1. Thông tin website
  await SettingWebsiteInfo.create({
    websiteName: "KMA Travel",
    phone: "0987 654 321",
    email: "contact@kmatravel.vn",
    address: "141 Chiến Thắng, Tân Triều, Thanh Trì, Hà Nội",
    logo: "/assets/images/logo.png",
    favicon: "/assets/images/logo.png"
  });

  // 2. Nhóm quyền
  const allPermissions = permissionList.map((item) => item.value);
  const [adminRole, staffRole] = await Role.create([
    {
      name: "Quản trị viên",
      description: "Toàn quyền quản lý hệ thống KMA Travel",
      permissions: allPermissions,
      deleted: false
    },
    {
      name: "Nhân viên kinh doanh",
      description: "Quản lý danh mục, tour và xử lý đơn đặt tour",
      permissions: [
        "dashboard-view",
        "category-view",
        "tour-view",
        "tour-create",
        "tour-edit",
        "order-view",
        "order-edit"
      ],
      deleted: false
    }
  ]);

  // 3. Tài khoản quản trị (mật khẩu thỏa mãn validate >= 8 ký tự, hoa, thường, số, ký tự đặc biệt)
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash("Admin@123", salt);

  const [adminAccount] = await AccountAdmin.create([
    {
      fullName: "Quang Ninh",
      email: "admin@gmail.com",
      phone: "0987654321",
      role: adminRole.id,
      positionCompany: "Giám đốc điều hành",
      status: "active",
      password: hashedPassword,
      avatar: "/admin/assets/images/avatar.jpg",
      deleted: false
    },
    {
      fullName: "Nguyễn Minh Anh",
      email: "staff@gmail.com",
      phone: "0912345678",
      role: staffRole.id,
      positionCompany: "Chuyên viên tư vấn tour",
      status: "active",
      password: hashedPassword,
      avatar: "/admin/assets/images/avatar.jpg",
      deleted: false
    }
  ]);

  // 4. Tỉnh / Thành phố
  const cityNames = [
    "Hà Nội",
    "TP. Hồ Chí Minh",
    "Đà Nẵng",
    "Hải Phòng",
    "Nha Trang",
    "Đà Lạt",
    "Phú Quốc",
    "Cần Thơ"
  ];
  const cities = await City.create(cityNames.map((name) => ({ name })));
  const cityMap = Object.fromEntries(cities.map((c) => [c.name, c.id]));

  // 5. Danh mục tour (cha + con)
  const domesticCat = await Category.create({
    name: "Tour Trong Nước",
    parent: "",
    position: 1,
    status: "active",
    avatar: "/assets/images/banner-6.jpg",
    description: "<p>Khám phá vẻ đẹp ba miền Bắc - Trung - Nam cùng KMA Travel.</p>",
    slug: "tour-trong-nuoc",
    createdBy: adminAccount.id,
    updatedBy: adminAccount.id,
    deleted: false
  });

  const foreignCat = await Category.create({
    name: "Tour Nước Ngoài",
    parent: "",
    position: 2,
    status: "active",
    avatar: "/assets/images/banner-7.jpg",
    description: "<p>Hành trình trải nghiệm Châu Á, Châu Âu và khắp năm châu.</p>",
    slug: "tour-nuoc-ngoai",
    createdBy: adminAccount.id,
    updatedBy: adminAccount.id,
    deleted: false
  });

  const [northCat, centralCat, southCat, asiaCat, europeCat] = await Category.create([
    {
      name: "Tour Miền Bắc",
      parent: domesticCat.id,
      position: 3,
      status: "active",
      avatar: "/assets/images/product-1.jpg",
      description: "<p>SaPa, Hạ Long, Ninh Bình, Hà Giang với cảnh sắc hùng vĩ.</p>",
      slug: "tour-mien-bac",
      createdBy: adminAccount.id,
      updatedBy: adminAccount.id,
      deleted: false
    },
    {
      name: "Tour Miền Trung",
      parent: domesticCat.id,
      position: 4,
      status: "active",
      avatar: "/assets/images/product-3.jpg",
      description: "<p>Đà Nẵng, Hội An, Huế, Nha Trang đầy nắng gió và di sản.</p>",
      slug: "tour-mien-trung",
      createdBy: adminAccount.id,
      updatedBy: adminAccount.id,
      deleted: false
    },
    {
      name: "Tour Miền Nam",
      parent: domesticCat.id,
      position: 5,
      status: "active",
      avatar: "/assets/images/product-2.jpg",
      description: "<p>Phú Quốc đảo ngọc, Đà Lạt mộng mơ và miền Tây sông nước.</p>",
      slug: "tour-mien-nam",
      createdBy: adminAccount.id,
      updatedBy: adminAccount.id,
      deleted: false
    },
    {
      name: "Tour Châu Á",
      parent: foreignCat.id,
      position: 6,
      status: "active",
      avatar: "/assets/images/blog-2.jpg",
      description: "<p>Nhật Bản, Hàn Quốc, Singapore, Malaysia, Thái Lan trọn gói.</p>",
      slug: "tour-chau-a",
      createdBy: adminAccount.id,
      updatedBy: adminAccount.id,
      deleted: false
    },
    {
      name: "Tour Châu Âu",
      parent: foreignCat.id,
      position: 7,
      status: "active",
      avatar: "/assets/images/banner-7.jpg",
      description: "<p>Pháp, Thụy Sĩ, Ý - hành trình di sản cổ kính Châu Âu.</p>",
      slug: "tour-chau-au",
      createdBy: adminAccount.id,
      updatedBy: adminAccount.id,
      deleted: false
    }
  ]);

  // 6. Danh sách tour mẫu (10 tour: 6 trong nước + 4 nước ngoài)
  const toursData = [
    {
      name: "Hà Nội - Lào Cai - SaPa - Đỉnh Fansipan 3N2Đ",
      category: northCat.id,
      position: 10,
      status: "active",
      avatar: "/assets/images/product-1.jpg",
      priceAdult: 4290000,
      priceChildren: 2990000,
      priceBaby: 990000,
      priceNewAdult: 3290000,
      priceNewChildren: 2390000,
      priceNewBaby: 790000,
      stockAdult: 24,
      stockChildren: 12,
      stockBaby: 8,
      locations: [cityMap["Hà Nội"], cityMap["Hải Phòng"]],
      time: "3 Ngày 2 Đêm",
      vehicle: "Ô tô giường nằm cao cấp",
      departureDate: futureDate(12),
      information: "<p>Trải nghiệm không khí se lạnh vùng cao Tây Bắc, chinh phục nóc nhà Đông Dương Fansipan bằng cáp treo hiện đại và khám phá bản Cát Cát thơ mộng.</p><ul><li>Khách sạn 4 sao trung tâm thị xã SaPa</li><li>Bao gồm vé tham quan bản Cát Cát, Hàm Rồng</li><li>Thưởng thức ẩm thực lẩu cá tầm, thắng cố đặc sản</li></ul>",
      schedules: [
        { title: "Ngày 1 | Hà Nội - SaPa - Bản Cát Cát", description: "<p>06h30 xe đón quý khách tại Hà Nội khởi hành đi SaPa theo cao tốc Nội Bài - Lào Cai. Chiều tham quan bản Cát Cát, thác Tiên Sa.</p>" },
        { title: "Ngày 2 | Chinh phục đỉnh Fansipan - Nhà Thờ Đá", description: "<p>Đi cáp treo chinh phục đỉnh Fansipan 3.143m, tham quan quần thể tâm linh trên mây. Tối tự do dạo chợ đêm SaPa.</p>" },
        { title: "Ngày 3 | Núi Hàm Rồng - Trở về Hà Nội", description: "<p>Tham quan vườn hoa Hàm Rồng, mua sắm đặc sản địa phương, ăn trưa và khởi hành về Hà Nội.</p>" }
      ],
      images: ["/assets/images/product-1.jpg", "/assets/images/banner-6.jpg", "/assets/images/blog-5.jpg"],
      slug: "ha-noi-lao-cai-sapa-fansipan-3n2d"
    },
    {
      name: "Phú Quốc - Thiên Đường Đảo Ngọc - Grand World 3N2Đ",
      category: southCat.id,
      position: 9,
      status: "active",
      avatar: "/assets/images/product-2.jpg",
      priceAdult: 6990000,
      priceChildren: 4990000,
      priceBaby: 1500000,
      priceNewAdult: 5490000,
      priceNewChildren: 3990000,
      priceNewBaby: 1200000,
      stockAdult: 20,
      stockChildren: 10,
      stockBaby: 6,
      locations: [cityMap["Hà Nội"], cityMap["TP. Hồ Chí Minh"], cityMap["Cần Thơ"]],
      time: "3 Ngày 2 Đêm",
      vehicle: "Máy bay khứ hồi + Xe du lịch",
      departureDate: futureDate(18),
      information: "<p>Nghỉ dưỡng tại resort 4 sao sát biển Phú Quốc, trải nghiệm cáp treo Hòn Thơm vượt biển dài nhất thế giới và check-in thành phố không ngủ Grand World.</p>",
      schedules: [
        { title: "Ngày 1 | Bay đến Phú Quốc - Sunset Town", description: "<p>Đón sân bay, nhận phòng resort, chiều ngắm hoàng hôn tại Cầu Hôn (Kiss Bridge) và thị trấn Địa Trung Hải.</p>" },
        { title: "Ngày 2 | Tour 4 Đảo - Cáp Treo Hòn Thơm", description: "<p>Lặn ngắm san hô tại Hòn Móng Tay, Hòn Gầm Ghì, vui chơi công viên nước Aquatopia.</p>" },
        { title: "Ngày 3 | Grand World - Mua sắm đặc sản - Tiễn bay", description: "<p>Tham quan nhà thùng nước mắm, vườn tiêu Phú Quốc, khởi hành ra sân bay về lại điểm đón.</p>" }
      ],
      images: ["/assets/images/product-2.jpg", "/assets/images/blog-4.jpg", "/assets/images/banner-6.jpg"],
      slug: "phu-quoc-thien-duong-dao-ngoc-grand-world-3n2d"
    },
    {
      name: "Đà Nẵng - Hội An - Bà Nà Hills - Cố Đô Huế 4N3Đ",
      category: centralCat.id,
      position: 8,
      status: "active",
      avatar: "/assets/images/product-3.jpg",
      priceAdult: 5890000,
      priceChildren: 4190000,
      priceBaby: 1200000,
      priceNewAdult: 4690000,
      priceNewChildren: 3390000,
      priceNewBaby: 950000,
      stockAdult: 30,
      stockChildren: 15,
      stockBaby: 8,
      locations: [cityMap["Hà Nội"], cityMap["TP. Hồ Chí Minh"], cityMap["Đà Nẵng"]],
      time: "4 Ngày 3 Đêm",
      vehicle: "Máy bay + Xe du lịch đời mới",
      departureDate: futureDate(15),
      information: "<p>Hành trình di sản Miền Trung trọn vẹn: Cầu Vàng Bà Nà Hills, Phố cổ Hội An lung linh đèn lồng và Đại Nội Huế cổ kính.</p>",
      schedules: [
        { title: "Ngày 1 | Đà Nẵng - Bán Đảo Sơn Trà - Hội An", description: "<p>Viếng chùa Linh Ứng, tắm biển Mỹ Khê, tối dạo Phố cổ Hội An thả đèn hoa đăng.</p>" },
        { title: "Ngày 2 | Khám phá Bà Nà Hills - Cầu Vàng", description: "<p>Trải nghiệm bốn mùa trong một ngày tại Bà Nà Hills, vui chơi Fantasy Park, buffet trưa 5 sao.</p>" },
        { title: "Ngày 3 | Vượt đèo Hải Vân - Đại Nội Huế - Chùa Thiên Mụ", description: "<p>Tham quan kinh thành Huế, nghe ca Huế trên sông Hương về đêm.</p>" },
        { title: "Ngày 4 | Chợ Hàn - Mua đặc sản - Tiễn khách", description: "<p>Tự do mua sắm đặc sản Đà Nẵng và tiễn sân bay.</p>" }
      ],
      images: ["/assets/images/product-3.jpg", "/assets/images/blog-3.jpg", "/assets/images/banner-6.jpg"],
      slug: "da-nang-hoi-an-ba-na-hills-co-do-hue-4n3d"
    },
    {
      name: "Đà Lạt - Thành Phố Ngàn Hoa - Săn Mây Cầu Đất 3N2Đ",
      category: southCat.id,
      position: 7,
      status: "active",
      avatar: "/assets/images/blog-1.jpg",
      priceAdult: 3890000,
      priceChildren: 2690000,
      priceBaby: 800000,
      priceNewAdult: 2990000,
      priceNewChildren: 2090000,
      priceNewBaby: 650000,
      stockAdult: 18,
      stockChildren: 10,
      stockBaby: 5,
      locations: [cityMap["TP. Hồ Chí Minh"], cityMap["Đà Nẵng"], cityMap["Đà Lạt"]],
      time: "3 Ngày 2 Đêm",
      vehicle: "Xe Limousine cao cấp",
      departureDate: futureDate(22),
      information: "<p>Tận hưởng khí hậu ôn hòa Đà Lạt, săn mây đồi chè Cầu Đất, check-in Mongo Land, thác Datanla và thưởng thức lẩu gà lá é.</p>",
      schedules: [
        { title: "Ngày 1 | Khởi hành - Quảng trường Lâm Viên - Hồ Xuân Hương", description: "<p>Nhận phòng homestay phong cách Bắc Âu, thưởng thức cà phê ngắm hoàng hôn đồi thông.</p>" },
        { title: "Ngày 2 | Săn mây Cầu Đất - Vườn dâu - Thác Datanla", description: "<p>04h30 đón bình minh giữa biển mây, trải nghiệm máng trượt xuyên rừng dài nhất Đông Nam Á.</p>" },
        { title: "Ngày 3 | Chợ Đà Lạt - Kết thúc hành trình", description: "<p>Mua mứt đặc sản và khởi hành về lại điểm đón.</p>" }
      ],
      images: ["/assets/images/blog-1.jpg", "/assets/images/blog-5.jpg", "/assets/images/product-1.jpg"],
      slug: "da-lat-thanh-pho-ngan-hoa-san-may-cau-dat-3n2d"
    },
    {
      name: "Hạ Long - Du Thuyền 5 Sao - Hang Sửng Sốt 2N1Đ",
      category: northCat.id,
      position: 6,
      status: "active",
      avatar: "/assets/images/banner-6.jpg",
      priceAdult: 3650000,
      priceChildren: 2550000,
      priceBaby: 750000,
      priceNewAdult: 2890000,
      priceNewChildren: 1990000,
      priceNewBaby: 600000,
      stockAdult: 22,
      stockChildren: 10,
      stockBaby: 6,
      locations: [cityMap["Hà Nội"], cityMap["Hải Phòng"]],
      time: "2 Ngày 1 Đêm",
      vehicle: "Xe Limousine + Du thuyền 5 sao",
      departureDate: futureDate(10),
      information: "<p>Ngủ đêm trên du thuyền 5 sao giữa kỳ quan thiên nhiên thế giới Vịnh Hạ Long, chèo kayak Hang Luồn và thưởng thức hải sản tươi sống.</p>",
      schedules: [
        { title: "Ngày 1 | Hà Nội - Cảng Tuần Châu - Hang Sửng Sốt", description: "<p>Lên du thuyền, thưởng thức bữa trưa hải sản, chèo kayak khám phá vịnh và tham gia tiệc hoàng hôn Sunset Party.</p>" },
        { title: "Ngày 2 | Đảo Ti Tốp - Trở về Hà Nội", description: "<p>Tập Tai Chi trên boong tàu, leo đỉnh Ti Tốp ngắm toàn cảnh vịnh, trả phòng và về Hà Nội.</p>" }
      ],
      images: ["/assets/images/banner-6.jpg", "/assets/images/product-1.jpg", "/assets/images/blog-4.jpg"],
      slug: "ha-long-du-thuyen-5-sao-hang-sung-sot-2n1d"
    },
    {
      name: "Nha Trang - VinWonders - Đảo Điệp Sơn 3N2Đ",
      category: centralCat.id,
      position: 5,
      status: "active",
      avatar: "/assets/images/blog-4.jpg",
      priceAdult: 4790000,
      priceChildren: 3390000,
      priceBaby: 990000,
      priceNewAdult: 3890000,
      priceNewChildren: 2790000,
      priceNewBaby: 850000,
      stockAdult: 25,
      stockChildren: 12,
      stockBaby: 6,
      locations: [cityMap["TP. Hồ Chí Minh"], cityMap["Hà Nội"], cityMap["Nha Trang"]],
      time: "3 Ngày 2 Đêm",
      vehicle: "Máy bay + Ca nô cao tốc",
      departureDate: futureDate(26),
      information: "<p>Khám phá vịnh biển đẹp nhất Việt Nam với con đường đi bộ giữa biển Điệp Sơn và khu vui chơi giải trí đẳng cấp quốc tế VinWonders.</p>",
      schedules: [
        { title: "Ngày 1 | Nha Trang - Tháp Bà Ponagar - Tắm bùn khoáng", description: "<p>Tham quan di sản Chăm Pa cổ, thư giãn tắm bùn khoáng nóng I-Resort.</p>" },
        { title: "Ngày 2 | Vui chơi trọn ngày tại VinWonders Nha Trang", description: "<p>Trải nghiệm công viên nước, Tata Show hoành tráng vào buổi tối.</p>" },
        { title: "Ngày 3 | Chợ Đầm - Tiễn sân bay Cam Ranh", description: "<p>Mua yến sào, mực rim me đặc sản Khánh Hòa và lên chuyến bay về.</p>" }
      ],
      images: ["/assets/images/blog-4.jpg", "/assets/images/product-2.jpg", "/assets/images/product-3.jpg"],
      slug: "nha-trang-vinwonders-dao-diep-son-3n2d"
    },
    {
      name: "Nhật Bản - Tokyo - Núi Phú Sĩ - Kyoto - Osaka 6N5Đ",
      category: asiaCat.id,
      position: 4,
      status: "active",
      avatar: "/assets/images/banner-7.jpg",
      priceAdult: 32900000,
      priceChildren: 27900000,
      priceBaby: 9500000,
      priceNewAdult: 28900000,
      priceNewChildren: 24500000,
      priceNewBaby: 8500000,
      stockAdult: 16,
      stockChildren: 8,
      stockBaby: 4,
      locations: [cityMap["Hà Nội"], cityMap["TP. Hồ Chí Minh"]],
      time: "6 Ngày 5 Đêm",
      vehicle: "Vietnam Airlines + Tàu Shinkansen",
      departureDate: futureDate(35),
      information: "<p>Cung đường vàng Nhật Bản: ngắm núi Phú Sĩ hùng vĩ, trải nghiệm tàu cao tốc Shinkansen 300km/h, mặc Kimono tại cố đô Kyoto và thưởng thức bò Kobe.</p>",
      schedules: [
        { title: "Ngày 1-2 | Bay thẳng Tokyo - Chùa Asakusa - Tháp Tokyo Skytree", description: "<p>Khám phá thủ đô hiện đại kết hợp nét truyền thống tại phố cổ Nakamise.</p>" },
        { title: "Ngày 3-4 | Núi Phú Sĩ - Làng cổ Oshino Hakkai - Cố đô Kyoto", description: "<p>Tắm khoáng nóng Onsen, tham quan chùa Vàng Kinkakuji và rừng tre Arashiyama.</p>" },
        { title: "Ngày 5-6 | Lâu đài Osaka - Phố mua sắm Shinsaibashi - Về Việt Nam", description: "<p>Tự do mua sắm mỹ phẩm, đồ điện tử nội địa Nhật trước khi bay về.</p>" }
      ],
      images: ["/assets/images/banner-7.jpg", "/assets/images/blog-2.jpg", "/assets/images/product-1.jpg"],
      slug: "nhat-ban-tokyo-nui-phu-si-kyoto-osaka-6n5d"
    },
    {
      name: "Singapore - Malaysia - Hành Trình 2 Quốc Gia 5N4Đ",
      category: asiaCat.id,
      position: 3,
      status: "active",
      avatar: "/assets/images/blog-2.jpg",
      priceAdult: 14900000,
      priceChildren: 11900000,
      priceBaby: 4500000,
      priceNewAdult: 11990000,
      priceNewChildren: 9990000,
      priceNewBaby: 3900000,
      stockAdult: 20,
      stockChildren: 10,
      stockBaby: 5,
      locations: [cityMap["Hà Nội"], cityMap["TP. Hồ Chí Minh"], cityMap["Đà Nẵng"]],
      time: "5 Ngày 4 Đêm",
      vehicle: "Máy bay khứ hồi + Xe du lịch quốc tế",
      departureDate: futureDate(28),
      information: "<p>Check-in Gardens by the Bay, Công viên Sư Tử Biển Merlion, Tháp Đôi Petronas và cao nguyên Genting mát mẻ.</p>",
      schedules: [
        { title: "Ngày 1-2 | Đảo quốc Sư Tử Singapore - Đảo Sentosa", description: "<p>Tham quan Jewel Changi, Merlion Park, Gardens by the Bay và nhạc nước Wings of Time.</p>" },
        { title: "Ngày 3-4 | Phố cổ Malacca - Thủ đô Kuala Lumpur - Động Batu", description: "<p>Chụp hình Tháp đôi Petronas, đi cáp treo lên cao nguyên Genting.</p>" },
        { title: "Ngày 5 | Thành phố thông minh Putrajaya - Bay về Việt Nam", description: "<p>Tham quan Thánh đường Hồi giáo màu hồng và khởi hành về nước.</p>" }
      ],
      images: ["/assets/images/blog-2.jpg", "/assets/images/banner-7.jpg", "/assets/images/product-3.jpg"],
      slug: "singapore-malaysia-hanh-trinh-2-quoc-gia-5n4d"
    },
    {
      name: "Hàn Quốc - Seoul - Đảo Nami - Công Viên Everland 5N4Đ",
      category: asiaCat.id,
      position: 2,
      status: "active",
      avatar: "/assets/images/blog-3.jpg",
      priceAdult: 17900000,
      priceChildren: 14900000,
      priceBaby: 5200000,
      priceNewAdult: 14590000,
      priceNewChildren: 12290000,
      priceNewBaby: 4500000,
      stockAdult: 18,
      stockChildren: 9,
      stockBaby: 4,
      locations: [cityMap["Hà Nội"], cityMap["TP. Hồ Chí Minh"]],
      time: "5 Ngày 4 Đêm",
      vehicle: "Vietjet Air / Korean Air",
      departureDate: futureDate(32),
      information: "<p>Mặc Hanbok truyền thống tại Cung điện Gyeongbokgung, dạo hàng cây ngân hạnh đảo Nami và vui chơi thỏa thích tại Everland.</p>",
      schedules: [
        { title: "Ngày 1-2 | Seoul - Cung điện Hoàng gia - Tháp Namsan", description: "<p>Tham quan làng cổ Bukchon Hanok, mua sắm tại khu phố Myeongdong sôi động.</p>" },
        { title: "Ngày 3-4 | Đảo Nami - Công viên giải trí Everland", description: "<p>Trải nghiệm làm kim chi, thưởng thức gà tần sâm và thịt nướng BBQ Hàn Quốc.</p>" },
        { title: "Ngày 5 | Trung tâm nhân sâm - Bay về Việt Nam", description: "<p>Mua sắm miễn thuế và tiễn sân bay Incheon.</p>" }
      ],
      images: ["/assets/images/blog-3.jpg", "/assets/images/blog-2.jpg", "/assets/images/banner-7.jpg"],
      slug: "han-quoc-seoul-dao-nami-everland-5n4d"
    },
    {
      name: "Pháp - Thụy Sĩ - Ý - Khám Phá Tây Âu Cổ Kính 9N8Đ",
      category: europeCat.id,
      position: 1,
      status: "active",
      avatar: "/assets/images/blog-5.jpg",
      priceAdult: 69900000,
      priceChildren: 59900000,
      priceBaby: 19900000,
      priceNewAdult: 62900000,
      priceNewChildren: 53900000,
      priceNewBaby: 17900000,
      stockAdult: 14,
      stockChildren: 6,
      stockBaby: 2,
      locations: [cityMap["Hà Nội"], cityMap["TP. Hồ Chí Minh"]],
      time: "9 Ngày 8 Đêm",
      vehicle: "Hàng không 5 sao + Xe du lịch Châu Âu",
      departureDate: futureDate(45),
      information: "<p>Hành trình mơ ước qua 3 quốc gia đẹp nhất Châu Âu: Tháp Eiffel Paris, đỉnh núi tuyết Titlis Thụy Sĩ và thành phố kênh đào Venice - Rome Ý.</p>",
      schedules: [
        { title: "Ngày 1-3 | Kinh đô ánh sáng Paris - Du thuyền sông Seine", description: "<p>Tháp Eiffel, Khải Hoàn Môn, Bảo tàng Louvre và đại lộ Champs-Élysées.</p>" },
        { title: "Ngày 4-6 | Lucerne - Núi tuyết Titlis - Milan", description: "<p>Trải nghiệm cáp treo xoay 360 độ tại Thụy Sĩ, ngắm hồ Lucerne tuyệt đẹp.</p>" },
        { title: "Ngày 7-9 | Venice - Florence - Rome - Đấu trường La Mã", description: "<p>Ngồi thuyền Gondola, tham quan Vatican và bay về Việt Nam.</p>" }
      ],
      images: ["/assets/images/blog-5.jpg", "/assets/images/banner-7.jpg", "/assets/images/blog-1.jpg"],
      slug: "phap-thuy-si-y-kham-pha-tay-au-co-kinh-9n8d"
    }
  ].map((item) => ({
    ...item,
    createdBy: adminAccount.id,
    updatedBy: adminAccount.id,
    deleted: false
  }));

  const createdTours = await Tour.create(toursData);

  // 7. Đơn hàng mẫu (trải đều tháng trước & tháng này để biểu đồ doanh thu dashboard hiển thị đẹp)
  const buildOrderItem = (tour, cityName, qtyAdult, qtyChildren = 0, qtyBaby = 0) => ({
    tourId: tour.id,
    locationFrom: cityMap[cityName],
    quantityAdult: qtyAdult,
    quantityChildren: qtyChildren,
    quantityBaby: qtyBaby,
    priceNewAdult: tour.priceNewAdult,
    priceNewChildren: tour.priceNewChildren,
    priceNewBaby: tour.priceNewBaby,
    departureDate: tour.departureDate,
    avatar: tour.avatar,
    name: tour.name
  });

  const calcSubTotal = (items) =>
    items.reduce(
      (sum, it) =>
        sum +
        it.priceNewAdult * it.quantityAdult +
        it.priceNewChildren * it.quantityChildren +
        it.priceNewBaby * it.quantityBaby,
      0
    );

  const ordersSeed = [
    {
      orderCode: "OD2026000001",
      fullName: "Trần Văn Hùng",
      phone: "0904112233",
      note: "Yêu cầu phòng 2 giường đơn gần nhau",
      items: [buildOrderItem(createdTours[0], "Hà Nội", 2, 1, 0)],
      paymentMethod: "vnpay",
      paymentStatus: "paid",
      status: "done",
      createdAt: dateInMonthOffset(0, 3)
    },
    {
      orderCode: "OD2026000002",
      fullName: "Lê Thị Thu Hà",
      phone: "0915223344",
      note: "Đặt suất ăn chay cho 1 người lớn",
      items: [buildOrderItem(createdTours[1], "TP. Hồ Chí Minh", 3, 0, 1)],
      paymentMethod: "zalopay",
      paymentStatus: "paid",
      status: "done",
      createdAt: dateInMonthOffset(0, 8)
    },
    {
      orderCode: "OD2026000003",
      fullName: "Phạm Minh Đức",
      phone: "0978334455",
      note: "Liên hệ trước 30 phút khi đón đoàn",
      items: [buildOrderItem(createdTours[2], "Đà Nẵng", 2, 2, 0)],
      paymentMethod: "bank",
      paymentStatus: "paid",
      status: "initial",
      createdAt: dateInMonthOffset(0, 15)
    },
    {
      orderCode: "OD2026000004",
      fullName: "Nguyễn Ngọc Linh",
      phone: "0936445566",
      note: "Khách đoàn gia đình",
      items: [buildOrderItem(createdTours[6], "Hà Nội", 2, 0, 0)],
      paymentMethod: "money",
      paymentStatus: "unpaid",
      status: "initial",
      createdAt: dateInMonthOffset(0, 21)
    },
    {
      orderCode: "OD2026000005",
      fullName: "Hoàng Quốc Bảo",
      phone: "0981556677",
      note: "",
      items: [buildOrderItem(createdTours[7], "TP. Hồ Chí Minh", 2, 1, 0)],
      paymentMethod: "vnpay",
      paymentStatus: "paid",
      status: "done",
      createdAt: dateInMonthOffset(-1, 6)
    },
    {
      orderCode: "OD2026000006",
      fullName: "Vũ Thị Lan Anh",
      phone: "0945667788",
      note: "Đổi lịch sang tháng sau nếu mưa lớn",
      items: [buildOrderItem(createdTours[3], "TP. Hồ Chí Minh", 4, 0, 0)],
      paymentMethod: "momo",
      paymentStatus: "paid",
      status: "done",
      createdAt: dateInMonthOffset(-1, 16)
    }
  ];

  for (const order of ordersSeed) {
    const subTotal = calcSubTotal(order.items);
    const doc = new Order({
      ...order,
      subTotal,
      discount: 0,
      total: subTotal,
      updatedBy: adminAccount.id,
      deleted: false
    });
    await doc.save();
    await Order.collection.updateOne(
      { _id: doc._id },
      { $set: { createdAt: order.createdAt, updatedAt: order.createdAt } }
    );
  }

  // 8. Liên hệ đăng ký nhận tin
  await Contact.create([
    { email: "khachhang01@gmail.com", deleted: false },
    { email: "dulich2026@gmail.com", deleted: false },
    { email: "minhtuan.travel@gmail.com", deleted: false }
  ]);

  console.log(
    `[Seed project-1] Đã nạp: ${cities.length} tỉnh thành, 7 danh mục, ${createdTours.length} tour, ${ordersSeed.length} đơn hàng, 2 tài khoản admin (admin@gmail.com / Admin@123).`
  );
}

async function seedIfEmpty() {
  const [adminCount, tourCount, settingCount] = await Promise.all([
    AccountAdmin.countDocuments({}),
    Tour.countDocuments({}),
    SettingWebsiteInfo.countDocuments({})
  ]);

  if (adminCount === 0 && tourCount === 0 && settingCount === 0) {
    console.log("[Seed project-1] Database trống, bắt đầu tự động nạp dữ liệu mẫu...");
    await runSeed({ reset: false });
  }
}

module.exports = {
  runSeed,
  seedIfEmpty
};
