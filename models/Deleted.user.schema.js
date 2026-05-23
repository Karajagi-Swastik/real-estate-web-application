import DB_CONNECT from "./DB_URL.js";
import mongoose from "mongoose";

DB_CONNECT

let deletedUserSchema = new mongoose.Schema({
    name: {
        type: String,
        required:true,
    },
    email: {
        type: String,
        required: true,
        match: /.+\@.+\..+/
    },
    phone: {
        type: Number,
        
    },
    password: {
        type: String,

        required: true,
    },
    broker:{
        type:String,
        require:true,
    },
    verification:{
        type:String,
        require:true,
    },
    reason: {
        type: String,
        required: true,
    },
    accountDeletedAt: {
        type: Date,
        default: Date.now,
        expires:60*60*24*30,
    },
  
})

export let DeletedUser=mongoose.model('DeletedUser',deletedUserSchema); 