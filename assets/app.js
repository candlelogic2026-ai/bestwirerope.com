(function(){const cfg=window.BWR_CONFIG;if(!cfg||!window.supabase)return;const db=supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey);const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));const imgPath=p=>p?db.storage.from(cfg.storageBucket).getPublicUrl(p).data.publicUrl:"";async function products(){
const box=document.getElementById("products-grid");
if(!box)return;
const {data,error}=await db.from("products").select("*").eq("published",true).order("created_at",{ascending:false});
if(error){box.innerHTML="<p>Products are temporarily unavailable. Please contact us on WhatsApp.</p>";return}
const items=data||[];
if(!items.length){box.innerHTML="<p>No published products yet.</p>";return}

/* Load the first uploaded photo for each product from the existing product_images table. */
const ids=items.map(x=>x.id).filter(Boolean);
const imageByProduct={};
if(ids.length){
  const {data:images}=await db.from("product_images")
    .select("product_id,storage_path,sort_order")
    .in("product_id",ids)
    .order("sort_order",{ascending:true});
  (images||[]).forEach(image=>{
    if(image.product_id && image.storage_path && !imageByProduct[image.product_id]){
      imageByProduct[image.product_id]=imgPath(image.storage_path);
    }
  });
}
box.innerHTML=items.map(x=>{
  const photo=imageByProduct[x.id];
  const message=`Hello VARADHA, I am interested in ${x.name}. Please share price, sizes and availability.`;
  const whatsapp=`https://wa.me/919696968631?text=${encodeURIComponent(message)}`;
  const imageMarkup=photo
    ? `<div class="product-card-image"><img src="${esc(photo)}" alt="${esc(x.name)}" loading="lazy"></div>`
    : `<div class="product-card-image product-image-placeholder"><span>Product photo</span><small>Upload an image from the admin dashboard</small></div>`;
  return `<article class="card product-card">
    ${imageMarkup}
    <div class="card-body product-card-body">
      <span class="eyebrow">Product</span>
      <h3>${esc(x.name)}</h3>
      <p>${esc(x.short_description||"Contact us for product details and availability.")}</p>
      <a class="btn whatsapp-product-btn" href="${whatsapp}" target="_blank" rel="noopener" aria-label="Enquire about ${esc(x.name)} on WhatsApp">
        Enquire on WhatsApp
      </a>
    </div>
  </article>`;
}).join("");
}async function solutions(){
const box=document.getElementById("solutions-grid");
if(!box)return;
const {data,error}=await db.from("customer_solutions").select("*").eq("published",true).order("created_at",{ascending:false});
if(error){box.innerHTML="<p>Solutions are temporarily unavailable.</p>";return}
const items=data||[];
if(!items.length){box.innerHTML="<p>No published solution stories yet.</p>";return}

/* Load the first uploaded photo for each solution from the existing solution_images table. */
const ids=items.map(x=>x.id).filter(Boolean);
const imageBySolution={};
if(ids.length){
  const {data:images}=await db.from("solution_images")
    .select("solution_id,storage_path,sort_order")
    .in("solution_id",ids)
    .order("sort_order",{ascending:true});
  (images||[]).forEach(image=>{
    if(image.solution_id && image.storage_path && !imageBySolution[image.solution_id]){
      imageBySolution[image.solution_id]=imgPath(image.storage_path);
    }
  });
}
box.innerHTML=items.map(x=>{
  const photo=imageBySolution[x.id];
  const imageMarkup=photo
    ? `<div class="solution-card-image"><img src="${esc(photo)}" alt="${esc(x.title)}" loading="lazy"></div>`
    : `<div class="solution-card-image solution-image-placeholder"><span>Customer solution photo</span><small>Upload a photo from the admin dashboard</small></div>`;
  return `<article class="card solution-card">
    ${imageMarkup}
    <div class="card-body solution-card-body">
      <span class="eyebrow">Customer solution</span>
      <h3>${esc(x.title)}</h3>
      <p><strong>Problem:</strong> ${esc(x.problem||"Requirement discussed with customer.")}</p>
      <a class="btn primary solution-read-btn" href="solution.html?slug=${encodeURIComponent(x.slug)}">Read solution</a>
    </div>
  </article>`;
}).join("");
}async function detailProduct(){const box=document.getElementById("detail");if(!box||!location.pathname.endsWith("product.html"))return;const slug=new URLSearchParams(location.search).get("slug");if(!slug){box.innerHTML="<section><h1>Product not specified</h1><a href='products.html'>Back to products</a></section>";return}const {data:p}=await db.from("products").select("*").eq("slug",slug).eq("published",true).single();if(!p){box.innerHTML="<section><h1>Product not found</h1><a href='products.html'>Back to products</a></section>";return}const {data:ims}=await db.from("product_images").select("*").eq("product_id",p.id).order("sort_order");const gallery=(ims||[]).map(i=>`<img src="${imgPath(i.storage_path)}" alt="${esc(p.name)}">`).join("");document.title=p.name+" | Best Wire Rope";box.innerHTML=`<section class="detail-hero"><span class="eyebrow">Product</span><h1>${esc(p.name)}</h1><p class="lead">${esc(p.short_description||"")}</p><div class="detail-layout"><div class="gallery">${gallery||"<div class='problem'>Product photos will be added soon.</div>"}</div><div><h2>Product details</h2><p>${esc(p.description||p.short_description||"Contact us for details.")}</p><a class="btn whatsapp-product-btn" target="_blank" rel="noopener" href="https://wa.me/919696968631?text=${encodeURIComponent("Hello VARADHA, I am interested in "+p.name+". Please share price, sizes and availability.")}">Enquire on WhatsApp</a></div></div></section>`}async function detailSolution(){const box=document.getElementById("detail");if(!box||!location.pathname.endsWith("solution.html"))return;const slug=new URLSearchParams(location.search).get("slug");if(!slug){box.innerHTML="<section><h1>Solution not specified</h1><a href='solutions.html'>Back to solutions</a></section>";return}const {data:s}=await db.from("customer_solutions").select("*").eq("slug",slug).eq("published",true).single();if(!s){box.innerHTML="<section><h1>Solution not found</h1><a href='solutions.html'>Back to solutions</a></section>";return}const {data:ims}=await db.from("solution_images").select("*").eq("solution_id",s.id).order("sort_order");const gallery=(ims||[]).map(i=>`<img src="${imgPath(i.storage_path)}" alt="${esc(s.title)}">`).join("");document.title=s.title+" | Best Wire Rope";box.innerHTML=`<section class="detail-hero"><span class="eyebrow">Customer solution</span><h1>${esc(s.title)}</h1><div class="detail-layout"><div><h2>The requirement</h2><p>${esc(s.problem||"")}</p><h2>The solution</h2><p>${esc(s.solution||"")}</p><h2>Products considered</h2><p>${esc(s.products||"")}</p></div><div class="gallery">${gallery||"<div class='problem'>Photos will be added soon.</div>"}</div></div></section>`}products();solutions();detailProduct();detailSolution();})();
