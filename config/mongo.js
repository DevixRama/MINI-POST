const mongoose = require("mongoose");

const uri = process.env.MONGODB_URI;


function connectDB() {
    mongoose.connect(uri)
        .then(() => console.log("MongoDB connected"))
        .catch(err => console.error("MongoDB connection error:", err));
}


module.exports = connectDB




