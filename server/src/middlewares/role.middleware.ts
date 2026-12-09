// import {NextFunction, Request,Response } from "express";
// import {AppError} from "./error.middleware";
//
// type roleType = 'owner' | 'manager' | 'member'
//
//
// export function roleMiddleware(...allowedRoles: roleType[]) {
//     return (req: Request, res: Response, next: NextFunction) => {
//         try{
//             if(!req.user){
//                 return next(new AppError('Unathorized', 401))
//             }
//             if(!allowedRoles.includes(req.user?.role)){
//                 return next(new AppError('Forbidden: insufficient permissions', 403))
//             }
//             return next()
//         }
//         catch(err){
//             if(err instanceof AppError){
//                 return next(err)
//             }
//             return next(new AppError('Something went wrong', 500))
//         }
//     }
// }