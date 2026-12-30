const mongoose = require('mongoose');
const { seedIfEmpty } = require('../helpers/seed.helper');

module.exports.connect = async () => {
  try {
    await mongoose.connect(process.env.DATABASE);
    console.log("Kết nối DB thành công!");
    if (process.env.AUTO_SEED !== "false") {
      await seedIfEmpty();
    }
  } catch (error) {
    console.log("Kết nối DB thất bại!");
    console.log(error);
  }
}