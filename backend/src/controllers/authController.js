import bcrypt from "bcrypt";
import User from "../models/userModel.js";
import jwt from "jsonwebtoken"

const signup = async (req, res, next) => {
    try {
        const {name, email, password} = req.validatedBody;

        if(password.length < 8){
            return res.status(400).json({
                message: "Password length should be atleast 8"
            });
        }
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(409).json({
                message: "User already exists"
            });
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email, 
            password: passwordHash
        });

        res.status(201).json({
            message: "User registered successfully"
        });
        
    } catch(error){
        next(error);
    }
}

const login = async (req, res, next) => {
    try{
        const { email, password } = req.validatedBody;
        const user = await User.findOne({email}).select("+password");
        if(!user){
            return res.status(401).json({
                message: "User does not exits"
            })
        }

        const match_password = await bcrypt.compare(password, user.password);
        if(!match_password){
            return res.status(401).json({
                message: "Invalid Email or Password"
            });
        }
        const token = jwt.sign(
            {userId: user._id},
            process.env.JWT_SECRET,
            {expiresIn: "1d"}
        );

        return res.status(200).json({
            message: "Log in succesfull",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        })

    } catch(error){
        next(error);
    }
}

export {signup, login};