import validator from "../middlewares/validator.js";
import hashing from "../utils/hashing.js";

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
            return res.status(409).json({sucess: false, message: "Email already in use"});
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
export default { signUp };