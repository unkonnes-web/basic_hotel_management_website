const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const STORE = "stayease_hotel_v1";
const seed = {
 rooms:[
  {id:101,type:"Deluxe",price:2800,status:"Available",beds:"1 King Bed",floor:"1"},
  {id:102,type:"Standard",price:1800,status:"Occupied",beds:"1 Queen Bed",floor:"1"},
  {id:103,type:"Suite",price:4500,status:"Available",beds:"1 King Bed",floor:"2"},
  {id:104,type:"Standard",price:1800,status:"Maintenance",beds:"1 Queen Bed",floor:"1"},
  {id:201,type:"Deluxe",price:2800,status:"Occupied",beds:"1 King Bed",floor:"2"},
  {id:202,type:"Family",price:3800,status:"Available",beds:"2 Queen Beds",floor:"2"}
 ],
 customers:[
  {id:1,name:"Aarav Sharma",email:"aarav@example.com",phone:"9876543210"},
  {id:2,name:"Priya Mehta",email:"priya@example.com",phone:"9876501234"},
  {id:3,name:"Rohan Patil",email:"rohan@example.com",phone:"9822012345"}
 ],
 bookings:[
  {id:"BK-1001",customerId:1,roomId:102,checkin:"2026-12-20",checkout:"2026-12-24",amount:7200,status:"Checked-in",payment:"Paid"},
  {id:"BK-1002",customerId:2,roomId:201,checkin:"2026-12-21",checkout:"2026-12-23",amount:5600,status:"Confirmed",payment:"Pending"},
  {id:"BK-1003",customerId:3,roomId:103,checkin:"2026-12-26",checkout:"2026-12-28",amount:9000,status:"Confirmed",payment:"Paid"}
 ]
};
let data;
try { data = JSON.parse(localStorage.getItem(STORE)) || structuredClone(seed); } catch { data = JSON.parse(JSON.stringify(seed)); }
const save = () => localStorage.setItem(STORE,JSON.stringify(data));
const money = n => "₹"+Number(n||0).toLocaleString("en-IN");
const customer = id => data.customers.find(c=>c.id===Number(id));
const room = id => data.rooms.find(r=>r.id===Number(id));
const initials = name => (name||"?").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();
const fmt = d => d ? new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "—";
const safe = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function setPage(name){$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));$$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===name));$("#pageCrumb").textContent=name[0].toUpperCase()+name.slice(1);$("#pageTitle").innerHTML=({dashboard:'Good morning, Admin <span>✦</span>',rooms:'Room management',bookings:'Booking management',customers:'Guest directory',payments:'Payments overview'})[name];$("#pageSubtitle").textContent=({dashboard:"Here’s what’s happening at your hotel today.",rooms:"Manage room types, rates and availability.",bookings:"View and manage guest reservations.",customers:"Keep guest contact information organised.",payments:"Track paid and outstanding booking amounts."})[name];$("#sidebar").classList.remove("open");render()}
$$(".nav-link").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.goto)));
$("#mobileMenu").onclick=()=>$("#sidebar").classList.toggle("open");
$("#today").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
$("#year").textContent=new Date().getFullYear();

function render(){
 const available=data.rooms.filter(r=>r.status==="Available").length, occupied=data.rooms.filter(r=>r.status==="Occupied").length, maintenance=data.rooms.filter(r=>r.status==="Maintenance").length, total=data.rooms.length;
 $("#totalRooms").textContent=total;$("#availableRooms").textContent=available;$("#occupiedRooms").textContent=occupied;
 $("#activeBookings").textContent=data.bookings.filter(b=>["Confirmed","Checked-in"].includes(b.status)).length;
 $("#legendAvailable").textContent=available;$("#legendOccupied").textContent=occupied;$("#legendMaintenance").textContent=maintenance;
 const pct=total?Math.round(occupied/total*100):0;$("#occupancyPercent").textContent=pct+"%";$("#donut").style.background=`conic-gradient(#6d5ce8 ${pct*3.6}deg,#eae9f2 0deg)`;
 const recent=[...data.bookings].slice(-5).reverse();
 $("#recentBookings").innerHTML=recent.length?recent.map(bookingRow).join(""):emptyRow(6,"No bookings yet");
 renderRooms();renderBookings();renderCustomers();renderPayments();
}
function bookingRow(b){const c=customer(b.customerId),r=room(b.roomId);return `<tr><td><span style="font-weight:700;color:#6d5ce8">${safe(b.id)}</span></td><td><div class="guest-cell"><span class="mini-avatar">${safe(initials(c?.name))}</span>${safe(c?.name||"Guest")}</div></td><td>${r?`#${r.id} · ${safe(r.type)}`:"—"}</td><td>${fmt(b.checkin)}</td><td>${fmt(b.checkout)}</td><td>${money(b.amount)}</td><td><span class="status ${b.status.toLowerCase().replace(" ","-")}">${safe(b.status)}</span></td><td><div class="row-actions">${b.status==="Confirmed"?`<button class="tiny-btn" data-checkin="${safe(b.id)}">Check in</button>`:""}${b.status==="Checked-in"?`<button class="tiny-btn" data-checkout="${safe(b.id)}">Check out</button>`:""}<button class="tiny-btn" data-edit-booking="${safe(b.id)}">Edit</button></div></td></tr>`}
function emptyRow(n,msg){return `<tr><td class="empty" colspan="${n}">${msg}</td></tr>`}
function renderRooms(filter="All"){
 const list=data.rooms.filter(r=>filter==="All"||r.status===filter);
 $("#roomGrid").innerHTML=list.length?list.map(r=>`<article class="room-card"><div class="room-visual">▱</div><div class="room-info"><div><h3>Room ${r.id}</h3><p>${safe(r.type)} · Floor ${safe(r.floor)}</p></div><span class="status ${r.status.toLowerCase()}">${r.status}</span></div><div class="room-footer"><div><b class="room-price">${money(r.price)}</b><small> / night · ${safe(r.beds)}</small></div><div class="row-actions"><button class="tiny-btn" data-edit-room="${r.id}">Edit</button><button class="tiny-btn" data-delete-room="${r.id}">Delete</button></div></div></article>`).join(""):`<div class="panel empty">No rooms in this category.</div>`;
}
$$("[data-room-filter]").forEach(b=>b.addEventListener("click",()=>{$$("[data-room-filter]").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderRooms(b.dataset.roomFilter)}));
function renderBookings(){
 const q=($("#bookingSearch")?.value||"").toLowerCase();
 const rows=data.bookings.filter(b=>(b.id+" "+(customer(b.customerId)?.name||"")).toLowerCase().includes(q)).slice().reverse();
 $("#bookingRows").innerHTML=rows.length?rows.map(bookingRow).join(""):emptyRow(8,"No matching bookings found.");
}
function renderCustomers(){
 const q=($("#customerSearch")?.value||"").toLowerCase();
 const list=data.customers.filter(c=>(c.name+" "+c.email+" "+c.phone).toLowerCase().includes(q));
 $("#customerRows").innerHTML=list.length?list.map(c=>`<tr><td><div class="guest-cell"><span class="mini-avatar">${safe(initials(c.name))}</span>${safe(c.name)}</div></td><td>${safe(c.email)}</td><td>${safe(c.phone)}</td><td>${data.bookings.filter(b=>b.customerId===c.id).length}</td><td><div class="row-actions"><button class="tiny-btn" data-edit-customer="${c.id}">Edit</button><button class="tiny-btn" data-delete-customer="${c.id}">Delete</button></div></td></tr>`).join(""):emptyRow(5,"No customers found.");
}
function renderPayments(){
 const paid=data.bookings.filter(b=>b.payment==="Paid").reduce((s,b)=>s+Number(b.amount),0),pending=data.bookings.filter(b=>b.payment!=="Paid").reduce((s,b)=>s+Number(b.amount),0);
 $("#totalCollected").textContent=money(paid);$("#pendingAmount").textContent=money(pending);
 $("#paymentRows").innerHTML=data.bookings.length?[...data.bookings].reverse().map(b=>`<tr><td><b>${safe(b.id)}</b></td><td>${safe(customer(b.customerId)?.name||"Guest")}</td><td>${room(b.roomId)?`#${b.roomId}`:"—"}</td><td>${money(b.amount)}</td><td><span class="status ${b.payment.toLowerCase()}">${b.payment}</span></td><td>${b.payment==="Paid"?'<span style="color:#27966e;font-size:10px">Completed</span>':`<button class="tiny-btn" data-paid="${safe(b.id)}">Mark paid</button>`}</td></tr>`).join(""):emptyRow(6,"No payment records yet.");
}
$("#bookingSearch").addEventListener("input",renderBookings);$("#customerSearch").addEventListener("input",renderCustomers);

let modalMode="",editId=null;
function openModal(mode,item=null){
 modalMode=mode;editId=item?.id??null;const fields=$("#modalFields");let title="",html="";
 const input=(label,name,value="",type="text",full=false,required=true)=>`<div class="field ${full?"full":""}"><label>${label}</label><input name="${name}" type="${type}" value="${safe(value)}" ${required?"required":""}></div>`;
 const select=(label,name,opts,value,full=false)=>`<div class="field ${full?"full":""}"><label>${label}</label><select name="${name}" required>${opts.map(o=>`<option value="${safe(o)}" ${String(value)===String(o)?"selected":""}>${safe(o)}</option>`).join("")}</select></div>`;
 if(mode==="room"){title=item?"Edit room":"Add room";html=input("Room number","id",item?.id||"","number")+select("Room type","type",["Standard","Deluxe","Suite","Family"],item?.type||"Standard")+input("Price per night (₹)","price",item?.price||"","number")+select("Room status","status",["Available","Occupied","Maintenance"],item?.status||"Available")+input("Bed configuration","beds",item?.beds||"1 Queen Bed")+input("Floor","floor",item?.floor||"1","number")}
 if(mode==="customer"){title=item?"Edit customer":"Add customer";html=input("Full name","name",item?.name||"","text",true)+input("Email address","email",item?.email||"","email")+input("Phone number","phone",item?.phone||"","tel",true)}
 if(mode==="booking"){
  title=item?"Edit booking":"Create new booking";
  const customerOpts=data.customers.map(c=>({v:c.id,l:c.name}));
  const roomOpts=data.rooms.filter(r=>r.status==="Available"||r.id===item?.roomId).map(r=>({v:r.id,l:`${r.id} · ${r.type} (${money(r.price)}/night)`}));
  const customerSelect=`<div class="field full"><label>Guest</label><select name="customerId" required>${customerOpts.map(o=>`<option value="${o.v}" ${Number(item?.customerId)===o.v?"selected":""}>${safe(o.l)}</option>`).join("")}</select></div>`;
  const roomSelect=`<div class="field full"><label>Room</label><select name="roomId" required>${roomOpts.map(o=>`<option value="${o.v}" ${Number(item?.roomId)===o.v?"selected":""}>${safe(o.l)}</option>`).join("")}</select></div>`;
  html=customerSelect+roomSelect+input("Check-in date","checkin",item?.checkin||new Date().toISOString().slice(0,10),"date")+input("Check-out date","checkout",item?.checkout||"","date")+input("Total amount (₹)","amount",item?.amount||"","number")+select("Booking status","status",["Confirmed","Checked-in","Checked-out","Cancelled"],item?.status||"Confirmed")+select("Payment status","payment",["Pending","Paid"],item?.payment||"Pending");
 }
 $("#modalTitle").textContent=title;fields.innerHTML=html;$("#modalBackdrop").classList.add("show");
}
function closeModal(){$("#modalBackdrop").classList.remove("show")}
$("#closeModal").onclick=closeModal;$("#cancelModal").onclick=closeModal;$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
$("#modalForm").addEventListener("submit",e=>{
 e.preventDefault();const fd=new FormData(e.target),v=Object.fromEntries(fd.entries());
 if(modalMode==="room"){
  v.id=Number(v.id);v.price=Number(v.price);if(!editId&&data.rooms.some(r=>r.id===v.id))return toast("That room number already exists.");
  const old=room(editId);if(old)Object.assign(old,v);else data.rooms.push(v);
 }
 if(modalMode==="customer"){
  if(editId)Object.assign(customer(editId),v);else data.customers.push({...v,id:Math.max(0,...data.customers.map(c=>c.id))+1});
 }
 if(modalMode==="booking"){
  v.customerId=Number(v.customerId);v.roomId=Number(v.roomId);v.amount=Number(v.amount);
  if(!v.checkin||!v.checkout||v.checkout<=v.checkin)return toast("Check-out must be after check-in.");
  if(!editId&&room(v.roomId)?.status!=="Available")return toast("Selected room is not available.");
  if(editId){const old=data.bookings.find(b=>b.id===editId);Object.assign(old,v)}else{v.id="BK-"+(1001+Math.max(0,...data.bookings.map(b=>Number(b.id.split("-")[1])-1001))+1);data.bookings.push(v)}
  const r=room(v.roomId);if(r&&["Confirmed","Checked-in"].includes(v.status))r.status=v.status==="Checked-in"?"Occupied":"Available";
 }
 save();closeModal();e.target.reset();render();toast("Details saved successfully.");
});
$("#quickAdd").onclick=()=>data.customers.length?openModal("booking"):toast("Add a customer before creating a booking.");
$("#addBookingBtn").onclick=()=>data.customers.length?openModal("booking"):toast("Add a customer first.");
$("#addRoomBtn").onclick=()=>openModal("room");$("#addCustomerBtn").onclick=()=>openModal("customer");
document.addEventListener("click",e=>{
 const t=e.target;
 if(t.dataset.action==="booking")return data.customers.length?openModal("booking"):toast("Add a customer first.");
 if(t.dataset.action==="room")return openModal("room");
 if(t.dataset.action==="customer")return openModal("customer");
 if(t.dataset.editRoom)return openModal("room",room(t.dataset.editRoom));
 if(t.dataset.deleteRoom){const id=Number(t.dataset.deleteRoom);if(data.bookings.some(b=>b.roomId===id&&["Confirmed","Checked-in"].includes(b.status)))return toast("This room has an active booking.");if(confirm("Delete this room?")){data.rooms=data.rooms.filter(r=>r.id!==id);save();render();toast("Room deleted.")}}
 if(t.dataset.editCustomer)return openModal("customer",customer(t.dataset.editCustomer));
 if(t.dataset.deleteCustomer){const id=Number(t.dataset.deleteCustomer);if(data.bookings.some(b=>b.customerId===id))return toast("This customer has booking records.");if(confirm("Delete this customer?")){data.customers=data.customers.filter(c=>c.id!==id);save();render();toast("Customer deleted.")}}
 if(t.dataset.editBooking)return openModal("booking",data.bookings.find(b=>b.id===t.dataset.editBooking));
 if(t.dataset.checkin){const b=data.bookings.find(x=>x.id===t.dataset.checkin);b.status="Checked-in";if(room(b.roomId))room(b.roomId).status="Occupied";save();render();toast("Guest checked in.")}
 if(t.dataset.checkout){const b=data.bookings.find(x=>x.id===t.dataset.checkout);b.status="Checked-out";if(room(b.roomId))room(b.roomId).status="Available";save();render();toast("Guest checked out.")}
 if(t.dataset.paid){const b=data.bookings.find(x=>x.id===t.dataset.paid);b.payment="Paid";save();render();toast("Payment marked as paid.")}
});
$$("[data-action]").forEach(()=>{});render();
