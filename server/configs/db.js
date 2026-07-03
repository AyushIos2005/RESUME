import mongoose, { mongo } from "mongoose";

const connectDB = async () =>{
    try{
        mongoose.connection.on("connected",() => {console.log("Database is Connected Successfully")})

        let mongodbURI = process.env.MONGODB_URI;
        const projectName = 'resume-vgi';

      if(!mongodbURI){ 
         throw new Error("MONGODB_URI environment variable not set")

    }
    if(mongodbURI.endsWith('/')){
        mongodbURI = mongodbURI.slice(0,-1)
        
    }

    if(mongodbURI.endsWith('/')){
        mongodbURI = mongodbURI.slice(0,-1)
    }
        await mongoose.connect(`${mongodbURI}/${projectName}`)
    }

    catch(error){
        console.error("Error connecting to MongoDB : ",error)       
}
}

export default connectDB;