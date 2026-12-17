'use strict'
const $ = id => document.getElementById(id)
const git = 'https://github.com/EV-Instinct/'
const robot = git+'rk3588-ros2-mobile-robot/blob/main/'
const desk = git+'instinct-robotics-console/blob/main/'
const link = (href,text) => '<a href="'+href+'">'+text+' ↗</a>'
const entries = new Map(data.cases.map(row=>[row[0],row]))
function switcher(id,labels,activate,initial=0){
  const box=$(id)
  box.replaceChildren()
  labels.forEach((name,i)=>{
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>{
      for(const el of box.children) el.setAttribute('aria-pressed',String(el===button))
      activate(i)
    }
    box.append(button)
  })
  box.children[initial].click()
}
switcher('screens',['建图','雷达'],i=>{
  const src=i?'console.png':'mapping.png'
  $('screen').src=src
  $('zoom').href=src
  $('caption').textContent=$('screen').alt=i?'Windows 控制台 · 雷达工作台截图':'实车静态建图 · 软件急停锁定'
})
for(const [m,name,base,dep,work,metric,id] of data.modules){
  const b=document.createElement('button')
  b.textContent=name
  if(['控制台','语音','运维'].includes(m))b.className='new'
  b.onclick=()=>{
    for (const el of document.querySelectorAll('#map button')) el.setAttribute('aria-pressed',String(el===b))
    $('module').innerHTML='<small>'+ (b.className?'新增应用':'适配与重构')+'</small><h3>'+name+'</h3><dl><dt>已有基础</dt><dd>'+base+'</dd><dt>组件与接口</dt><dd>'+dep+'</dd><dt>我的工作</dt><dd>'+work+'</dd></dl><div class="highlight">'+metric+'</div>'+link('#'+id,'查看相关案例')
  }
  $(m==='控制台'?'apps':'linux').append(b)
  if(m==='建图')b.dataset.start='1'
}
document.querySelector('[data-start]').click()

// Each result carries the scope of the observation that produced it.
const features=[
 ['R13','SLAM 建图恢复','实车静态','建图在首帧退出。修复后进程保持运行，地图仍然为空。','局部搜索窗口有 45 个区间，没有中心采样点。第二次检查发现扫描时间领先最新坐标变换约 2–20 ms。','我把窗口从 0.45 调至 0.50 m，修正回环步长，再针对当时的驱动把扫描时间前移半个周期。','扫描 10.0 Hz，地图约 0.7 Hz，288 × 248 格。','该偏移依赖驱动的打点方式。公开版区分首束和末束。',robot+'docs/slam.md','源码与排障过程'],
 ['R50','地图保存与续建','实车静态','保存返回成功，重新加载位姿图时 Ceres 仍会退出。','我先检查文件是否完整，再核对位姿图内部。静态样图虽然有文件，却没有连接位姿的约束。','保存时分别检查 YAML、PGM、posegraph 和 data，加载前拦截无约束样图。','无约束样图返回 400 并保持待机，含 40 条约束的旧图加载通过。','只验证加载和退出，未验证移动扩图。',robot+'docs/evolution.md#建图','地图管理记录'],
 ['R45','多源里程计诊断','架空台架','界面位姿在刷新，但底盘缺少可确认的轮速。','融合链路可以利用激光与 IMU 更新估计。单看融合话题无法确定原始里程计是否在工作。','我在同一时间窗口独立采集五路话题，把融合估计和轮速反馈分开显示。','12 秒内融合 360 帧，原始里程计 0 帧。','定位到反馈缺口，不能据此推断车轮运动。','#signals','查看话题统计'],
 ['R25','导航前视与判停范围','离线模型','局部规划器可能输出可行轨迹，控制层却判停。','在 0.12 m/s 恒速条件下，1.2 秒只覆盖 0.144 m。按车体半长、余量和速度项计算，判停范围为 0.311 m。','我在候选配置中将 DWB 前视时间调至 3 秒，分别检查前视范围与近距回波造成的判停。','模型前视 0.144 → 0.360 m。几何脚本 74 条断言通过。','未测实车导航成功率或制动距离。','#planner','对比几何范围'],
 ['R53','遥控指令链路','架空台架','旧版松手消息被服务端忽略，界面输入也不能代表最终速度指令。','接收器未处理 stop 消息。控制层还会独立调整输出，因此需要同时记录两路指令。','我改发全零 teleop 指令，统一按键和摇杆释放逻辑。另一次架空点动中同步采集输入与护栏输出。','15 组采样中，输入峰值 0.080 m/s，输出峰值 0.022 m/s。末 13 组均为零。','采样没有独立轮速，不能计算实际停车时间。','#pulse','逐点对照指令'],
 ['R61','雷达点云显示','静止录屏','车辆静止时，屏幕上的墙面轮廓仍反复闪动。','每圈激光采样位置略有不同，整屏重绘会放大这种视觉跳动。','我把渲染拆为 SVG 图层。静止时保留邻近匹配点，检测到运动、会话切换或超时后重建。','两段新版静止录屏共 1,343 帧，0 帧触发区域像素异常阈值。','只改变显示，不向导航写回保留点，也不推算雷达精度。','#frames','查看逐帧统计'],
 ['R55','控制台断线恢复','浏览器模拟','连接中断后，最后一帧可能让用户误以为仍可控制。','连接状态和最新车辆证据必须一起检查，旧画面不能继续提供可操作入口。','我让面板随连接状态撤下和恢复，分别拦截帧读取和模拟浏览器离线。','两类异常各 5 轮，期间 0 次 POST。','测试未断开实车电源或网络。','../','体验模拟状态'],
 ['R64','IMU 航向与激光配对','合成轨迹','航向越过 ±π 时，普通线性插值可能沿长弧绕行。','要把雷达增量转到正确方向，必须在雷达时间戳两侧找到 IMU 样本，并限制插值范围。','我用 C++ 实现最短角差插值。实验给雷达航向加入每秒 0.002 rad 偏差，其他输入保持理想。','20 秒轨迹产生 200 次估计，最大位置误差 27.93 mm。','这是受控扰动实验，不能代替实车定位精度。','#trajectory','查看误差曲线']
]
const block=(a,b)=>'<dt>'+a+'</dt><dd>'+b+'</dd>'
function feature(i){
  const [id,title,scope,q,a,b,y,bound,href,label]=features[i]
  for(const el of $('choices').children) el.setAttribute('aria-pressed',String(el.dataset.id===id))
  $('detail').innerHTML='<small>'+scope+'</small><h3>'+title+'</h3><p>'+q+'</p><dl>'+block('定位依据',a)+block('实现',b)+'</dl><div class="highlight">'+y+'</div><small class="muted">'+bound+'</small><div class="actions">'+link(href,label)+link('#'+id,'案例链接')+'</div>'
}
features.forEach(([id,title],i)=>{
  const b=document.createElement('button')
  b.innerHTML='<span>0'+(i+1)+'</span>'+title
  b.dataset.id=id
  b.onclick=()=>{feature(i);history.replaceState(null,'','#'+id);if(innerWidth<=920)$('detail').scrollIntoView({block:'start'})}
  $('choices').append(b)
})
feature(0)

const colors=['#68e4c5','#ffc67b']
function graph(a,cols,max,label,pos){
  const x=r=>55+436*(r[0]-a[0][0])/(a.at(-1)[0]-a[0][0]), y=n=>170-152*n/max
  return '<svg viewBox="0 0 500 182" role="img" aria-label="'+label+'">'+[18,56,94,132,170].map(v=>'<path d="M55 '+v+'h436" stroke="#365163" stroke-dasharray="4 3"/><text x="48" y="'+(v+5)+'" text-anchor="end" fill="#a8c1d4" font-size="13" font-family="Consolas,monospace">'+(max*(170-v)/152).toFixed(max<1?2:max===30?1:0)+'</text><text x="48" y="'+(v+5)+'" text-anchor="end" fill="#a8c1d4" font-size="13" font-family="Consolas,monospace">'+(max*(170-v)/152).toFixed(max<1?2:max===30?1:0)+'</text>').join('')+cols.map((c,i)=>{
    const pts=a.map(r=>x(r).toFixed(2)+','+y(r[c]).toFixed(2)).join(' ')
    return '<polyline fill="none" stroke="'+colors[i]+'" stroke-width="2.2" points="'+pts+'"/>'+(pos===undefined?'':a.map((r,j)=>'<circle fill="'+colors[i]+'" stroke="#08131e" cx="'+x(r)+'" cy="'+y(r[c])+'" r="'+(pos===j?6:3)+'"/>').join(''))
  }).join('')+'</svg>'
}
function bars(values,max,unit=''){
 return values.map(([s,n],i)=>'<div class="bar">'+s+'<span><i style="width:'+n/max*100+'%;background:'+colors[i===2&&unit?1:0]+'"></i></span><b>'+n+unit+'</b></div>').join('')
}
function note(title,body,href,label){
 $('note').innerHTML='<h3>'+title+'</h3><p>'+body+'</p>'+link(href,label)
}
const views=['signals','pulse','frames','planner','trajectory']
function plot(i){
 const box=$('plot')
 if(i===0){
   box.innerHTML='<small>12 秒台架采样 / 帧数</small>'+bars([['/imu/data',1201],['/scan',121],['/odom_lidar',120],['/odom_fused',360],['/odom',0]],1201)
   note('五路话题独立计数','融合估计约 30 Hz，底盘原始里程计没有样本。各路的发布频率不同，不能用帧数差推算丢帧率。',desk+'README.md','台架记录')
 }else if(i===1||i===4){
   const pulse=i===1,a=pulse?data.pulse:data.trajectory
   box.innerHTML='<small>'+(pulse?'<span style="color:#68e4c5">● 输入</span><span class="warm">● 护栏输出</span> m/s':'合成轨迹 · 位置误差（mm）')+'</small><div id="curve"></div><small>'+(pulse?'<span>0 ms</span>2,286 ms':'<span>1 s</span>20 s')+'</small><input id="slide" type="range" min="0" max="'+(a.length-1)+'" value="'+(pulse?1:19)+'" aria-label="选择采样点"><div id="read"></div>'
   $('slide').oninput=()=>{
    const j=+$('slide').value,r=a[j]
    $('curve').innerHTML=graph(a,pulse?[1,2]:[5],pulse ? 0.08 : 30,pulse?'双路指令采样':'合成轨迹误差',j)
    $('read').textContent=pulse?r[0]+' ms　输入 '+r[1].toFixed(3)+'　输出 '+r[2].toFixed(3)+' m/s':r[0]+' s　位置误差 '+r[5].toFixed(2)+' mm'
   }
   $('slide').oninput()
   if(pulse)note('架空点动指令','拖动查看 15 组离散采样。时间相对首个样本，连线辅助阅读。末 13 组输入与输出均为零，无法据此确定车轮何时停转。','pulse.csv','指令 CSV')
   else note('合成轨迹位置误差','每秒取一个样本。用理想 IMU 和带航向偏差的激光位姿估计圆周轨迹，20 秒末误差约 27.93 mm。没有加入打滑和外参误差。','trajectory.csv','逐秒数据 CSV')
 }else if(i===2){
   box.innerHTML='<div class="tabs" id="clips"></div><div id="film"></div><div id="measure"></div>'
   switcher('clips',['新版 A','新版 B','旧版'],j=>{
    const a=data.radar[['softFinal','desktop','original'][j]],max=Math.max(...a.map(r=>r[1]))
    $('film').innerHTML='<small>区域像素数　/　峰值 '+max+'</small>'+graph(a,[1],max,'逐帧阈值像素数')+'<small><span>0 s</span>'+(a.at(-1)[0]-a[0][0]).toFixed(2)+' s</small>'
    $('measure').textContent=a.length+' 帧 · '+a.filter(r=>r[1]<500||r[1]>8000||r[2]<15).length+' 帧触发阈值'
   })
   note('固定区域逐帧检查','区域像素少于 500、多于 8,000 或中心像素少于 15 时记为异常。旧版 278 帧超过上限，可能受遮挡或窗口变化影响。各段纵轴独立，不能换算改善百分比。','frames.csv','逐帧 CSV')
   $('note').innerHTML+='<details><summary>检测区域与算法</summary><p>取 x ∈ [320,720)、y ∈ [218,558) 内绿色通道大于 130 的像素。中心矩形取区域内 x ∈ [140,175)、y ∈ [145,185)，单独计数。</p>'+link(desk+'src/radarFilter.ts','显示滤波源码')+'</details>'
 }else{
   box.innerHTML='<small>恒速直线模型 / 距离（mm）</small>'+bars([['原前视',144],['候选前视',360],['判停范围',311]],400,' ')+'<p>0.12 m/s × 1.2 s = 0.144 m<br>0.12 m/s × 3.0 s = 0.360 m</p>'
   note('导航前视范围','判停模型取车体半长 0.155 m、余量 0.060 m，加上 0.8 秒内的恒速位移 0.096 m。候选参数仅做离线分析。',robot+'docs/evolution.md#导航','导航配置分析')
 }
}
switcher('plots',['话题计数','指令采样','画面复核','规划范围','轨迹误差'],plot)

let current='全部'
function records(all=false,selected=''){
 const keyword=$('q').value.trim().toLowerCase()
 const hits=data.cases.filter(row=>(current==='全部'||current===row[1])&&(!$('status').value||$('status').value===row[2])&&row.join(' ').toLowerCase().includes(keyword))
 if(selected)hits.sort((a,b)=>Number(b[0]===selected)-Number(a[0]===selected))
 $('count').textContent=hits.length+' 条记录'
 $('list').innerHTML=hits.slice(0,all?hits.length:5).map(([id,mod,k,t,q,a,b,f])=>'<details '+(id===selected?'open':'')+'><summary><small>'+mod+'</small><span>'+t+'</span><small>'+k+'</small></summary><p>'+q+'</p><p>判断　'+a+'</p><p>改动　'+b+'</p><small>'+f+'　'+link('#'+id,'链接')+'</small></details>').join('')||'<p>没有匹配的记录。</p>'
 $('more').hidden=hits.length<=5||all
}
switcher('filters',['全部',...data.modules.map(m=>m[0])],i=>{current=i?data.modules[i-1][0]:'全部';records()})
$('reset').onclick=()=>{$('q').value=$('status').value='';$('filters').children[0].click()}
$('q').oninput=$('status').onchange=()=>records()
$('more').onclick=()=>{const state=[...$('list').children].map(d=>d.open);records(true);state.forEach((v,i)=>$('list').children[i].open=v)}
for(const n of new Set(data.diff.map(i=>i[0])))$('version').add(new Option(n,n))
$('version').onchange=()=>{
 const a=data.diff.filter(i=>i[0]===$('version').value)
 $('stats').textContent=['改变','新增','移出'].map(k=>k+' '+a.filter(i=>i[2]===k).length).join('　')+'　其中第三方 '+a.filter(i=>i[5].includes('RF2O')).length
 $('files').innerHTML=a.map(([v,n,k,x,y,t])=>'<tr><td>'+k+'</td><td>'+n+(t.includes('RF2O')?' · 第三方':'')+'</td><td>+'+x+'</td><td>−'+y+'</td></tr>').join('')
}
$('version').selectedIndex=1
$('version').onchange()
function locate(){
 const id=location.hash.slice(1)
 const i=features.findIndex(f=>f[0]===id)
 if(i>=0){feature(i);$(innerWidth<=920?'detail':'cases').scrollIntoView()}
 else if(entries.has(id)){$('reset').click();records(false,id);$('list').scrollIntoView()}
 else if(views.includes(id)){$('plots').children[views.indexOf(id)].click();$('lab').scrollIntoView()}
 else if(id==='diff'){$('diff').open=true;$('diff').scrollIntoView()}
}
window.addEventListener('hashchange',locate)
document.addEventListener('click',event=>{
 const a=event.target.closest('a')
 if(a&&a.getAttribute('href')?.startsWith('#')&&a.hash===location.hash)locate()
})
locate()
