const express = require('express');
const app = express();
app.use(express.json());

require('dotenv').config();

const cors = require("cors");
app.use(cors());

const PORT = process.env.PORT;
const connectDb = require("./config/connectDb");
const connectCloudinary = require("./config/connectCloudinary");

const userRoute = require("./routes/userRoute");
const categoryRoute = require("./routes/categoryRoute");
const complaintRoute = require("./routes/complaintRoute");
const permissionRoute = require("./routes/permissionRoute");
const roleRoute = require("./routes/roleRoute");
const reviewRoute = require("./routes/reviewRoute");

app.use("/api/v1/users", userRoute);
app.use("/api/v1/categories", categoryRoute);
app.use("/api/v1/complaints", complaintRoute);
app.use("/api/v1/permissions", permissionRoute);
app.use("/api/v1/roles", roleRoute);
app.use("/api/v1/reviews", reviewRoute);

app.listen(PORT, () => {
    console.log(`Server started on ${PORT}`)
    connectDb();
    connectCloudinary();
});