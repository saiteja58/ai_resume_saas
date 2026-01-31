const express = require("express")
const mongoose = require('mongoose');
const UserModel = require("./Database/mongoDbSchema");
require('dotenv').config();
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")

main().catch(err => console.log(err));
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/resume_ai_saas');
  console.log("MongoDB connected");
}

const app = express()
const PORT = 3000

app.use(express.json());
app.use(express.urlencoded({extended:true}))
app.use(cookieParser());
const authMiddleware = (req,res,next)=>{
    const token = req.cookies.token;
    if(!token){
        return res.status(401).json({ message: "Unauthorized" });
    }

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    }
    catch(err){
        return res.status(401).json({ message: "Invalid token" });
    }
}





app.post("/user/register",async (req,res)=>{
    try{
        const {name, email, password} = req.body;
        if(!name || !email || !password){return res.status(400).json({message :"All feilds required"})};
        if(await UserModel.findOne({email})){return res.status(400).json({message :"User already exists"})}
        const hashPassword = await bcrypt.hash(password,10);
        const user = await UserModel.create({name,email,password:hashPassword});
        res.status(201).json({message :"User registered successfullt"});
    }
    catch(err){
        res.status(500).json({message :"Server error"});
    }
})

app.post("/user/login",async (req,res)=>{
    try{
        const {email, password} = req.body;
        if(!email || !password){return res.status(400).json({message:"All feilds are required"})}
        const user = await UserModel.findOne({email});
        if(!user){
            return res.status(400).json({message:"Invalid credentials"})
        }

        const isMatch = await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.send(400).json({message:"Invalid credentials"})
        }

        const token = jwt.sign(
            {userId:user._id},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        )
        res.cookie("token", token, {
            httpOnly: true,
            secure: false, // true in production (HTTPS)
            sameSite: "strict"
        });

        res.send("User login successful")
    }
    catch(err){
        res.status(500);
        res.send("server issue");
    }

})

app.post("/user/logout",authMiddleware,(req,res)=>{
    res.clearCookie("token");
    res.send("user logged out");
})


app.get("/profile",authMiddleware,async (req,res)=>{
    const user =  await UserModel.findById(req.userId)
    res.send(user);
})

app.post("/resume/upload",authMiddleware,(req,res)=>{
    // res.send("Upload resume here");
    
})





app.listen(PORT,()=>{
    console.log(`server is listeing at port ${PORT}`);
})