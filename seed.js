require("dotenv").config();
const mongoose = require("mongoose");
const { runSeed } = require("./helpers/seed.helper");

async function main() {
  if (!process.env.DATABASE) {
    console.error("Thiếu biến môi trường DATABASE trong file .env");
    process.exit(1);
  }

  const reset = process.argv.includes("--reset");
  await mongoose.connect(process.env.DATABASE);
  console.log("Kết nối DB thành công!");

  await runSeed({ reset });
  await mongoose.disconnect();
  console.log("Hoàn tất seed dữ liệu project-1!");
}

main().catch((err) => {
  console.error("Lỗi khi seed dữ liệu project-1:", err);
  process.exit(1);
});
