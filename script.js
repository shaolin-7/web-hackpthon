var KEY="crms-reviews-v1";
var seed=[
{id:1,name:"Priya Nair",email:"priya@example.com",prod:"Delivery",rating:5,title:"Arrived a day early",body:"Packaging was tidy and the courier called before arriving. Very happy.",status:"published",reply:"Thanks Priya, we’ll pass this on to the delivery team!",date:"2026-12-02"},
{id:2,name:"Rahul Mehta",email:"rahul@example.com",prod:"Mobile app",rating:2,title:"Crashes on checkout",body:"The app closes every time I tap Pay. Tried twice on Android.",status:"new",reply:"",date:"2026-12-09"},
{id:3,name:"Ananya Rao",email:"ananya@example.com",prod:"Customer support",rating:4,title:"Helpful, a bit slow",body:"The agent solved my billing issue but I waited about two days for the first reply.",status:"published",reply:"",date:"2026-12-05"},
{id:4,name:"Karthik S",email:"karthik@example.com",prod:"Product quality",rating:1,title:"Broke in a week",body:"The hinge snapped after seven days of normal use. Disappointed.",status:"new",reply:"",date:"2026-12-10"},
{id:5,name:"Meera Joshi",email:"meera@example.com",prod:"Product quality",rating:5,title:"Better than expected",body:"Solid build and great finish. Already recommended it to friends.",status:"published",reply:"",date:"2026-11-28"},
{id:6,name:"Anonymous",email:"spam@example.com",prod:"Mobile app",rating:1,title:"Buy cheap watches online",body:"Visit my site for amazing deals!!!",status:"flagged",reply:"",date:"2026-12-07"},
{id:7,name:"Sana Khan",email:"sana@example.com",prod:"Mobile app",rating:4,title:"Clean and fast",body:"Love the new layout. Would like a dark mode.",status:"published",reply:"Dark mode is on our roadmap, thanks Sana.",date:"2026-12-01"},
{id:8,name:"Vikram D",email:"vikram@example.com",prod:"Delivery",rating:3,title:"Okay, but late",body:"Item was fine but arrived three days after the promised date.",status:"new",reply:"",date:"2026-12-11"}];
var R=load(),rating=0,openReply=null;
function load(){try{var s=localStorage.getItem(KEY);if(s){var a=JSON.parse(s);if(Array.isArray(a))return a}}catch(e){}return seed.slice()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(R))}catch(e){}}
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function stars(n){return "★".repeat(n)+"☆".repeat(5-n)}
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove("on")},2200)}

/* routing */
function route(){var v=(location.hash||"#collect").slice(1);if(["collect","manage","insights"].indexOf(v)<0)v="collect";
 document.querySelectorAll(".view").forEach(function(e){e.classList.toggle("on",e.id===v)});
 document.querySelectorAll("nav a").forEach(function(a){if(a.dataset.v===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 if(v==="manage")renderList();if(v==="insights")renderInsights();
 $("pend").textContent=R.filter(function(r){return r.status==="new"}).length+" awaiting review"}
window.addEventListener("hashchange",route);

/* collect */
var sw=$("stars");
for(var i=1;i<=5;i++){(function(n){var b=document.createElement("button");b.type="button";b.textContent="★";b.setAttribute("role","radio");b.setAttribute("aria-label",n+" star"+(n>1?"s":""));
 b.onclick=function(){rating=n;paint()};sw.appendChild(b)})(i)}
function paint(){[].forEach.call(sw.children,function(b,i){b.classList.toggle("on",i<rating);b.setAttribute("aria-checked",i+1===rating)})}
$("submit").onclick=function(){
 var n=$("name").value.trim(),e=$("email").value.trim(),t=$("title").value.trim(),b=$("body").value.trim();
 if(!n||!/^\S+@\S+\.\S+$/.test(e)){$("err").textContent="Enter your name and a valid email address.";return}
 if(!rating){$("err").textContent="Choose a star rating.";return}
 if(!t||b.length<10){$("err").textContent="Add a headline and at least 10 characters of feedback.";return}
 $("err").textContent="";
 R.unshift({id:Date.now(),name:n,email:e,prod:$("prod").value,rating:rating,title:t,body:b,status:"new",reply:"",date:new Date().toISOString().slice(0,10)});
 save();["name","email","title","body"].forEach(function(i){$(i).value=""});rating=0;paint();route();toast("Review submitted. It’s now in the Manage queue.")};

/* manage */
function renderList(){
 var q=$("q").value.toLowerCase(),fs=$("fs").value,fr=$("fr").value;
 var rows=R.filter(function(r){return(!fs||r.status===fs)&&(!fr||r.rating==fr)&&(!q||(r.name+r.title+r.body).toLowerCase().indexOf(q)>-1)});
 if(!rows.length){$("list").innerHTML='<div class="empty">No reviews match these filters. Clear the search or choose another status.</div>';return}
 $("list").innerHTML=rows.map(function(r){
  var a="";
  if(r.status!=="published")a+='<button class="btn ghost" data-a="published" data-id="'+r.id+'">Publish</button>';
  if(r.status!=="flagged")a+='<button class="btn ghost" data-a="flagged" data-id="'+r.id+'">Flag</button>';
  if(r.status!=="archived")a+='<button class="btn ghost" data-a="archived" data-id="'+r.id+'">Archive</button>';
  a+='<button class="btn ghost" data-a="reply" data-id="'+r.id+'">'+(r.reply?"Edit reply":"Reply")+'</button>';
  a+='<button class="btn ghost" data-a="del" data-id="'+r.id+'">Delete</button>';
  return '<article class="rev s-'+r.status+'"><div class="rh"><b>'+esc(r.title)+'</b><span class="badge '+r.status+'">'+r.status[0].toUpperCase()+r.status.slice(1)+'</span></div>'+
  '<div class="st" aria-label="'+r.rating+' out of 5">'+stars(r.rating)+'</div><p>'+esc(r.body)+'</p>'+
  '<div class="meta">'+esc(r.name)+' · '+esc(r.prod)+' · '+r.date+'</div>'+
  (r.reply?'<div class="reply"><b>Our reply:</b> '+esc(r.reply)+'</div>':'')+
  '<div class="acts">'+a+'</div>'+
  '<div class="rbox'+(openReply===r.id?' on':'')+'"><label for="rt'+r.id+'">Public reply</label><textarea id="rt'+r.id+'">'+esc(r.reply)+'</textarea><button class="btn" data-a="send" data-id="'+r.id+'">Save reply</button></div></article>'}).join("")}
$("list").onclick=function(e){var b=e.target.closest("button[data-a]");if(!b)return;
 var id=+b.dataset.id,a=b.dataset.a,r=R.filter(function(x){return x.id===id})[0];if(!r)return;
 if(a==="reply"){openReply=openReply===id?null:id;renderList();return}
 if(a==="send"){r.reply=$("rt"+id).value.trim();openReply=null;toast("Reply saved")}
 else if(a==="del"){if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="Confirm delete";return}R=R.filter(function(x){return x.id!==id});toast("Review deleted")}
 else{r.status=a;toast("Marked as "+a)}
 save();renderList();route()};
["q","fs","fr"].forEach(function(i){$(i).oninput=renderList});
$("csv").onclick=function(){
 var h=["date","name","email","area","rating","status","headline","review","reply"];
 var c=function(v){return '"'+String(v).replace(/"/g,'""')+'"'};
 var t=[h.join(",")].concat(R.map(function(r){return[r.date,r.name,r.email,r.prod,r.rating,r.status,r.title,r.body,r.reply].map(c).join(",")})).join("\n");
 try{navigator.clipboard.writeText(t).then(function(){toast("CSV copied to clipboard")},function(){toast("Clipboard blocked in this view")})}catch(e){toast("Clipboard blocked in this view")}};

/* insights */
function renderInsights(){
 var n=R.length,avg=n?(R.reduce(function(s,r){return s+r.rating},0)/n):0;
 var rep=R.filter(function(r){return r.reply}).length,pub=R.filter(function(r){return r.status==="published"}).length;
 var k=[[avg.toFixed(1),"Average rating"],[n,"Total reviews"],[pub,"Published"],[n?Math.round(rep/n*100)+"%":"0%","Replied to"]];
 $("kpis").innerHTML=k.map(function(x){return '<div class="card kpi"><div class="n">'+x[0]+'</div><div class="l">'+x[1]+'</div></div>'}).join("");
 var d="";for(var s=5;s>=1;s--){var c=R.filter(function(r){return r.rating===s}).length;
  d+='<div class="bar"><span>'+s+' ★</span><div class="track"><div class="fill" style="width:'+(n?c/n*100:0)+'%"></div></div><span>'+c+'</span></div>'}
 $("dist").innerHTML=d;
 var ps={};R.forEach(function(r){(ps[r.prod]=ps[r.prod]||[]).push(r.rating)});
 var p="";Object.keys(ps).forEach(function(k){var a=ps[k].reduce(function(s,v){return s+v},0)/ps[k].length;
  p+='<div class="bar" style="grid-template-columns:110px 1fr 34px"><span>'+esc(k)+'</span><div class="track"><div class="fill p" style="width:'+a/5*100+'%"></div></div><span>'+a.toFixed(1)+'</span></div>'});
 $("byprod").innerHTML=p||'<div class="meta">No reviews yet.</div>'}
route();
