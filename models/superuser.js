import mongoose from "mongoose";

let superuserSchema=new mongoose.Schema({
    name:{
        type:String,
        require:true,
    },
    email:{
        type:String,
        require:true,
    },
    password:{
        type:String,
        require:true,
    },
    role:{
        type:String,
        require:true,
    },
    createAt:{
        type:Date,
        default:Date.now,
    },
})

export let superuser=mongoose.model('superuser',superuserSchema);
