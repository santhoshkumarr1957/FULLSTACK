const mongoose = require("mongoose")
const userSchema = new mongoose.Schema({
    name:{
        type:String,
        require:true,
        trim:true,
        minlength:[3,"Name should be minimum 3 letters"]
    },
    email:{
        type:String,
        require:true,
        trim:true,
        lowercase:true,
        unique:true
    },
    password:{
        type:String,
        require:true,
        minlength:[8,"password should be minimum of length 8"]
    },
    age:{
        type:Number,
        require:true,
    },
    role:{
        type:String,
        default:"user"
    },
    profilePhotoKey:{
        type:String,
        default:null
    }
})
module.exports = mongoose.model("User",userSchema)