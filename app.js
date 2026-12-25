const KEY="solodesk-data";
const data=JSON.parse(localStorage.getItem(KEY)||'{"clients":[],"invoices":[]}');
const app=document.getElementById("app"),modal=document.getElementById("modal"),content=document.getElementById("modalContent");
let view="overview";
const cash=n=>new Intl.NumberFormat("en-GH",{style:"currency",currency:"GHS"}).format(Number(n)||0);
const safe=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
function heading(k,t,d,a=""){return '<div class="eyebrow">'+k+'</div><div class="heading"><div><h1>'+t+'</h1><p>'+d+'</p></div>'+a+'</div>'}
function empty(t,d,b){return '<div class="empty"><strong>'+t+'</strong>'+d+'<br>'+b+'</div>'}
function table(rows){return '<div class="table-wrap"><table><thead><tr><th>INVOICE</th><th>CLIENT</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><b>'+safe(x.number)+'</b></td><td>'+safe(x.client)+'</td><td>'+cash(x.amount)+'</td><td><span class="pill '+x.status.toLowerCase()+'">'+x.status+'</span></td></tr>').join('')+'</tbody></table></div>'}
function render(){
 document.getElementById("crumb").textContent=view[0].toUpperCase()+view.slice(1);
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 if(view==="clients"){
  app.innerHTML=heading("YOUR PEOPLE","Clients","The people you work with, all in one place.",'<button class="primary" data-action="client">＋ Add client</button>')+'<div class="panel">'+(data.clients.length?'<div class="table-wrap"><table><thead><tr><th>CLIENT</th><th>EMAIL</th><th>PHONE</th></tr></thead><tbody>'+data.clients.map(c=>'<tr><td><div class="client"><span class="avatar">'+safe(c.name[0].toUpperCase())+'</span><b>'+safe(c.name)+'</b></div></td><td>'+safe(c.email||"—")+'</td><td>'+safe(c.phone||"—")+'</td></tr>').join('')+'</tbody></table></div>':empty("Your client list starts here","Add a client to keep their details close at hand.",'<button class="primary" data-action="client">＋ Add your first client</button>'))+'</div>';
 }else if(view==="invoices"){
  app.innerHTML=heading("GET PAID","Invoices","Create invoices and track what has been paid.",'<button class="primary" data-action="invoice">＋ New invoice</button>')+'<div class="panel">'+(data.invoices.length?table([...data.invoices].reverse()):empty("No invoices yet","Your invoices will appear here.",'<button class="primary" data-action="invoice">＋ Create invoice</button>'))+'</div>';
 }else{
  const paid=data.invoices.filter(x=>x.status==="Paid").reduce((s,x)=>s+Number(x.amount),0),due=data.invoices.filter(x=>x.status!=="Paid").reduce((s,x)=>s+Number(x.amount),0);
  app.innerHTML=heading("YOUR WORKSPACE","Good things are built one step at a time.","A clear view of your freelance business.")+'<div class="stats"><div class="stat"><small>Total clients</small><strong>'+data.clients.length+'</strong><em>Clients in your workspace</em></div><div class="stat"><small>Paid invoices</small><strong>'+cash(paid)+'</strong><em>Total marked as paid</em></div><div class="stat"><small>Awaiting payment</small><strong>'+cash(due)+'</strong><em>Unpaid invoice total</em></div></div><div class="two"><div class="panel"><h2>Recent invoices</h2>'+(data.invoices.length?table(data.invoices.slice(-5).reverse()):empty("No invoices yet","Create your first invoice to track client payments.",'<button class="primary" data-action="invoice">＋ Create invoice</button>'))+'</div><div class="panel"><h2>Quick actions</h2><div class="quick"><div><b>▤ &nbsp; Create an invoice</b><p>Send a clear breakdown of your work.</p></div><div><b>♙ &nbsp; Add a client</b><p>Keep important client details together.</p></div><div><b>⌁ &nbsp; Stay organised</b><p>Keep your freelance admin in one place.</p></div></div><div class="actions"><button class="primary" data-action="invoice">New invoice</button><button class="secondary" data-action="client">Add client</button></div></div></div>';
 }
}
function open(title,body){content.innerHTML='<div class="modal"><div class="modal-head"><h2>'+title+'</h2><button class="close" data-action="close">×</button></div>'+body+'</div>';modal.showModal()}
function clientForm(){open("Add a client",'<form id="clientForm"><div class="field"><label>Client or business name *</label><input name="name" required placeholder="e.g. Ama Mensah"></div><div class="field"><label>Email address</label><input name="email" type="email" placeholder="ama@example.com"></div><div class="field"><label>Phone number</label><input name="phone" placeholder="+233 ..."></div><div class="form-actions"><button type="button" class="secondary" data-action="close">Cancel</button><button class="primary">Save client</button></div></form>')}
function invoiceForm(){
 if(!data.clients.length){open("Add a client first",'<p>You need at least one client before creating an invoice.</p><div class="form-actions"><button class="primary" data-action="client">Add client</button></div>');return}
 const opts=data.clients.map(c=>'<option value="'+c.id+'">'+safe(c.name)+'</option>').join('');
 open("Create an invoice",'<form id="invoiceForm"><div class="field"><label>Client *</label><select name="client" required>'+opts+'</select></div><div class="field"><label>Invoice number</label><input name="number" required value="SD-'+String(data.invoices.length+1).padStart(4,"0")+'"></div><div class="field"><label>Issue date *</label><input name="date" type="date" required value="'+new Date().toISOString().slice(0,10)+'"></div><div class="field"><label>Description of work *</label><input name="description" required placeholder="e.g. Brand identity design"></div><div class="field"><label>Amount (GHS) *</label><input name="amount" type="number" min="0.01" step="0.01" required placeholder="1500.00"></div><div class="field"><label>Payment status</label><select name="status"><option>Pending</option><option>Paid</option></select></div><div class="form-actions"><button type="button" class="secondary" data-action="close">Cancel</button><button class="primary">Create invoice</button></div></form>')
}
document.addEventListener("click",e=>{
 const nav=e.target.closest("[data-view]");if(nav){view=nav.dataset.view;render();return}
 const a=e.target.closest("[data-action]")?.dataset.action;
 if(a==="client")clientForm();if(a==="invoice")invoiceForm();if(a==="close")modal.close();
});
document.getElementById("newInvoice").addEventListener("click",invoiceForm);
document.addEventListener("submit",e=>{
 if(e.target.id==="clientForm"){e.preventDefault();const f=new FormData(e.target);data.clients.push({id:Date.now().toString(),name:f.get("name").trim(),email:f.get("email").trim(),phone:f.get("phone").trim()});save();modal.close();view="clients";render()}
 if(e.target.id==="invoiceForm"){e.preventDefault();const f=new FormData(e.target),c=data.clients.find(x=>x.id===f.get("client"));data.invoices.push({number:f.get("number").trim(),client:c.name,date:f.get("date"),description:f.get("description").trim(),amount:Number(f.get("amount")),status:f.get("status")});save();modal.close();view="invoices";render()}
});
render();
