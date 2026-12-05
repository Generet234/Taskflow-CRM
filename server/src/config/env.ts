import dotenv from "dotenv";
import jwt from 'jsonwebtoken';

type JwtExpiresIn = NonNullable<jwt.SignOptions['expiresIn']>;
dotenv.config();

if(!process.env.MONGO_URI || !process.env.JWT_SECRET_ACCESS || !process.env.JWT_EXPIRES_IN || !process.env.JWT_SECRET|| process.env.JWT_SECRET.trim() === "" ||!process.env.JWT_EXPIRES_IN_ACCESS || !process.env.JWT_EXPIRES_IN_REFRESH || !process.env.JWT_SECRET_REFRESH|| process.env.MONGO_URI.trim() === '' || process.env.JWT_SECRET_ACCESS.trim() === "" || process.env.JWT_SECRET_REFRESH.trim() === "") {
    throw new Error('Something went wrong with settings');
}
export const port : number = Number(process.env.PORT) || 3000
export const mongoURI: string = String(process.env.MONGO_URI);
export const jwtSecretAccess: string = String(process.env.JWT_SECRET_ACCESS);
export const jwtSecretRefresh: string = String(process.env.JWT_SECRET_REFRESH);

export const jwtExpiresInAccess: JwtExpiresIn =
    process.env.JWT_EXPIRES_IN_ACCESS as JwtExpiresIn;

export const jwtExpiresInRefresh: JwtExpiresIn =
    process.env.JWT_EXPIRES_IN_REFRESH as JwtExpiresIn;

