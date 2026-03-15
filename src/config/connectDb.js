const mongoose = require("mongoose");

function connectDb() {
    try {
        const connect = mongoose.connect(process.env.MONGO_URI);
        console.log(`Database connected successfully`);
        return connect;
    } catch (error) {
        console.log(`Error connecting to database`, error);
    }
}

module.exports = connectDb;