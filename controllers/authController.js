import validator from "../middlewares/validator.js";
import hashing from "../utils/hashing.js";
import User from "../models/usersModel.js";
import TempUser from "../models/tempUserModel.js";
import jwt from "jsonwebtoken";
import transport from "../middlewares/sendEmail.js";

const JWT_SECRET = process.env.JWT_SECRET;
const HMAC_VERIFICATION_SECRET = process.env.HMAC_VERIFICATION_SECRET;

async function signUp(req, res) {
    let { email, password } = req.body;
    if (email) email = email.trim().toLowerCase();
    try {
        const { error, value } = validator.signUpSchema.validate({ email, password });
        if (error) {
            return res.status(401).json({ sucess: false, message: error.details[0].message });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ sucess: false, message: "Email already exists" });
        }
        const hashedPassword = await hashing.dohash(password, 10);

        const codeValue = Math.floor(100000 + Math.random() * 900000).toString();
        let info = await transport.sendMail({
            from: process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
            to: email,
            subject: "Verification Code",
            html: `<h1>Your verification code is: ${codeValue}</h1>`,
        });
        // console.log(`[DEBUG] Verification code for ${email}: ${codeValue}`);
        if (info.accepted && info.accepted.map(e => e.toLowerCase()).includes(email)) {
            const hashedCode = await hashing.hmacProcess(codeValue, HMAC_VERIFICATION_SECRET);
            await TempUser.findOneAndUpdate(
                { email },
                { 
                    password: hashedPassword, 
                    verificationCode: hashedCode, 
                    verificationCodeValidation: Date.now() 
                },
                { upsert: true, new: true }
            );
            return res.status(201).json({ sucess: true, message: "Verification code sent to your email" });
        }
        return res.status(400).json({ sucess: false, message: "Failed to send verification email" });
    } catch (error) {
        console.log(`Error in signUp: ${error}`);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function signIn(req, res) {
    const { email, password } = req.body;
    try {
        const { error, value } = validator.signInSchema.validate({ email, password });
        if (error) {
            return res.status(401).json({ success: false, message: error.details[0].message });
        }
        // Proceed with sign-in logic
        const existingUser = await User.findOne({ email }).select("+password");
        if (!existingUser) {
            return res.status(401).json({ success: false, message: "User not exists" });
        }
        const isPasswordValid = await hashing.doHashValidation(password, existingUser.password);
        if (!isPasswordValid) {
            res.status(401).json({ sucess: false, message: "Invalid password" });
        }
        const token = jwt.sign({
            UserId: existingUser._id,
            email: existingUser.email,
            verfied: existingUser.verified,
        }, JWT_SECRET, { expiresIn: "8h" });

        res.cookie('Authorization', 'Bearer ' + token, {
            expires: new Date(Date.now() + 8 * 3600000),
            httpOnly: process.env.NODE_ENV === 'production', secure: process.env.NODE_ENV === 'production',
            secure: process.env.NODE_ENV === 'production',
        }).json({
            sucess: true,
            message: "Sign-in successful",
            token: token,
        });
    } catch (error) {
        console.log(`Error in signIn: ${error}`);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function signOut(req, res) {
    try {
        res.status(200).clearCookie('Authorization').json({ success: true, message: "Sign-out successful" });
    } catch (error) {
        console.log(`Error in signOut: ${error}`);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function sendVerificationEmail(req, res) {
    let { email } = req.body;
    if (email) email = email.trim().toLowerCase();
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser && existingUser.verified) {
            return res.status(400).json({ sucess: true, message: "You are already verified" });
        }

        const tempUser = await TempUser.findOne({ email });
        if (!tempUser) {
            return res.status(404).json({ sucess: false, message: "No pending registration found" });
        }

        const codeValue = Math.floor(100000 + Math.random() * 900000).toString();
        let info = await transport.sendMail({
            from: process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
            to: email,
            subject: "Verification Code",
            html: `<h1>Your verification code is: ${codeValue}</h1>`,
        })
        //console.log(`[DEBUG] Resending verification code for ${email}: ${codeValue}`);

        if (info.accepted && info.accepted.map(e => e.toLowerCase()).includes(email)) {
            const hashedCode = await hashing.hmacProcess(codeValue, HMAC_VERIFICATION_SECRET);
            tempUser.verificationCode = hashedCode;
            tempUser.verificationCodeValidation = Date.now();
            await tempUser.save();
            return res.status(200).json({ sucess: true, message: "verification code sent to your email" });
        }
        return res.status(400).json({ sucess: false, message: "Failed to send verification email" });
    } catch (error) {
        console.log(`Error in sendVerificationEmail: ${error}`);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function verifyVerificationCode(req, res) {
    let { email, providedCode } = req.body;
    if (email) email = email.trim().toLowerCase();
    try {
        const { error, value } = validator.acceptCodeSchema.validate({ email, providedCode });
        if (error) {
            return res.status(401).json({ sucess: false, message: error.details[0].message });
        }
        const codeValue = providedCode.toString();
        const tempUser = await TempUser.findOne({ email });
        
        if (!tempUser) {
            return res.status(404).json({ sucess: false, message: "No pending registration found" });
        }

        if (Date.now() - tempUser.verificationCodeValidation > 5 * 60 * 1000) {
            return res.status(404).json({ sucess: false, message: "Verification code has expired" });
        }
        
        const hashedCodeValueResult = await hashing.hmacProcess(codeValue, HMAC_VERIFICATION_SECRET);
        if (hashedCodeValueResult === tempUser.verificationCode) {
            const newUser = new User({
                email: tempUser.email,
                password: tempUser.password,
                verified: true
            });
            await newUser.save();
            await TempUser.deleteOne({ email });
            return res.status(200).json({ sucess: true, message: "Your account has been created and verified successfully" });
        }
        return res.status(400).json({ sucess: false, message: "Invalid verification code" });
    } catch (error) {
        console.log(`Error in verifyVerificationCode: ${error}`);
        return res.status(500).json({ message: "Internal server error" });
    }
}

async function changePassword(req, res)
{
    const {UserId, verfied} = req.user;
    const  {oldPassword, newPassword} = req.body;
    try {
        const {error, value} = validator.changePasswordSchema.validate({oldPassword, newPassword});
        if (error)
        {
            return res.status(401).json({ sucess: false, message: error.details[0].message });   
        }
        if (!verfied)
        {
            return res.status(403).json({sucess: false, message: "you are not verfied user"});
        }
        const existingUser = await User.findOne({_id: UserId}).select("+password");
        if (!existingUser)
        {
            return res.status(404).json({sucess: false, message: "User not found"});
        }
        const result = await hashing.doHashValidation(oldPassword, existingUser.password);
        if (!result)
        {
            return res.status(401).json({sucess: false, message: "Invalid old password"});
        }
        const hashedNewPassword = await hashing.dohash(newPassword, 10);
        existingUser.password = hashedNewPassword;
        await existingUser.save();
        return res.status(200).json({sucess: true, message: "Password changed successfully"});
    } catch (error) {
         return res.status(500).json({ message: "Internal server error" });
    }
}

export default { signUp, signIn, signOut, sendVerificationEmail, verifyVerificationCode, changePassword };