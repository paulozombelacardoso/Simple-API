import validator from "../middlewares/validator.js";
import hashing from "../utils/hashing.js";
import User from "../models/usersModel.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

async function signUp(req, res) 
{
    const {email, password} = req.body;
    try {
        const {error, value} = validator.signUpSchema.validate({email, password});
        if (error)
        {
            return res.status(401).json({sucess: false, message: error.details[0].message}); 
        }
        const existingUser = await User.findOne({email});
        if  (existingUser){
            return res.status(409).json({sucess: false, message: "Email aalready exists"});
        }
        const hashedPassword = await hashing.dohash(password, 10);

        // Create the user in the database (this part is not implemented here, but you would typically save the user with the hashed password)
        const newUser = new User({
            email,
            password: hashedPassword,

        });
        const result = await newUser.save();
        result.password = undefined;
        res.status(201).json({sucess: true, message: "Your account has been created Successfully", user: result});
    } catch (error) {
        console.log(`Error in signUp: ${error}`);
        res.status(500).json({message: "Internal server error"});
    }
}

async function signIn(req, res) 
{
    const {email, password} = req.body;
    try {
        const {error, value} = validator.signInSchema.validate({email, password});
        if (error) {
            return res.status(401).json({success: false, message: error.details[0].message});
        }
        // Proceed with sign-in logic
        const existingUser = await User.findOne({email}).select("+password");
        if (!existingUser)
        {
            return res.status(401).json({success: false, message: "User not exists"});
        }
        const isPasswordValid = await hashing.doHashValidation(password, existingUser.password);
        if (!isPasswordValid)
        {
            res.status(401).json({sucess: false, message: "Invalid password"});
        }
        const token = jwt.sign({
            UserId: existingUser._id,
            email: existingUser.email,
            verfied: existingUser.verified,
        }, JWT_SECRET, {expiresIn: "8h"});

        res.cookie('Authorization', 'Bearer ' + token, { expires: new Date(Date.now() + 8 * 3600000),
            httpOnly: process.env.NODE_ENV === 'production', secure: process.env.NODE_ENV === 'production',
            secure: process.env.NODE_ENV === 'production',
         }).json({
            sucess: true,
            message: "Sign-in successful",
            token: token,
         });
    } catch (error) {
        console.log(`Error in signIn: ${error}`);
        res.status(500).json({message: "Internal server error"});
    }    
}

async function signOut(req, res)
{
    try {
        res.status(200).clearCookie('Authorization').json({success: true, message: "Sign-out successful"});
    } catch (error) {
        console.log(`Error in signOut: ${error}`);
        res.status(500).json({message: "Internal server error"});
    }
}

async function sendVerificationEmail(req, res)
{
    const {email} = req.body;
    try {
        const existingUser = await User.findOne({email});
        if (!existingUser)
        {
            return res.status(404).json({sucess: false , message: "User not found"});
        }
    } catch (error) {
        console.log(`Error in sendVerificationEmail: ${error}`);
        res.status(500).json({message: "Internal server error"});
    }
}

export default { signUp, signIn, signOut, sendVerificationEmail};