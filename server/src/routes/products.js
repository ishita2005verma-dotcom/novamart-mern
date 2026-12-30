import {Router} from 'express';import Product from '../models/Product.js';import {protect,adminOnly} from '../middleware/auth.js';
const r=Router();
r.get('/',async(req,res,next)=>{try{const{search,category,sort}=req.query;let q={};if(search)q.name={$regex:search,$options:'i'};if(category&&category!=='All')q.category=category;let s=sort==='price-asc'?{price:1}:sort==='price-desc'?{price:-1}:{createdAt:-1};res.json(await Product.find(q).sort(s));}catch(e){next(e)}});
r.get('/:id',async(req,res,next)=>{try{const p=await Product.findById(req.params.id);if(!p)return res.status(404).json({message:'Product not found'});res.json(p);}catch(e){next(e)}});
r.post('/',protect,adminOnly,async(req,res,next)=>{try{res.status(201).json(await Product.create(req.body));}catch(e){next(e)}});
r.put('/:id',protect,adminOnly,async(req,res,next)=>{try{const p=await Product.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!p)return res.status(404).json({message:'Product not found'});res.json(p);}catch(e){next(e)}});
r.delete('/:id',protect,adminOnly,async(req,res,next)=>{try{await Product.findByIdAndDelete(req.params.id);res.json({message:'Product deleted'});}catch(e){next(e)}});
export default r;
