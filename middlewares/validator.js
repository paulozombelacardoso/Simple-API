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

export default {signUpSchema, signInSchema};