type Point=[number,number]
type Pose={x:number;y:number;yaw:number}
type Track={point:Point; seen:number}
export type Scan={points:Point[];pose:Pose;frame:string;ts:number;session:string;still:boolean}

// Display coordinates only. Never feed retained points back to navigation.
export function project(scan:Scan,pose:Pose):Point[]{
  if(['base_link','base_footprint','laser'].includes(scan.frame)) return scan.points
  const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw)
  return scan.points.map(([x,y])=>[c*(x-pose.x)+s*(y-pose.y),c*(y-pose.y)-s*(x-pose.x)])
}

export function stabilize(scan:Scan, previous?:{scan:Scan; tracks:Track[]}) {
  const old=previous?.scan
  const points=project(scan,scan.pose)
  const tracks:Track[]=[]
  const stable=old && scan.still && old.still && scan.session===old.session &&
    scan.frame===old.frame && scan.ts>old.ts && scan.ts-old.ts<0.65 &&
    Math.hypot(scan.pose.x-old.pose.x,scan.pose.y-old.pose.y)<0.008 &&
    Math.abs(scan.pose.yaw-old.pose.yaw)<0.008
  const prior=stable ? previous!.tracks : []
  // The angular phase of the decimated scan changes between revolutions.
  // Match both ways so neighboring rays on a wall do not double its density.
  const covered=new Set<Point>()
  for(const t of prior){
    const [x,y]=t.point
    const radius=Math.min(.14,.028+.019*Math.hypot(x,y))
    let seen=false
    for(const p of points){
      if((p[0]-x)**2+(p[1]-y)**2 <= radius*radius){
        covered.add(p)
        seen=true
      }
    }
    if(seen) tracks.push({point:t.point,seen:scan.ts})
    else if(scan.ts-t.seen<.61) tracks.push(t)
  }
  for(const point of points) if(!covered.has(point)) tracks.push({point,seen:scan.ts})
  return {scan,tracks}
}
