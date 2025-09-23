const mongoose = require('mongoose')


const userSchema = mongoose.Schema({
    fullname: String,
    email: String,
    password: String,
    profilepic: {
        type: String,
        default: "default.jpg"
    },
    posts: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "post"
    }]
})


const user = mongoose.model("user", userSchema)
module.exports = user
