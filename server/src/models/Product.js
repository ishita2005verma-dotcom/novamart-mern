import mongoose from 'mongoose';
const schema=new mongoose.Schema({name:{type:String,required:true},description:{type:String,default:''},category:{type:String,default:'General'},price:{type:Number,required:true,min:0},image:{type:String,default:'https://placehold.co/600x400?text=NovaMart'},stock:{type:Number,default:10,min:0},featured:{type:Boolean,default:false}},{timestamps:true});
export default mongoose.model('Product',schema);
