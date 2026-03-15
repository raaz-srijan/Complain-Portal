const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

  name:{
    type:String,
    required:true,
    trim:true
  },

  email:{
    type:String,
    required:true,
    unique:true,
    lowercase:true,
    trim:true,
  },

  password:{
    type:String,
    required:true,
    minlength:6,
    select:false
  },

  provider:{
    type:String,
    enum:["local","google"],
    default:"local"
  },

  roleId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Role",
    required:true
  },

  isVerified:{
    type:Boolean,
    default:false
  }

},{timestamps:true});

module.exports = mongoose.model("User", userSchema);