import DB_URL from "./DB_URL.js";
import mongoose from "mongoose";

DB_URL

export let userSchema=new mongoose.Schema({
    name:{
        type:String,
    },
    email:{
        type:String,
    },
    phone:{
        type:Number,
    },
    broker:{
        type:Boolean,
        require:true,
    },
    password:{
        type:String,
        require:true,
    },
    verification:{
        type:Boolean,
        default: false,
    },
    accountCreatAt:{
        type:Date,
        default:Date.now,
    }
})
export let User=mongoose.model('User',userSchema);