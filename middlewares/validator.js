import joi from "joi";

const signUpSchema = joi.object({
    email: joi.string().
    min(5).
    max(60).
    email({
        tlds: ['com', 'net', 'org', 'edu', 'gov']
    }).
    required(),
    password: joi.string().min(6).required().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{6,}$'))
});

const signInSchema = joi.object({
    email: joi.string().
    min(5).
    max(60).
    email({
        tlds: ['com', 'net', 'org', 'edu', 'gov']
    }).
    required(),
    password: joi.string().min(6).required().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{6,}$'))
});


const acceptCodeSchema = joi.object({
        email: joi.string().
    min(5).
    max(60).
    email({
        tlds: ['com', 'net', 'org', 'edu', 'gov']
    }),
    providedCode: joi.number().required()
});

const changePasswordSchema = joi.object({
    newPassword: joi.string().min(6).required().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{6,}$')),
    oldPassword: joi.string().min(6).required().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{6,}$'))
});

const createPostSchema = joi.object({
    title: joi.string().min(3).max(100).required(),
    description: joi.string().min(3).max(1000).required(),
    userId: joi.string().required(),
});

const updatePostSchema = joi.object({
    title: joi.string().min(3).max(100),
    description: joi.string().min(3).max(1000),
});

export default {signUpSchema, signInSchema, acceptCodeSchema, changePasswordSchema, createPostSchema, updatePostSchema};