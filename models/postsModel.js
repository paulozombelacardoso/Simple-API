import mongoose from "mongoose";

const postSchema = mongoose.Schema({
    title: {
        type: String,
        required: [true, "Title is required field"],
        trim: true,
    },
    description: {
        type: String,
        required: [true, "Description is required field"],
        trim: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "UserId is required field"],
    }
},
{
    timestamps: true
});

export default mongoose.model("Post", postSchema);