const $ = selector => document.querySelector(selector);
const canvas = $("canvas");
const ctx = canvas.getContext("2d");
const slider = $("input");
let frame = 0, playing = true, scene = "wheel";
const signals = [["/scan",10],["/imu/data",100],["/odom_lidar",10],["/odom_fused",30],["/odom",20]];

function draw(live) {
  ctx.fillStyle = "#0b2336";
  ctx.fillRect(0,0,1200,670);
  ctx.save();
  ctx.translate(600,335);
  ctx.strokeStyle = "#28475b";
  ctx.lineWidth = 1.5;
  for (let i=-600;i<=600;i+=50) {
    ctx.beginPath();
    ctx.moveTo(i,-335); ctx.lineTo(i,335);
    ctx.moveTo(-600,i); ctx.lineTo(600,i); ctx.stroke();
  }
  ctx.strokeStyle = "#40708a";
  ctx.setLineDash([7,8]);
  for(let r=100;r<=500;r+=100) {
    ctx.beginPath(); ctx.arc(0,0,r,0,2*Math.PI); ctx.stroke();
  }
  if (live) {
    // Cast rays against a rectangular room and one moving circular reflector.
    const cx = 175 + 56*Math.sin(frame*Math.PI/60), cy = -85;
    for(let i=0;i<360;i++) {
      const u = Math.cos(i*Math.PI/180), w = Math.sin(i*Math.PI/180);
      const projection = u*cx + w*cy;
      const delta = 48**2 - (cx*cx + cy*cy - projection**2);
      const dist = Math.min(420/Math.abs(u),245/Math.abs(w),
          delta>0 && projection>0 ? projection-Math.sqrt(delta) : Infinity);
      ctx.fillStyle = dist<240 ? "#ffcd79" : "#5ef0d1";
      ctx.beginPath();ctx.arc(u*dist,w*dist,3.8,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(18,18);
    ctx.lineTo(0,10);ctx.lineTo(-18,18);ctx.fill();
  } else {
    ctx.fillStyle="#f4c57c";ctx.textAlign="center";ctx.font="32px sans-serif";
    ctx.fillText("无有效扫描",0,8);
  }
  ctx.restore();
}

function render() {
  const offline = scene==="offline";
  const laser = !offline && scene!=="laser";
  const fusion = laser && scene!=="fusion";
  const h = offline ? undefined : {sensors:{chassis:true,scan:laser,real_odom:fusion},
    readiness:{single_guard:true,motion_commissioned:true},estop_latched:true};
  const [label,hint] = diagnose(h);
  $("#status").textContent = scene==="wheel" ? "缺少编码器里程计" : label;
  $("#why").textContent = scene==="wheel" ? "融合估计仍在更新，当前没有可用的原始轮速反馈。" : hint;
  $("#count").textContent = laser ? "360 束　/　每圈 1 m" : "已清空过期画面";
  const active = [laser,!offline,laser,fusion,!offline && scene!=="wheel"];
  $("tbody").innerHTML = signals.map(([topic,hz],i)=>{
    const age = active[i] ? (i*7+frame*3)%Math.ceil(1000/hz) : 1000+frame*100;
    const missing = offline || (i===4 && scene==="wheel");
    return "<tr><td>"+topic+"</td><td>"+(active[i]?hz+" Hz":"—")+"</td><td>"+
      (missing?"无数据":age+" ms")+"</td></tr>";
  }).join("");
  slider.value=frame;
  $("output").textContent=(frame/10).toFixed(1)+" s";
  $("#play").textContent=playing?"暂停":"播放";
  draw(laser);
}

function choose(value) {
  scene=value;
  document.querySelectorAll("[data-scene]").forEach(btn=>btn.setAttribute("aria-pressed",btn.dataset.scene===scene));
  render();
}
document.querySelectorAll("[data-scene]").forEach(btn=>btn.onclick=()=>choose(btn.dataset.scene));
$("#play").onclick=()=>{playing=!playing;render()};
slider.oninput=()=>{playing=false;frame=Number(slider.value);render()};
setInterval(()=>{if(playing && !document.hidden){frame=(frame+1)%120;render()}},100);
choose(scene);
