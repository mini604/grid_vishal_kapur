const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    shopifyProductId:{
        type:String,
        required:true,
        trim:true
    },
    title: {
        type:String,
        required:true,
        trim:true,
    },
    image: {
        type:String,
        default:"",
    },
    productUrl: {
        type:String,
        required:true,
        trim:true
    },
    
},

    {_id:false}
);

const videoSchema = new mongoose.Schema(
    {
        collection: {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Collection",
            required:true,
            index:true
        },
        videoUrl:{
            type:String,
            default:"",
            trim:true
        },
        posterUrl:{
            type:String,
            default:"",
            trim:true
        },
        products:{
            type:[productSchema],
            default:[]
        }
    },
    { timestamps:true }
);



module.exports = mongoose.model("Video", videoSchema);