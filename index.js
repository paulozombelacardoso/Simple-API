import express from 'express'
import 'dotenv/config';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';

mongoose.set('strictQuery', false);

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

mongoose.connect(process.env.MONGODB_URI).then(()=>{
    console.log("✅ Connected to MongoDB");
}).catch((error)=>{
    console.error("❌ Error connecting to MongoDB: ", error);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, (error) =>
{
    if (error){
        console.log("Error starting server: ", error);
    }
    console.log(`Server is running on port ${PORT}`);
});