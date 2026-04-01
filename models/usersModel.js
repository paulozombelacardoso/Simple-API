import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required field"],
        trim: true,
        unique: [true, "Email must be unique"],
        minLenght: [5, "Email must be at least 5 characters long"],
        lowercase: true,
    },
    password: {
        type: String,
        required: [true, "Password is required field"],
        trim : true,
        Select: false,
    },
    verified: {
        type: Boolean,
        default: false,
    },
    verificationCode: {
        type: String,
        select: false,
    },
    verificationCodeValidation: {
        type: Number,
        select: false,
    },
    forgotPasswordCode: {
        type: String,
        select: false,
    },
    forgotPasswordCodeValidation: {
        type: Number,
        select: false,
    },
},
{
    timestamps: true
});

export default mongoose.model("User", userSchema);