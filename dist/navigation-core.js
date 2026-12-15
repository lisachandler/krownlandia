// A bounded walking grid. Segment checks prevent routes cutting through corners.
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
export function createNavigator(blocked,{staticEdges=false}={}){
 const width=113,height=269,minX=-60,minZ=-91,walk=new Uint8Array(width*height);
 // Directed edge masks are safe only when collision geometry stays fixed.
 // The visitor’s off-grid approach is always checked live.
 const checked=staticEdges?new Uint8Array(walk.length):null;
 const clearEdges=staticEdges?new Uint8Array(walk.length):null;
 const point=i=>({x:minX+i%width,z:minZ+Math.floor(i/width)});
 // Reuse the search buffers. A fresh generation makes old costs and parents
 // invisible without filling the whole map before each candidate route.
 const newScratch=()=>({costs:new Float64Array(walk.length),parents:new Int32Array(walk.length),
  seen:new Uint32Array(walk.length),closed:new Uint32Array(walk.length),generation:0});
 let scratch=null;
 for(let i=0;i<walk.length;i++){const p=point(i);walk[i]=!blocked(p.x,p.z);}
 function clear(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*5);for(let j=0;j<=n;j++){const t=n?j/n:0;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}
 function clearEdge(i,d,p,q){
  if(!checked)return clear(p,q);
  const flag=1<<d;
  if(!(checked[i]&flag)){
   if(clear(p,q))clearEdges[i]|=flag;
   checked[i]|=flag;
  }
  return (clearEdges[i]&flag)!==0;
 }
 // Enumerate only nearby cells, in the same row-major order as the full grid.
 // Keep the strict distance checks and segment tests, including existing tie-breaking.
 function nearby(center,radius,visit){
  const left=Math.max(0,Math.ceil(center.x-radius-minX)),right=Math.min(width-1,Math.floor(center.x+radius-minX));
  const top=Math.max(0,Math.ceil(center.z-radius-minZ)),bottom=Math.min(height-1,Math.floor(center.z+radius-minZ));
  for(let z=top;z<=bottom;z++)for(let x=left;x<=right;x++){
   const i=z*width+x;
   if(walk[i])visit(i,{x:minX+x,z:minZ+z});
  }
 }
 function route(start,target){
  let first=-1,distance=Infinity;const goals=new Set();
  nearby(start,2,(i,p)=>{const d=Math.hypot(p.x-start.x,p.z-start.z);if(d<distance&&d<2&&clear(start,p)){first=i;distance=d;}});
  nearby(target,1.8,(i,p)=>{if(Math.hypot(p.x-target.x,p.z-target.z)<1.8)goals.add(i);});
  if(first<0||!goals.size)return [];
  const work=scratch??newScratch();
  scratch=null; // A nested route from a custom collision callback gets separate buffers.
  const {costs,parents,seen,closed}=work,heap=[];
  if(work.generation===0xffffffff){seen.fill(0);closed.fill(0);work.generation=0;}
  const generation=++work.generation;
  function seed(i,g){seen[i]=generation;costs[i]=g;parents[i]=-1;}
  function push(i,f){let at=heap.length;heap.push({i,f});while(at){const up=(at-1)>>1;if(heap[up].f<=f)break;heap[at]=heap[up];at=up;}heap[at]={i,f};}
  function pop(){const top=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c;}heap[i]=last;}return top.i;}
  function search(){
   while(heap.length){const i=pop();if(closed[i]===generation)continue;closed[i]=generation;if(goals.has(i)){const path=[];for(let j=i;j!==-1;j=parents[j])path.push(point(j));return [start,...path.reverse()];}
    const p=point(i),ix=i%width,iz=Math.floor(i/width);
    for(let d=0;d<directions.length;d++){const [dx,dz]=directions[d],x=ix+dx,z=iz+dz;if(x<0||x>=width||z<0||z>=height)continue;const j=z*width+x;if(!walk[j]||closed[j]===generation)continue;const q=point(j);if(!clearEdge(i,d,p,q))continue;const g=costs[i]+Math.hypot(dx,dz);if(seen[j]===generation&&g>=costs[j])continue;seen[j]=generation;costs[j]=g;parents[j]=i;push(j,g+Math.max(0,Math.hypot(q.x-target.x,q.z-target.z)-1.8));}
   }
   return [];
  }
  try {
   seed(first,0);push(first,0);
   const preferred=search();
   if(preferred.length)return preferred;
   // A clear approach to the nearest grid point can end in a pocket.
   // The first search exhausted that component; seed only other reachable
   // grid points, keeping every step (including the approach) collision checked.
   nearby(start,2,(i,p)=>{
    if(closed[i]===generation)return;
    const d=Math.hypot(p.x-start.x,p.z-start.z);
    if(d<2&&clear(start,p)){seed(i,d);push(i,d+Math.max(0,Math.hypot(p.x-target.x,p.z-target.z)-1.8));}
   });
   return search();
  } finally {scratch=work;}
 }
 return {route,clear};
}
