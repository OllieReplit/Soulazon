import express from "express";
import fs from "fs";

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static("public"));

const DB_FILE = "./db.json";
function loadDB() { return JSON.parse(fs.readFileSync(DB_FILE,"utf8")); }
function saveDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db,null,2)); }

app.get("/api/products",(req,res)=>{ const db=loadDB(); res.json(db.products); });
app.get("/api/account/:user",(req,res)=>{
  const db=loadDB();
  const user=req.params.user;
  if(!db.accounts[user]) db.accounts[user]={balance:0, orders:[]};
  saveDB(db);
  res.json(db.accounts[user]);
});

app.post("/api/checkout",(req,res)=>{
  const {user,itemId}=req.body;
  const db=loadDB();
  if(!db.accounts[user]) db.accounts[user]={balance:0, orders:[]};
  const account=db.accounts[user];
  const product=db.products.find(p=>p.id===itemId);
  if(!product) return res.status(400).json({error:"Product not found"});
  if(account.balance<product.price) return res.status(400).json({error:"Not enough souls"});
  account.balance-=product.price;
  account.orders.push(product);
  saveDB(db);
  res.json({success:true,balance:account.balance});
});

app.post("/api/topup",(req,res)=>{
  const {user,amount}=req.body;
  const db=loadDB();
  if(!db.accounts[user]) db.accounts[user]={balance:0, orders:[]};
  db.accounts[user].balance+=amount;
  saveDB(db);
  res.json({balance:db.accounts[user].balance});
});

app.post("/api/saveDB",(req,res)=>{
  const {products}=req.body;
  if(!products) return res.status(400).json({error:"No products sent"});
  const db=loadDB();
  db.products=products;
  saveDB(db);
  res.json({success:true});
});

app.listen(PORT,()=>console.log(`💀 Soulazon running on port ${PORT} 💀`));
