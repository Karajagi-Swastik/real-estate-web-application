import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config();

const DB_URL=process.env.DB_URL

let DB_CONNECT=mongoose.connect(DB_URL).then(()=>{
    console.log("db is connected.....");
    
}).catch(err=>console.log(err))

export default DB_CONNECT;