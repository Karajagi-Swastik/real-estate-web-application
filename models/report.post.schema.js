import mongoose from "mongoose";

let reportPostSchema=new mongoose.Schema({
    user_id:{
        type:String,
    },
    post_id:{
        type:String,
    },
    reported_At:{
        type:Date,
        default:Date.now,
    },
})

export let reportPost=mongoose.model('reportPost',reportPostSchema); 