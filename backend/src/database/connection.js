require("dotenv").config({ path: "../../.env" });

const mongoose = require("mongoose");

const ConnectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("MongoDB Error:", error.message);
    }
};


ConnectDB();
module.exports = ConnectDB;