import mongoose from "mongoose";

let postSchema=new mongoose.Schema({
    title:{
        type:String,
    },
    description:{
        type:String,
    },
    contact_details:{
        type:String,
    },
    location:{
        type:String,
    },
    price:{
        type:Number,
    },
    status:{
        type:String,
    },
    media:[{
        data:Buffer,
        contentType:String,
    }],
    dealer:{
        type:String,
    },
    verification:{
        type:Boolean,
    },
    dealer_name:{
        type:String,
    },
    uploadedAt:{
        type:Date,
        default:Date.now,
    },
})

export let post=mongoose.model('post',postSchema);