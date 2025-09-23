const mongoose = require('mongoose')


const postSchema = mongoose.Schema({

    userid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },
    content: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now // Sets default time when a post is created
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        default: [],
        ref: "user"
    }]
})


const post = mongoose.model("post", postSchema)
module.exports = post
