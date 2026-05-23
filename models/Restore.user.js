import mongoose from "mongoose";
import DB_CONNECT from "./DB_URL.js";


DB_CONNECT

let restoreUser=new mongoose.Schema({
    
    email:{
        type: String,
        required: true,
        match: /.+\@.+\..+/
    },
    reason: {
        type: String,
        require: true,
    },
    restoreAccountAt: {
        type: Date,
        default: Date.now,
    },
})

export let RestoreAc=mongoose.model('RestoreAc',restoreUser);