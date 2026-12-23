const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "data.json");
app.use(express.json({limit:"1mb"}));
app.use(express.static(__dirname));

const seedProducts = [
 {id:"p1",name:"Everyday Ceramic Coffee Set",category:"Home",price:1299,oldPrice:1799,rating:4.8,reviews:124,badge:"BESTSELLER",image:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=700",stock:18,description:"A simple ceramic set for your daily coffee ritual."},
 {id:"p2",name:"Studio Wireless Headphones",category:"Electronics",price:2499,oldPrice:3499,rating:4.6,reviews:89,badge:"POPULAR",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",stock:12,description:"Comfortable everyday wireless audio."},
 {id:"p3",name:"Minimal Leather Everyday Bag",category:"Fashion",price:1899,oldPrice:2599,rating:4.7,reviews:76,badge:"NEW",image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700",stock:9,description:"A versatile bag for everyday essentials."},
 {id:"p4",name:"Soft Knit Throw Blanket",category:"Home",price:1599,oldPrice:1999,rating:4.5,reviews:52,badge:"",image:"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700",stock:20,description:"A soft layer for a cosy home."},
 {id:"p5",name:"Classic Analog Wrist Watch",category:"Fashion",price:3299,oldPrice:4499,rating:4.9,reviews:210,badge:"TOP RATED",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",stock:7,description:"A timeless watch with a clean dial."},
 {id:"p6",name:"Portable Bluetooth Speaker",category:"Electronics",price:1999,oldPrice:2799,rating:4.4,reviews:63,badge:"",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700",stock:15,description:"Compact sound for your favourite spaces."},
 {id:"p7",name:"Botanical Skincare Gift Box",category:"Beauty",price:999,oldPrice:1399,rating:4.6,reviews:98,badge:"GIFT PICK",image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700",stock:24,description:"A thoughtful self-care gift set."},
 {id:"p8",name:"Modern Desk Lamp",category:"Home",price:2199,oldPrice:2899,rating:4.7,reviews:44,badge:"",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700",stock:10,description:"Warm lighting for a focused workspace."},
 {id:"p9",name:"Everyday Running Sneakers",category:"Fashion",price:2799,oldPrice:3699,rating:4.5,reviews:132,badge:"",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",stock:14,description:"Comfortable sneakers for daily movement."}
];
function readDB(){
 if(!fs.existsSync(DB_FILE)){const initial={products:seedProducts,users:[],orders:[]};fs.writeFileSync(DB_FILE,JSON.stringify(initial,null,2));return initial;}
 try{return JSON.parse(fs.readFileSync(DB_FILE,"utf8"))}catch{return {products:seedProducts,users:[],orders:[]}}
}
function writeDB(db){fs.writeFileSync(DB_FILE,JSON.stringify(db,null,2))}
function hashPassword(password){return crypto.createHash("sha256").update(password).digest("hex")}
function currentUser(req,db){const email=String(req.headers["x-user-email"]||"").toLowerCase();return db.users.find(u=>u.email===email)}
app.get("/api/health",(req,res)=>res.json({ok:true,service:"Mahogany Mart API"}));
app.get("/api/products",(req,res)=>{const db=readDB();let list=db.products;const q=String(req.query.q||"").toLowerCase();if(q)list=list.filter(p=>(p.name+" "+p.category+" "+(p.description||"")).toLowerCase().includes(q));res.json(list)});
app.get("/api/products/:id",(req,res)=>{const p=readDB().products.find(x=>x.id===req.params.id);if(!p)return res.status(404).json({message:"Product not found"});res.json(p)});
app.post("/api/auth/register",(req,res)=>{
 const {name,email,password}=req.body||{};if(!name||!email||!password||password.length<6)return res.status(400).json({message:"Enter your name, a valid email and a password of at least 6 characters."});
 const db=readDB(),normalized=String(email).trim().toLowerCase();if(db.users.some(u=>u.email===normalized))return res.status(409).json({message:"An account with this email already exists."});
 const user={id:crypto.randomUUID(),name:String(name).trim(),email:normalized,passwordHash:hashPassword(password)};db.users.push(user);writeDB(db);res.status(201).json({user:{id:user.id,name:user.name,email:user.email}});
});
app.post("/api/auth/login",(req,res)=>{
 const {email,password}=req.body||{};const db=readDB(),user=db.users.find(u=>u.email===String(email||"").trim().toLowerCase());
 if(!user||user.passwordHash!==hashPassword(String(password||"")))return res.status(401).json({message:"Email or password is incorrect."});
 res.json({user:{id:user.id,name:user.name,email:user.email}});
});
app.get("/api/orders/mine",(req,res)=>{const db=readDB(),user=currentUser(req,db);if(!user)return res.status(401).json({message:"Please sign in."});res.json(db.orders.filter(o=>o.userId===user.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)))});
app.post("/api/orders",(req,res)=>{
 const db=readDB(),user=currentUser(req,db);if(!user)return res.status(401).json({message:"Please sign in before checkout."});
 const {items, name, phone, address, city, pincode, payment}=req.body||{};
 if(!Array.isArray(items)||!items.length||!name||!phone||!address||!city||!pincode)return res.status(400).json({message:"Please complete all delivery details and add items."});
 if(!/^[0-9]{10}$/.test(String(phone))||!/^[0-9]{6}$/.test(String(pincode)))return res.status(400).json({message:"Enter a valid 10-digit phone number and 6-digit PIN code."});
 let total=0,orderItems=[];
 for(const line of items){const p=db.products.find(x=>x.id===line.productId),qty=Number(line.qty);if(!p||!Number.isInteger(qty)||qty<1)return res.status(400).json({message:"An item in your cart is invalid."});if(p.stock<qty)return res.status(409).json({message:`Only ${p.stock} left for ${p.name}.`});total+=p.price*qty;orderItems.push({productId:p.id,name:p.name,price:p.price,qty});}
 for(const line of orderItems){const p=db.products.find(x=>x.id===line.productId);p.stock-=line.qty;}
 const order={id:"MM"+Date.now().toString().slice(-8),userId:user.id,items:orderItems,total,delivery:{name,phone,address,city,pincode},payment:payment==="cod"?"Cash on delivery":"Demo online payment",status:"Order placed",createdAt:new Date().toISOString()};
 db.orders.push(order);writeDB(db);res.status(201).json({order});
});
// Simple admin demo endpoint. Protect this with real admin authentication before deployment.
app.post("/api/admin/products",(req,res)=>{const key=process.env.ADMIN_KEY;if(!key||req.headers["x-admin-key"]!==key)return res.status(403).json({message:"Admin access denied."});const {name,category,price,image,stock}=req.body||{};if(!name||!category||!Number(price)||!image)return res.status(400).json({message:"Name, category, price and image are required."});const db=readDB(),p={id:"p"+crypto.randomUUID(),name,category,price:Number(price),oldPrice:Number(req.body.oldPrice||price),rating:0,reviews:0,badge:"NEW",image,stock:Number(stock||0),description:req.body.description||""};db.products.push(p);writeDB(db);res.status(201).json(p)});
app.use("/api",(req,res)=>res.status(404).json({message:"API route not found"}));
app.listen(PORT,()=>console.log(`Mahogany Mart running at http://localhost:${PORT}`));
