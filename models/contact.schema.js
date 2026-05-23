

import mongoose from "mongoose";


let contactSchema = new mongoose.Schema({
    role: {
        type: String,
    },
    name: {
        type: String,
      
    },
    contact: {
        type: String,
        required: true
    },
    address: {
        type: String,
    },
    about_contact: {
        type: String,
    },
    services: {
        type: String,
    },
    location: {
        type: String,
    },
    image:{  
        data: Buffer,
        contentType: String,
    },
    author:{
        type:String,
    },
    author_name:{
        type:String,
    },
    verification:{
        type:Boolean,
    },
    publishedAt: {
        type: Date,
        default: Date.now,
    },
});

export const ContactDB = mongoose.model('Contact', contactSchema);