import mongoose from "mongoose";

const tempUserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required field"],
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: [true, "Password is required field"],
        trim: true,
    },
    verificationCode: {
        type: String,
        required: true,
    },
    verificationCodeValidation: {
        type: Number,
        required: true,
    },
},
{
    timestamps: true
});

// Automatically delete the temporary user after 10 minutes
tempUserSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 });

export default mongoose.model("TempUser", tempUserSchema);
