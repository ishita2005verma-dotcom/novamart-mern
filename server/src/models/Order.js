import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},items:[{product:{type:mongoose.Schema.Types.ObjectId,ref:'Product'},name:String,image:String,price:Number,quantity:Number}],total:{type:Number,required:true},shipping:{name:String,address:String,city:String,postalCode:String},paymentMethod:{type:String,default:'COD'},status:{type:String,enum:['Placed','Processing','Shipped','Delivered','Cancelled'],default:'Placed'}},{timestamps:true});
export default mongoose.model('Order',schema);
