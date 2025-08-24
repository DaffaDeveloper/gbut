const API_SEARCH='https://restapi-v2.simplebot.my.id/search/youtube?q=';
const API_DOWNLOAD='https://restapi-v2.simplebot.my.id/download/ytmp3?url=';
let state={musicList:[],currentIndex:0,mode:"home"};
const topics=["lagu sad","dj remix","lagu rock","dj trend tiktok","lagu galau"];

function getReview(){return JSON.parse(localStorage.getItem("reviews")||'[]')}
function setReview(arr){localStorage.setItem("reviews",JSON.stringify(arr))}
function renderReview(){
  const box=document.getElementById("reviews");
  box.innerHTML="";
  let arr=getReview();
  if(arr.length==0){box.innerHTML="<p>Belum ada ulasan</p>";return;}
  arr.forEach(r=>{
    const d=document.createElement("div");
    d.className="review-item";
    d.innerHTML=`
      <div class="field"><i class="fa-solid fa-user"></i> <strong>Name:</strong> ${r.name}</div>
      <div class="field"><i class="fa-solid fa-comment"></i> <strong>Pesan:</strong> ${r.msg}</div>
      <div class="field"><i class="fa-solid fa-star"></i> <strong>Rating:</strong> ${"⭐".repeat(r.star)}</div>
    `;
    box.appendChild(d);
  });
}
renderReview();

btnShowForm.onclick=()=>{reviewForm.style.display="block";reviewList.style.display="none";}
btnShowList.onclick=()=>{reviewForm.style.display="none";reviewList.style.display="block";renderReview();}

let rating=0;
document.querySelectorAll("#starRate i").forEach(star=>{
  star.onclick=()=>{
    rating=parseInt(star.dataset.val);
    document.querySelectorAll("#starRate i").forEach(s=>{
      s.className=parseInt(s.dataset.val)<=rating?"fa-solid fa-star":"fa-regular fa-star";
    });
    const desc=["Buruk","Kurang","Cukup","Bagus","Sangat Bagus"];
    rateDesc.textContent=desc[rating-1]||"Pilih rating";
  }
});
btnReview.onclick=()=>{
  let name=revName.value.trim(),msg=revMsg.value.trim();
  if(!name||!msg||rating==0)return alert("Lengkapi ulasan & pilih bintang!");
  let arr=getReview();arr.push({name,msg,star:rating});setReview(arr);
  revName.value="";revMsg.value="";rating=0;
  document.querySelectorAll("#starRate i").forEach(s=>s.className="fa-regular fa-star");
  rateDesc.textContent="Pilih rating";
  alert("Ulasan terkirim!");
};

function getFav(){return JSON.parse(localStorage.getItem("fav_music")||'[]')}
function setFav(arr){localStorage.setItem("fav_music",JSON.stringify(arr))}
function renderFav(){
  const grid=document.getElementById("gridFav");grid.innerHTML="";
  let fav=getFav();if(fav.length==0){grid.innerHTML="<p>Belum ada favorite</p>";return;}
  fav.forEach((v,i)=>{
    const c=document.createElement("div");c.className="card";
    c.innerHTML=`<img src="${v.imageUrl}"><div class="card-body"><div class="name">${v.title}</div><div class="artist">${v.channel}</div><div class="row"><button class="btn play"><i class="fa-solid fa-play"></i></button><button class="btn remove"><i class="fa-solid fa-trash"></i></button></div></div>`;
    c.querySelector(".play").onclick=()=>{state.musicList=fav;playMusic(i);}
    c.querySelector(".remove").onclick=()=>{let arr=getFav();arr.splice(i,1);setFav(arr);renderFav();};
    grid.appendChild(c);
  });
}

async function searchMusic(q){const r=await fetch(API_SEARCH+encodeURIComponent(q));const js=await r.json();return js.result||[]}
async function playMusic(idx){
  const v=state.musicList[idx];if(!v)return;
  state.currentIndex=idx;player.pause();player.src="";player.load();
  pCover.src=v.imageUrl;pTitle.textContent=v.title;pArtist.textContent=v.channel;
  playerBox.style.display="block";btnPlay.className="fa-solid fa-spinner fa-spin";
  try{const r=await fetch(API_DOWNLOAD+encodeURIComponent(v.link));const js=await r.json();
    if(js.status&&js.result){player.src=js.result;await player.play();btnPlay.className="fa-solid fa-pause";}
    else{btnPlay.className="fa-solid fa-play";alert("Gagal memuat audio.");}
  }catch(e){btnPlay.className="fa-solid fa-play";alert("Error memuat audio.");}
}
function renderMusic(list){
  const grid=document.getElementById("gridMusic");grid.innerHTML="";
  list.forEach((v,i)=>{
    const c=document.createElement("div");c.className="card";
    c.innerHTML=`<img src="${v.imageUrl}"><div class="card-body"><div class="name">${v.title}</div><div class="artist">${v.channel}</div><div class="row"><button class="btn play"><i class="fa-solid fa-play"></i></button><button class="btn fav"><i class="fa-solid fa-heart"></i></button></div></div>`;
    c.querySelector(".play").onclick=()=>playMusic(i);
    c.querySelector(".fav").onclick=()=>{let fav=getFav();if(!fav.find(x=>x.link==v.link)){fav.push(v);setFav(fav);}renderFav();};
    grid.appendChild(c);
  });
}

btnPlay.onclick=()=>{if(player.paused){player.play();btnPlay.className="fa-solid fa-pause";}else{player.pause();btnPlay.className="fa-solid fa-play";}};
btnPrev.onclick=()=>{if(state.currentIndex>0)playMusic(state.currentIndex-1)};
btnNext.onclick=()=>{if(state.currentIndex<state.musicList.length-1)playMusic(state.currentIndex+1)};
player.ontimeupdate=()=>{progress.value=player.currentTime/player.duration*100||0;curTime.textContent=formatTime(player.currentTime);durTime.textContent=formatTime(player.duration);};
progress.oninput=()=>{player.currentTime=progress.value/100*player.duration};
closePlayer.onclick=()=>{playerBox.style.display="none"};
player.onended=()=>{if(state.currentIndex<state.musicList.length-1)playMusic(state.currentIndex+1)};
function formatTime(sec){if(!sec)return"0:00";let m=Math.floor(sec/60),s=Math.floor(sec%60);return m+":"+(s<10?"0"+s:s)}

btnSearch.onclick=async ()=>{ 
  const qv=q.value.trim(); 
  if(!qv)return; 
  const res=await searchMusic(qv); 
  state.musicList=res; 
  state.mode="home"; 
  renderMusic(res); 
};

btnHome.onclick=()=>{homeSection.style.display="block";favSection.style.display="none";};
btnFav.onclick=()=>{homeSection.style.display="none";favSection.style.display="block";renderFav();};

async function loadTrending(){
  const topic=topics[Math.floor(Math.random()*topics.length)];
  const res=await searchMusic(topic);
  state.musicList=res;state.mode="home";renderMusic(res);
  document.getElementById("loadingScreen").style.display="none";
}
loadTrending();
setInterval(loadTrending,60000);