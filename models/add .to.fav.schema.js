import mongoose from "mongoose";

let addFavPostSchema=new mongoose.Schema({
    user_id:{
        type:String,
    },
    post_id:{
        type:String,
    },
    addFavAt:{
        type:Date,
        default:Date.now,
    },
})
export let addFavPost=mongoose.model('addFavPost',addFavPostSchema);