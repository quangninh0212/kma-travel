const SettingWebsiteInfo = require("../../models/setting-website-info.model");

module.exports.websiteInfo = async (req, res, next) => {
  const settingWebsiteInfo = await SettingWebsiteInfo.findOne({});

  res.locals.settingWebsiteInfo = settingWebsiteInfo || {
    websiteName: "KMA Travel",
    phone: "0987 654 321",
    email: "contact@kmatravel.vn",
    address: "141 Chiến Thắng, Thanh Trì, Hà Nội",
    logo: "/assets/images/logo.png",
    favicon: "/assets/images/logo.png"
  };

  next();
}