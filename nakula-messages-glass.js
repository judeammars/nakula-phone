/* Nakula Messages presentation layer. No story state, storage or timers are modified. */
(function(){
"use strict";
const phone=document.getElementById("phone"),screen=document.getElementById("app-screen"),header=document.getElementById("app-header"),content=document.getElementById("app-content");
if(!phone||!screen||!header||!content)return;
  function iosBubblePath(width,height,side,tail){
    const w=Math.max(24,width),h=Math.max(24,height),r=Math.min(20,h/2,w/2),n=v=>Math.round(v*100)/100;
    const p=(x,y)=>n(1+(side==="them"?w-x:x))+" "+n(1+y);
    const bottom=tail?
      "Q "+p(w,h-r*.35)+" "+p(w-7,h-4)+" C "+p(w-11,h-1)+" "+p(w-10,h+3)+" "+p(w-6,h+6)+" Q "+p(w-5,h+8)+" "+p(w-9,h+7)+" C "+p(w-15,h+6)+" "+p(Math.max(r,w-19),h+1)+" "+p(Math.max(r,w-22),h):
      "Q "+p(w,h)+" "+p(w-r,h);
    return "M "+p(r,0)+" L "+p(w-r,0)+" Q "+p(w,0)+" "+p(w,r)+" L "+p(w,h-r)+" "+bottom+" L "+p(r,h)+" Q "+p(0,h)+" "+p(0,h-r)+" L "+p(0,r)+" Q "+p(0,0)+" "+p(r,0)+" Z";
  }

const NS="http://www.w3.org/2000/svg";
const svgIcon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
const video=svgIcon('<rect x="2.5" y="5.5" width="13.5" height="13" rx="3"/><path d="m16 10 5-3v10l-5-3"/>');
const mic=svgIcon('<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5.5 10v2a6.5 6.5 0 0 0 13 0v-2M12 19v3m-4 0h8"/>');
let observed=new Set(),queued=false;
function paint(el,w,h){
 if(!el.isConnected||!w||!h)return;
 const row=el.closest(".bubble-row");if(!row)return;
 const tail=!row.classList.contains("chat-cluster-has-next"),side=row.classList.contains("me")?"me":"them";
 let svg=el.querySelector(":scope > .nakula-glass-shape");
 if(!svg){svg=document.createElementNS(NS,"svg");svg.setAttribute("class","nakula-glass-shape");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");svg.append(document.createElementNS(NS,"path"));el.prepend(svg)}
 const d=iosBubblePath(w,h,side,tail);
 svg.setAttribute("viewBox","0 0 "+(w+2)+" "+(h+10));svg.style.width=(w+2)+"px";svg.style.height=(h+10)+"px";svg.firstElementChild.setAttribute("d",d);el.classList.add("nakula-glass-shaped");
}
const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(es=>{for(const e of es){const b=e.borderBoxSize?.[0];paint(e.target,b?.inlineSize||e.target.offsetWidth,b?.blockSize||e.target.offsetHeight)}}):null;
function decorate(){
 queued=false;
 const active=phone.classList.contains("in-app")&&phone.classList.contains("harley-au-mode")&&screen.classList.contains("in-conversation");
 phone.classList.toggle("nakula-modern-messages",active);
 for(const el of observed){if(!active||!el.isConnected){ro?.unobserve(el);observed.delete(el)}}
 if(!active)return;
 const sc=content.querySelector("#chat-scroll"),atBottom=sc&&sc.scrollHeight-sc.clientHeight-sc.scrollTop<35;
 const back=header.querySelector(".harley-au-back,.plain-btn[data-action=back]");
 if(back&&!back.querySelector(".nakula-glass-count")){
  const old=back.querySelector("span:not(.chev-left)");if(old)old.hidden=true;
  // Retain the existing back action. The badge displays actual unread threads, not a fabricated count.
  const count=document.createElement("span");count.className="nakula-glass-count";
  back.append(count);
 }
 if(back){const count=back.querySelector(".nakula-glass-count"),badge=phone.querySelector(".harley-au-unread-badge");if(count){const value=Number(badge?.textContent)||0;count.textContent=String(value);count.hidden=value===0;}}
 const head=header.querySelector(".harley-au-head,.convo-head");
 if(head&&!header.querySelector(".harley-au-head-actions,.nakula-glass-video")){const slot=head.nextElementSibling,span=document.createElement("span");span.className="nakula-glass-video";span.setAttribute("aria-hidden","true");span.innerHTML=video;if(slot&&slot.tagName==="SPAN"&&!slot.textContent.trim())slot.replaceWith(span);else header.append(span)}
 if(back?.classList.contains("plain-btn"))for(const node of Array.from(back.childNodes)){if(node.nodeType===3&&node.textContent.trim()==="Messages")node.remove()}
 const kb=content.querySelector(".au-visual-keyboard");
 if(kb&&!kb.querySelector(".nakula-glass-predictive")){const bar=document.createElement("div");bar.className="nakula-glass-predictive";bar.setAttribute("aria-hidden","true");bar.innerHTML="<span>I</span><span>The</span><span>I'm</span>";kb.prepend(bar);const footer=kb.querySelector(".au-keyboard-footer");if(footer)footer.innerHTML='<span class="nakula-key-emoji">☺</span>'+mic;}
 for(const el of content.querySelectorAll(".convo-scroll .bubble-row .bubble")){
  if(!observed.has(el)){paint(el,el.offsetWidth,el.offsetHeight);observed.add(el);ro?.observe(el)}
 }
 if(atBottom&&sc)sc.scrollTop=sc.scrollHeight;
}
function schedule(){if(!queued){queued=true;queueMicrotask(decorate)}}
const observer=new MutationObserver(records=>{if(records.some(r=>r.type==="attributes"||Array.from(r.addedNodes).some(n=>n.nodeType===1&&!n.matches(".nakula-glass-shape,.nakula-glass-count,.nakula-glass-video,.nakula-glass-predictive,.nakula-key-emoji,svg"))))schedule()});
observer.observe(phone,{attributes:true,attributeFilter:["class"]});observer.observe(screen,{attributes:true,attributeFilter:["class"]});observer.observe(header,{childList:true});observer.observe(content,{childList:true,subtree:true});
decorate();
})();