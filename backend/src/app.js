const express = require("express");
const app = express();
const connectDB = require("./config/database");
const cookieParser = require("cookie-parser");
const authRoute = require("./routes/auth");
const profileRoute = require("./routes/profile");
const requestRoute = require("./routes/request");
const router = require("./routes/getRequest");

app.use(express.json());
app.use(cookieParser());
app.use("/user", authRoute);
app.use("/profile", profileRoute);
app.use("/request", requestRoute);
app.use("/review", router);
connectDB()
  .then(() => {
    console.log("Database Connected Succesfully");
    app.listen(4000, () => {
      console.log("Server Start Successfully");
    });
  })
  .catch((err) => {
    console.log("Error Successfully");
  });
