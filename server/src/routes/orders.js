import User from '../models/User.js';
import {Router} from 'express';import Order from '../models/Order.js';import Product from '../models/Product.js';import {protect,adminOnly} from '../middleware/auth.js';
const r=Router();
r.post('/',protect,async(req,res,next)=>{try{const{items,shipping,paymentMethod='COD'}=req.body;if(!items?.length||!shipping?.address)return res.status(400).json({message:'Cart and shipping address required'});let finalItems=[],total=0;for(const item of items){const p=await Product.findById(item.product);if(!p)return res.status(400).json({message:'Product unavailable'});const qty=Math.max(1,Math.floor(Number(item.quantity)||1));if(p.stock<qty)return res.status(400).json({message:`Insufficient stock: ${p.name}`});p.stock-=qty;await p.save();finalItems.push({product:p.id,name:p.name,image:p.image,price:p.price,quantity:qty});total+=p.price*qty;}const order=await Order.create({user:req.user.id,items:finalItems,shipping,total,paymentMethod});res.status(201).json(order);}catch(e){next(e)}});
r.get('/mine',protect,async(req,res,next)=>{try{res.json(await Order.find({user:req.user.id}).sort({createdAt:-1}));}catch(e){next(e)}});
r.get('/',protect,adminOnly,async(req,res,next)=>{try{res.json(await Order.find().populate('user','name email').sort({createdAt:-1}));}catch(e){next(e)}});
// ADMIN: UPDATE ORDER STATUS
r.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const allowedStatuses = [
      'Pending',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    ];

    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid order status'
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    order.status = status;

    await order.save();

    res.json(order);
  } catch (error) {
    next(error);
  }
});
// ADMIN DASHBOARD STATS
r.get('/admin/stats', protect, adminOnly, async (req, res, next) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProducts = await Product.countDocuments();

    const revenueResult = await Order.aggregate([
      {
        $match: {
          status: { $ne: 'Cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' }
        }
      }
    ]);

    const revenue = revenueResult[0]?.totalRevenue || 0;

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalOrders,
      totalUsers,
      totalProducts,
      revenue,
      recentOrders
    });
  } catch (error) {
    next(error);
  }
});
export default r;
