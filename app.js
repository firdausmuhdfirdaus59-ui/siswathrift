const seed=[
{id:'1',name:'Canvas Campus Backpack',price:29,category:'Accessories',condition:'Like new',location:'Kolej Kediaman AB',seller:'Aina',desc:'Spacious backpack with a laptop sleeve. Clean and ready for a new owner.',img:0},
{id:'2',name:'Business Textbook Bundle',price:35,category:'Books',condition:'Good',location:'FPEP UMS',seller:'Daniel',desc:'Three useful business references for undergraduate study. Minor highlighting.',img:1},
{id:'3',name:'Wireless Headphones',price:45,category:'Electronics',condition:'Good',location:'Perpustakaan UMS',seller:'Amir',desc:'Comfortable wireless headphones for study sessions. Includes charging cable.',img:2},
{id:'4',name:'Oversized Denim Jacket',price:25,category:'Fashion',condition:'Like new',location:'Kolej Kediaman E',seller:'Mira',desc:'Relaxed fit blue denim jacket in size M. Rarely worn.',img:3},
{id:'5',name:'Study Desk Lamp',price:18,category:'Room Essentials',condition:'Good',location:'Kolej Kediaman CD',seller:'Izz',desc:'Compact lamp for nighttime study. Tested and working.',img:4},
{id:'6',name:'Running Shoes',price:40,category:'Sports',condition:'Fair',location:'Kompleks Sukan UMS',seller:'Hakim',desc:'Size UK 8 trainers suitable for casual jogging. Light signs of wear.',img:5}];
const db=window.supabase?.createClient('https://dckxhdurcjsepjxhrsin.supabase.co','sb_publishable_6UE-LXLDvD7H_8HP9qyfLQ_bsnLNQX3');
const cats=['All','Books','Fashion','Electronics','Accessories','Room Essentials','Sports','Other'];
const $=id=>document.getElementById(id);
function get(k,d){try{return JSON.parse(localStorage.getItem('sth-'+k))??d}catch{return d}}
function put(k,v){try{localStorage.setItem('sth-'+k,JSON.stringify(v))}catch{}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'RM '+Number(n).toFixed(2);
let live=[],user=null,saved=get('saved',[]),reserved=get('reserved',[]),view='browse',cat='All',connected=false,loadId=0;
const all=()=>[...live.map(p=>({...p,mine:!!user&&user.id===p.user_id})),...seed.map(p=>({...p,demo:true,status:'available'}))];
const own=()=>all().filter(p=>p.mine);
const photo=(p,extra='')=>p.picture&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.picture)&&p.picture.length<400000?'<div class="photo custom '+extra+'"><img src="'+esc(p.picture)+'" alt="'+esc(p.name)+'" loading="lazy"></div>':p.img!==undefined?'<div class="photo image'+p.img+' '+extra+'"></div>':'<div class="photo empty '+extra+'">♻</div>';
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(window.tt);window.tt=setTimeout(()=>$('toast').classList.remove('show'),3600)}
function errorText(error){return error?.message||'Something went wrong. Please try again.'}
function connection(text,ok){$('connection').textContent=text;$('connection').classList.toggle('online',!!ok)}
function accountText(){$('account').textContent=user?'My account':'Log in / Sign up'}
async function loadProducts(){
 const seq=++loadId;
 if(!db){connected=false;connection('Connection unavailable — sample listings only. Reload with internet access.',false);render();return}
 try{
 const {data,error}=await db.from('products').select('id,user_id,name,price,category,condition,description,location,seller_name,image_url,status,created_at').order('created_at',{ascending:false}).limit(100);
 if(seq!==loadId)return;if(error)throw error;
 live=data.map(p=>({...p,desc:p.description,seller:p.seller_name,picture:p.image_url}));connected=true;
 connection('● Live marketplace connected · Sample listings are labelled Demo',true);
 }catch(error){if(seq!==loadId)return;connected=false;connection('Database unavailable: '+errorText(error)+' · Showing samples and any previously loaded products.',false)}
 render();
}
function render(){
 let items=view==='saved'?all().filter(p=>saved.includes(p.id)):view==='listings'?own():all();
 $('hero').style.display=view==='browse'?'':'none';
 $('viewTitle').textContent={browse:'Explore marketplace',saved:'Saved finds',listings:'My Listings'}[view];
 $('viewDesc').textContent={browse:'Find affordable secondhand campus essentials.',saved:'Saved on this browser for your convenience.',listings:user?'Your live listings, synced to Supabase.':'Sign in to manage your listings.'}[view];
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 $('savedCount').textContent=all().filter(p=>saved.includes(p.id)).length;$('savedStat').textContent=$('savedCount').textContent;$('available').textContent=live.filter(p=>p.status==='available').length;$('reservedStat').textContent=reserved.length;
 let q=$('search').value.toLowerCase(),max=+$('maxprice').value;items=items.filter(p=>(cat==='All'||p.category===cat)&&p.price<=max&&[p.name,p.category,p.location,p.desc].join(' ').toLowerCase().includes(q));
 if($('sort').value==='low')items.sort((a,b)=>a.price-b.price);else if($('sort').value==='high')items.sort((a,b)=>b.price-a.price);
 $('maxLabel').textContent='RM '+max;$('results').textContent=items.length+' item'+(items.length!==1?'s':'')+' found';
 $('categories').innerHTML=cats.map(c=>'<button class="'+(cat===c?'active':'')+'" data-cat="'+esc(c)+'">'+esc(c)+'</button>').join('');
 $('grid').innerHTML=items.length?items.map(p=>'<article class="product">'+photo(p)+'<span class="condition">'+esc(p.condition)+(p.demo?' · Demo':'')+'</span><button class="heart '+(saved.includes(p.id)?'liked':'')+'" data-save="'+esc(p.id)+'" aria-label="'+(saved.includes(p.id)?'Remove from saved':'Save item')+'">'+(saved.includes(p.id)?'♥':'♡')+'</button><div class="product-body"><div class="product-meta">'+esc(p.category)+(p.mine?' · Your listing':'')+'</div><button class="product-title" data-detail="'+esc(p.id)+'">'+esc(p.name)+'</button><div class="price">'+money(p.price)+'</div><div class="location">⌖ '+esc(p.location)+'</div>'+(!p.demo?'<p class="live-status '+(p.status==='available'?'available':'')+'">'+esc(p.status)+'</p>':reserved.includes(p.id)?'<p class="status">Demo reservation saved</p>':'')+'<button class="secondary" data-detail="'+esc(p.id)+'">View details</button></div></article>').join(''):'<div class="empty-state"><h3>'+(!user&&view==='listings'?'Log in to see your listings':'No items found')+'</h3><p>'+(!user&&view==='listings'?'Create a free account to publish your campus listings.':'Try changing the filters or create a new listing.')+'</p><button class="secondary" data-empty>'+ (view==='listings'?(user?'Sell an item':'Log in'):'Reset filters')+'</button></div>';
}
function reset(){cat='All';$('search').value='';$('maxprice').value=300;$('sort').value='new';render()}
function open(html){$('modalContent').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function auth(mode='signin',next=null){
 if(!db){toast('Login unavailable. Reload with internet access.');return}
 if(user){open('<h2>My account</h2><p>Signed in as <strong>'+esc(user.email)+'</strong></p><div class="actions"><button class="primary" id="accountListings">My Listings</button><button class="secondary" id="logout">Sign out</button></div>');$('accountListings').onclick=()=>{$('modal').close();view='listings';reset();$('market').scrollIntoView()};$('logout').onclick=async()=>{const {error}=await db.auth.signOut();if(error){toast(errorText(error));return}$('modal').close();toast('Signed out')};return}
 const signup=mode==='signup';
 open('<h2>'+(signup?'Create your account':'Welcome back')+'</h2><p>'+(signup?'Join SiswaThrift with your email address.':'Log in to manage your live listings.')+'</p><form class="form" id="authForm">'+(signup?'<label>Display name<input name="display" maxlength="50" required autocomplete="nickname"></label>':'')+'<label>Email address<input name="email" type="email" required autocomplete="email"></label><label>Password<input name="password" type="password" minlength="8" required autocomplete="'+(signup?'new-password':'current-password')+'"></label><p id="authMessage" class="note" role="status">Use a strong password. Your email is not shown on public listings.</p><button class="primary" type="submit">'+(signup?'Create account':'Log in')+'</button></form><p><button class="secondary" id="switchAuth">'+(signup?'Already registered? Log in':'New here? Create account')+'</button></p>');
 $('switchAuth').onclick=()=>auth(signup?'signin':'signup',next);
 $('authForm').onsubmit=async e=>{e.preventDefault();const form=e.target,f=new FormData(form),btn=form.querySelector('button[type=submit]');btn.disabled=true;$('authMessage').textContent='Please wait…';try{
 const email=String(f.get('email')).trim(),password=String(f.get('password'));
 const response=signup?await db.auth.signUp({email,password,options:{data:{display_name:String(f.get('display')).trim()},emailRedirectTo:location.origin+location.pathname}}):await db.auth.signInWithPassword({email,password});
 if(response.error)throw response.error;
 if(!response.data.session){$('authMessage').textContent='Check your email for the confirmation link, then return here and log in.';return}
 user=response.data.session.user;accountText();await loadProducts();$('modal').close();toast('Signed in successfully');if(next==='sell')sell();else if(next==='listings'){view='listings';reset()}
 }catch(err){$('authMessage').textContent=errorText(err)}finally{btn.disabled=false}};
}
function detail(id){let p=all().find(p=>p.id===id);if(!p)return;
 open(photo(p,'detail-img')+'<div class="product-meta">'+esc(p.category)+' · '+esc(p.condition)+(p.demo?' · Demo listing':' · '+esc(p.status))+'</div><h2>'+esc(p.name)+'</h2><div class="price">'+money(p.price)+'</div><p>'+esc(p.desc)+'</p><p>⌖ '+esc(p.location)+'<br>Seller: '+esc(p.seller)+'</p><p class="note">'+(p.demo?'Fictional showcase item. Reservations are demonstrations stored on this browser only.':'Live student listing. Meet in a public campus location. No payments or messaging are processed on this prototype.')+'</p><div class="actions">'+(p.mine?'<button class="primary" data-edit="'+id+'">Edit listing</button><button class="secondary" data-delete="'+id+'">Delete listing</button>':p.demo?'<button class="primary" data-reserve="'+id+'">'+(reserved.includes(id)?'Cancel demo reservation':'Reserve item (demo)')+'</button>':'')+'<button class="secondary" data-save="'+id+'">'+(saved.includes(id)?'Remove from saved':'Save item')+'</button></div>');
}
async function pictureData(file){
 if(!file?.size)return null;
 if(file.size>10000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP photo under 10 MB.');
 const bmp=await createImageBitmap(file),ratio=Math.min(1,640/Math.max(bmp.width,bmp.height));
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*ratio));c.height=Math.max(1,Math.round(bmp.height*ratio));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bmp,0,0,c.width,c.height);bmp.close();
 let image=c.toDataURL('image/jpeg',.72);if(image.length>390000)image=c.toDataURL('image/jpeg',.45);if(image.length>390000)throw Error('Photo is too detailed. Try a smaller image.');return image;
}
function sell(p){
 if(!user){auth('signin','sell');return}if(!connected){toast('Database is not connected. Reload and try again.');return}
 open('<h2>'+(p?'Edit listing':'Sell an item')+'</h2><p>Publish a listing visible to other visitors.</p><form class="form" id="listingForm"><label>Item name<input name="name" required maxlength="70" value="'+esc(p?.name)+'" placeholder="e.g. Marketing textbook"></label><div class="twocol"><label>Price (RM)<input name="price" type="number" min="1" max="300" step=".01" required value="'+esc(p?.price||'')+'" placeholder="25.00"></label><label>Category<select name="category">'+cats.slice(1).map(c=>'<option '+(p?.category===c?'selected':'')+'>'+c+'</option>').join('')+'</select></label></div><div class="twocol"><label>Condition<select name="condition">'+['Like new','Good','Fair'].map(c=>'<option '+(p?.condition===c?'selected':'')+'>'+c+'</option>').join('')+'</select></label><label>Public meetup location<input name="location" maxlength="60" required value="'+esc(p?.location)+'" placeholder="e.g. FPEP UMS"></label></div><label>Public seller display name<input name="seller" required maxlength="50" value="'+esc(p?.seller||user.user_metadata?.display_name||'')+'" placeholder="e.g. Aina"></label><label>Description<textarea name="desc" rows="3" required maxlength="350" placeholder="Describe condition and features">'+esc(p?.desc)+'</textarea></label><label>Status<select name="status">'+['available','reserved','sold'].map(c=>'<option '+(p?.status===c?'selected':'')+'>'+c+'</option>').join('')+'</select></label><label>Item photo (optional)<input type="file" name="picture" accept="image/jpeg,image/png,image/webp"></label><p class="note" id="listingMessage">Your name, product, image and meetup location are public. Do not post private contact or home address information.</p><button class="primary" type="submit">'+(p?'Save changes':'Publish listing')+'</button></form>');
 $('listingForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),btn=e.target.querySelector('button[type=submit]');btn.disabled=true;$('listingMessage').textContent='Uploading…';
 try{
 const image=await pictureData(f.get('picture'))||p?.picture||null;
 const item={name:String(f.get('name')).trim(),price:Number(f.get('price')),category:f.get('category'),condition:f.get('condition'),location:String(f.get('location')).trim(),seller_name:String(f.get('seller')).trim(),description:String(f.get('desc')).trim(),status:f.get('status'),image_url:image};
 const response=p?await db.from('products').update(item).eq('id',p.id).eq('user_id',user.id).select('id').single():await db.from('products').insert({...item,user_id:user.id}).select('id').single();
 if(response.error)throw response.error;await loadProducts();$('modal').close();view='listings';reset();toast(p?'Listing updated':'Your listing is now live!');
 }catch(err){$('listingMessage').textContent=errorText(err)}finally{btn.disabled=false}};
}
async function deleteListing(id){
 if(!user||!own().some(p=>p.id===id))return;
 if(!confirm('Delete this online product listing?'))return;
 try{const {error}=await db.from('products').delete().eq('id',id).eq('user_id',user.id).select('id').single();if(error)throw error;await loadProducts();$('modal').close();toast('Listing deleted')}catch(err){toast(errorText(err))}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-view]');if(!b)return;let d=b.dataset;
 if(d.view){e.preventDefault();view=d.view;reset();if(view!=='browse')$('market').scrollIntoView();else window.scrollTo({top:0,behavior:'smooth'})}
 if(d.cat){cat=d.cat;render()}if(d.detail)detail(d.detail);
 if(d.save){saved=saved.includes(d.save)?saved.filter(x=>x!==d.save):[...saved,d.save];put('saved',saved);render();if($('modal').open)detail(d.save);toast(saved.includes(d.save)?'Saved on this device':'Removed from wishlist')}
 if(d.reserve&&seed.some(p=>p.id===d.reserve)){reserved=reserved.includes(d.reserve)?reserved.filter(x=>x!==d.reserve):[...reserved,d.reserve];put('reserved',reserved);render();detail(d.reserve);toast(reserved.includes(d.reserve)?'Demo reservation saved':'Demo reservation cancelled')}
 if(d.edit)sell(own().find(x=>x.id===d.edit));if(d.delete)deleteListing(d.delete);
 if('empty'in d){view==='listings'?(user?sell():auth('signin','listings')):reset()}
});
$('sell').onclick=()=>sell();$('account').onclick=()=>auth();$('close').onclick=()=>$('modal').close();$('reset').onclick=reset;$('browseNow').onclick=()=>$('market').scrollIntoView();['search','maxprice'].forEach(x=>$(x).addEventListener('input',render));$('sort').onchange=render;
$('about').onclick=()=>open('<h2>About SiswaThrift</h2><p>A UMS campus marketplace prototype that encourages affordable secondhand shopping and reuse.</p><h3>Online features</h3><p>Supabase database and email authentication support public product browsing, creating and managing your own listings, and updating item status. Photos are compressed and included with product records.</p><h3>Demo features</h3><p>Six fictional example products, local wishlist and simulated reservations. Live transactions, buyer-seller messaging and payment processing are not implemented.</p>');
render();accountText();
if(db){
 db.auth.onAuthStateChange((event,session)=>{user=session?.user??null;accountText();render();if(event==='SIGNED_IN'||event==='SIGNED_OUT')setTimeout(loadProducts,0)});
 db.auth.getSession().then(({data,error})=>{if(error)toast(errorText(error));user=data?.session?.user??null;accountText();loadProducts()}).catch(()=>loadProducts());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadProducts()});
 setInterval(()=>{if(!document.hidden)loadProducts()},30000);
}else loadProducts();
