const User = require("../models/user")
const registerUser = async(req, res) =>{
    try{
        console.log("inside try")
        const { name, email, password, age} = req.body
        console.log("before missing")

        if(!name || !age|| !email || !password){
            return res.status(400).json({
                success:false,
                message:"fields are missing",
                
            })
        }
        const existinguser = await User.findOne({email})
        console.log(existinguser)

        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"user already exists",
                exist:true,
                
            })
        }

        const data = new User({
            name,
            email,
            password,
            age
        })
        console.log("inside try", data)
        

        await data.save()
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}
const loginUser=async(req,res)=>{
    try
    {
        const {email,password}=req.body
        const user=await User.findOne({email})
        if(!user)
        {
            return res.status(400).json({
                success:false,
                message:"The user not found"
            })
        }
        if(user.password!=password)
        {
            return res.status(400).json({
                success:false,
                message:"The password is wrong"
            })
        }
       
        return res.status(200).json({
          success:true,
          message:"the login successful",
          userdata:{
            id:user._id, 
            name:user.name,
            email:user.email, 
            password:user.password,
            age:user.age}
        })
    }
    catch(error){
        console.log(error)
    }
}
module.exports = {registerUser,loginUser}