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


const updateuserprofile = async(req,res,next) => {
    try{
        const {id,name,email,age} = req.body
        const update = {}
        
        if(id===undefined){
            return res.status(400).json({
                success:false,
                message:"Need id to update"
            })
        }
        if(name!==undefined) update.name=name
        if(email!==undefined) update.email=email
        if(age!==undefined) update.age=age
        
        if(Object.keys(update).length===0){
            return res.status(400).json({
                success:false,
                message:"No values to be updated"
            })
        }

        const updateuser = await User.findByIdAndUpdate(id,
            update,{
                new:true,
                runValidators:true
            }
        ).select("-password")

        
        if(!updateuser){
            return res.status(400).json({
                success:false,
                message:"no user found"
            })
        }

        res.status(200).json({
            success:true,
            message:"data update successful"
        })
    }catch(error){
        next(error)
    }
}
module.exports= {getUsers ,getUserbyId ,updateuserprofile}