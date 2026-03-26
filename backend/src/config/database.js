const mongoose = require("mongoose");
const url = "mongodb://localhost:27017/Tinder";

const connectDB = async () => {
  await mongoose.connect(url);
};

module.exports = connectDB;
