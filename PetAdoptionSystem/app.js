require("dotenv").config();

const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const Pet = require("./models/pet");
const userRoute = require("./routes/user");
const petRoute = require("./routes/pet");
const adminRotue = require("./routes/adminRoute");
const { checkForAuthenticationCookie, requireAdminRole} = require("./middlewares/authentication");
const { Console } = require("console");

const app = express();

const PORT = process.env.PORT || 8001;     

mongoose.set('strictQuery', false);

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
    process.exit(1); 
  });

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.use("/user", userRoute);
app.use("/pet", petRoute);
app.use("/admin", requireAdminRole,adminRotue);

app.get("/", async (req, res) => {
  try {
    const allPets = await Pet.find({});
    res.render("home", {
      pets: allPets,
      user: req.user,
      currentPage : 'Home',
    });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).send("Internal Server Error");
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server Started at PORT: ${PORT}`);
});

module.exports = app;