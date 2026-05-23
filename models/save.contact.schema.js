import mongoose from "mongoose";

let saveContactSchema=new mongoose.Schema({
    user_id:{
        type:String,
    },
    contact_id:{
        type:String,
    },
    save_At:{
        type:Date,
        default:Date.now,
    },
})


export let saveContact=mongoose.model('save contact',saveContactSchema);