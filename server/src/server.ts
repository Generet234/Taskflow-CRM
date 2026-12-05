import app from './app'
import {connectDB} from './config/db'
import {port} from "./config/env"
export const server = async ()=>{
    try{
        await connectDB()
        const httpServer = app.listen(port, () => {
            console.log(`Server started on port: ${port}`);
        }).on('error', (err: Error) => {
            console.error(err);
            process.exit(1);
        })
    }
    catch(err){
        console.error(err)
        process.exit(1)
    }
}
server()
