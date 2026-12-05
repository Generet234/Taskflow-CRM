import mongoose from "mongoose";
import {mongoURI} from './env'

export const connectDB = async () : Promise<void> =>{
    try{
        await mongoose.connect(mongoURI)
        console.log("MongoDB Connected");
    }
    catch(err){
        console.error(err);
        process.exit(1);
    }
}