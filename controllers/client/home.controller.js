const Tour = require("../../models/tour.model");
const Category = require("../../models/category.model");
const moment = require("moment");
const categoryHelper = require("../../helpers/category.helper");

module.exports.home = async (req, res) => {
  // Section 2
  const tourListSection2 = await Tour
    .find({
      deleted: false,
      status: "active"
    })
    .sort({
      position: "desc"
    })
    .limit(6)

  for(const item of tourListSection2) {
    item.departureDateFormat = moment(item.departureDate).format("DD/MM/YYYY");
  }
  // End Section 2

  // Section 4: Tour Trong Nước
  const domesticCategory = await Category.findOne({
    slug: "tour-trong-nuoc",
    deleted: false,
    status: "active"
  });
  const categoryIdSection4 = domesticCategory ? domesticCategory.id : "67fd050210c7084c1076f7cf";
  const listCategoryId = await categoryHelper.getAllSubcategoryIds(categoryIdSection4);

  const tourListSection4 = await Tour
    .find({
      category: { $in: listCategoryId },
      deleted: false,
      status: "active"
    })
    .sort({
      position: "desc"
    })
    .limit(8)

  for(const item of tourListSection4) {
    item.departureDateFormat = moment(item.departureDate).format("DD/MM/YYYY");
  }
  // End Section 4: Tour Trong Nước

  // Section 6: Tour Nước Ngoài
  const foreignCategory = await Category.findOne({
    slug: "tour-nuoc-ngoai",
    deleted: false,
    status: "active"
  });
  let tourListSection6 = [];
  if (foreignCategory) {
    const listCategoryForeignId = await categoryHelper.getAllSubcategoryIds(foreignCategory.id);
    tourListSection6 = await Tour
      .find({
        category: { $in: listCategoryForeignId },
        deleted: false,
        status: "active"
      })
      .sort({
        position: "desc"
      })
      .limit(8);

    for (const item of tourListSection6) {
      item.departureDateFormat = moment(item.departureDate).format("DD/MM/YYYY");
    }
  }
  // End Section 6: Tour Nước Ngoài

  res.render("client/pages/home", {
    pageTitle: "Trang chủ",
    tourListSection2: tourListSection2,
    tourListSection4: tourListSection4,
    tourListSection6: tourListSection6
  })
}