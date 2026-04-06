import Post from "../models/postsModel.js";
import validator from "../middlewares/validator.js";

async function createPost(req, res) {
    const { title, description } = req.body;
    const { UserId } = req.user;
    try {
        const { error } = validator.createPostSchema.validate({ title, description, userId: UserId });
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }
        const newPost = new Post({
            title,
            description,
            userId: UserId,
        });
        const result = await newPost.save();
        res.status(201).json({ success: true, message: "Post created successfully", post: result });
    } catch (error) {
        console.log(`Error in createPost: ${error}`);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function getPosts(req, res) {
    const { page = 1, limit = 10 } = req.query;
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate("userId", "email");
        
        const count = await Post.countDocuments();

        res.status(200).json({
            success: true,
            posts,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
        });
    } catch (error) {
        //console.log(`Error in getPosts: ${error}`);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function updatePost(req, res) {
    const { id } = req.params;
    const { title, description } = req.body;
    const { UserId } = req.user;
    try {
        const { error } = validator.updatePostSchema.validate({ title, description });
        if (error) {
            return res.status(400).json({ success: false, message: error.details[0].message });
        }
        
        const post = await Post.findOne({ _id: id, userId: UserId });
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found or unauthorized" });
        }

        if (title) post.title = title;
        if (description) post.description = description;

        const result = await post.save();
        res.status(200).json({ success: true, message: "Post updated successfully", post: result });
    } catch (error) {
        //console.log(`Error in updatePost: ${error}`);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

async function deletePost(req, res) {
    const { id } = req.params;
    const { UserId } = req.user;
    try {
        const post = await Post.findOneAndDelete({ _id: id, userId: UserId });
        if (!post) {
            return res.status(404).json({ success: false, message: "Post not found or unauthorized" });
        }
        res.status(200).json({ success: true, message: "Post deleted successfully" });
    } catch (error) {
        //console.log(`Error in deletePost: ${error}`);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
}

export default { createPost, getPosts, updatePost, deletePost };
