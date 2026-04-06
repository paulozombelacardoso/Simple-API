import express from 'express'
import 'dotenv/config';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';


import authRouter from './router/authRouter.js';
import postRouter from './router/postRouter.js';

const app = express();
app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use('/api/auth', authRouter);
app.use('/api/posts', postRouter);

connectDB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, (error) =>
{
    if (error){
        console.log("Error starting server: ", error);
    }
    console.log(`Server is running on port ${PORT}`);
});