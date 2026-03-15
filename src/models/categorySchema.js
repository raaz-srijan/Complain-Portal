const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({

    name:{
        type:String,
        required:true,
        trim:true,
        unique:true,
        minlength:3,
        maxlength:60
    },

    description:{
        type:String,
        trim:true
    },
    
    isActive:{
        type:Boolean,
        default:true,
    },

}, {timestamps:true});

module.exports = mongoose.model("Category", categorySchema)