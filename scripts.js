const user = localStorage.getItem("soulazonUser")||"guest";

// Custom in-page notifications
function notify(message, duration=3000){
  const container=document.getElementById("soul-notifications");
  if(!container) return;
  const notif=document.createElement("div");
  notif.className="soul-notif";
  notif.innerHTML=`💀 ${message} 💀`;
  container.appendChild(notif);
  setTimeout(()=>notif.remove(),duration);
}

// Flying soul particles
function triggerExplosion(){
  const e=document.getElementById("soul-explosion");
  e.style.animation="none"; void e.offsetWidth; e.style.animation="explosion 0.8s forwards";
}
function spawnFlyingSouls(count=15){
  for(let i=0;i<count;i++){
    const soul=document.createElement("div"); 
    soul.className="soul-particle"; 
    soul.textContent="💀";
    soul.style.left=`${Math.random()*window.innerWidth}px`;
    soul.style.top=`${Math.random()*window.innerHeight}px`;
    soul.style.setProperty("--x",`${(Math.random()-0.5)*500}px`);
    soul.style.setProperty("--y",`${(Math.random()-0.5)*500}px`);
    document.body.appendChild(soul); 
    setTimeout(()=>soul.remove(),1000);
  }
}

// Login
function login(){ 
  const username=document.getElementById("username").value||"guest"; 
  localStorage.setItem("soulazonUser",username); 
  notify(`WELCOME ${username.toUpperCase()}`);
  setTimeout(()=>window.location.href="account.html",500);
}

// Load products with images
async function loadProducts(){
  const res=await fetch("/api/products");
  const products=await res.json();
  const container=document.getElementById("products");
  if(!container)return;
  container.innerHTML="";
  products.forEach(p=>{
    const div=document.createElement("div");
    div.style.border="3px dashed red"; 
    div.style.background="black"; 
    div.style.color="lime";
    div.style.padding="10px"; 
    div.style.margin="5px"; 
    div.style.display="inline-block"; 
    div.style.width="180px"; 
    div.style.verticalAlign="top";

    const img=document.createElement("img");
    img.src=p.image; img.alt=p.name; img.style.width="100%"; img.style.border="2px solid lime";

    const h3=document.createElement("h3"); h3.textContent=`💀 ${p.name.toUpperCase()} 💀`;
    const pTag=document.createElement("p"); pTag.textContent=`PRICE: ${p.price} SOULS 💀`;
    const btn=document.createElement("button"); btn.textContent="BUY OR DIE"; btn.onclick=()=>checkout(p.id);

    div.appendChild(img); div.appendChild(h3); div.appendChild(pTag); div.appendChild(btn);
    container.appendChild(div);
  });
}

// Checkout
async function checkout(itemId){
  const res=await fetch("/api/checkout",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({user,itemId})
  });
  const data=await res.json();
  if(data.error) notify(data.error);
  else { 
    notify(`PURCHASE SUCCESS! NEW BALANCE: ${data.balance}`);
    loadAccount(); triggerExplosion(); spawnFlyingSouls();

    // Jevil chase balance
    const balanceEl=document.getElementById("balance");
    const jevil=document.getElementById("jevil");
    if(balanceEl && jevil){
      const rect=balanceEl.getBoundingClientRect();
      jevil.style.transition="all 0.5s ease";
      jevil.style.left=`${rect.left + rect.width/2}px`;
      jevil.style.top=`${rect.top - 50}px`;
      setTimeout(()=>jevil.style.transition="none",600);
    }
  }
}

// Top-up souls
async function topUp(amount){
  const res=await fetch("/api/topup",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({user,amount})
  });
  const data=await res.json();
  notify(`TOP-UP SUCCESS! NEW BALANCE: ${data.balance}`);
  loadAccount(); triggerExplosion(); spawnFlyingSouls();
}

// Load account info
async function loadAccount(){
  const res=await fetch(`/api/account/${user}`);
  const account=await res.json();
  const balanceEl=document.getElementById("balance");
  if(balanceEl) balanceEl.textContent=`💀 BALANCE: ${account.balance} SOULS 💀`;
  const ordersEl=document.getElementById("orders");
  if(ordersEl) ordersEl.innerHTML=account.orders.map(o=>`<li>☠️ ${o.name.toUpperCase()} ☠️</li>`).join("");
}

// Admin products
async function loadAdminProducts(){
  const res=await fetch("/api/products");
  const products=await res.json();
  const container=document.getElementById("admin-products");
  if(!container)return;
  container.innerHTML="";
  products.forEach(p=>{
    const div=document.createElement("div");
    div.style.border="2px solid red"; 
    div.style.padding="5px"; 
    div.style.margin="5px"; 
    div.style.background="black"; 
    div.style.color="lime";
    div.innerHTML=`<strong>💀 ${p.name.toUpperCase()} 💀</strong> - ${p.price} Souls 
      <button onclick="removeProduct(${p.id})" style="background:red;color:black;">DELETE ☠️</button>`;
    container.appendChild(div);
  });
}

// Admin add/remove
async function addProduct(){
  const name=document.getElementById("new-name").value;
  const price=parseInt(document.getElementById("new-price").value);
  if(!name||isNaN(price)){notify("ENTER VALID NAME & PRICE");return;}
  const res=await fetch("/api/products"); const products=await res.json();
  const newId=products.length?Math.max(...products.map(p=>p.id))+1:1;
  products.push({id:newId,name,price,image:""}); // empty image for now
  await fetch("/api/saveDB",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({products})});
  notify(`PRODUCT SUMMONED: ${name.toUpperCase()}`);
  document.getElementById("new-name").value=""; document.getElementById("new-price").value="";
  loadAdminProducts(); triggerExplosion(); spawnFlyingSouls();
}

async function removeProduct(id){
  const res=await fetch("/api/products"); const products=await res.json();
  const newProducts=products.filter(p=>p.id!==id);
  await fetch("/api/saveDB",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({products:newProducts})});
  notify("PRODUCT DESTROYED");
  loadAdminProducts(); triggerExplosion(); spawnFlyingSouls();
}

// Jevil chaos movement
function jevilChaos(){
  const jevil=document.getElementById("jevil");
  if(!jevil) return;
  for(let i=0;i<10;i++){
    const soul=document.createElement("div"); 
    soul.className="soul-particle"; soul.textContent="💀";
    soul.style.left=`${jevil.offsetLeft+Math.random()*100-50}px`; 
    soul.style.top=`${jevil.offsetTop+Math.random()*100-50}px`;
    soul.style.setProperty("--x",`${(Math.random()-0.5)*600}px`); 
    soul.style.setProperty("--y",`${(Math.random()-0.5)*600}px`);
    document.body.appendChild(soul); 
    setTimeout(()=>soul.remove(),1000);
  }
  jevil.style.left=`${Math.random()*80+10}%`;
  jevil.style.bottom=`${Math.random()*60+10}%`;
}

setInterval(jevilChaos,1000);

window.addEventListener("DOMContentLoaded",()=>{
  if(document.getElementById("products")) loadProducts();
  if(document.getElementById("balance")) loadAccount();
  if(document.getElementById("admin-products")) loadAdminProducts();
});
