import express, {NextFunction, Request, Response} from 'express';
import cors from 'cors';
import {AppError, errorHandler} from "./middlewares/error.middleware";
const app = express();
app.use(cors())

app.use(express.json());

app.get("/health", (req:Request, res:Response)=>{
    res.status(200).json({message:"Health"});
})

app.use(errorHandler)

app.use((_req: Request, _res: Response, next: NextFunction) => {
    next(new AppError("Route not found", 404));
});

export default app;
