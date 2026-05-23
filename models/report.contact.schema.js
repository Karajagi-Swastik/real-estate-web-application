import mongoose from "mongoose";
let reportContactSchema=new mongoose.Schema({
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

export let reportContact=mongoose.model('report-contact',reportContactSchema);