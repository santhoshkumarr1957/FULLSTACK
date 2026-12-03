const User = require("../models/user")
const getUsers = async(req,res)=>{
    try{
        const user = await User.find().select("-password")
        res.status(200).json({
            success:true,
            message:"data fetched successfully",
            data:user
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:"faled to fetch"
        })
    }
}
const getUserbyId = async(req,res)=>{
    try{
        const userdatabyID = await User.find(req.user.id).select("-password")
        res.status(200).json({
            success:true,
            message:"data successfully fetched",
            data:userdatabyID
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message:"data fetch failed"
        }) 
    }
}
module.exports= {getUsers ,getUserbyId}