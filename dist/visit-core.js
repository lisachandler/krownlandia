export const VISIT_STORAGE_KEY='krownlandia-visit-v1';
export function createVisit(storage,blocked){
  function validFields(v){return v&&[v.x,v.z,v.yaw,v.pitch].every(Number.isFinite)&&typeof v.night==='boolean'&&Math.abs(v.pitch)<=1.1&&Math.abs(v.yaw)<=Math.PI;}
  function extras(v){const t=v.destination;return {...(t&&Number.isFinite(t.x)&&Number.isFinite(t.z)&&t.x>=-61&&t.x<=53&&(t.x>=-53||t.z>=128)&&t.z>=-92&&t.z<=178&&typeof t.name==='string'&&t.name.trim().length>0&&t.name.length<=160?{destination:{x:t.x,z:t.z,name:t.name}}:{}),...(typeof v.directionsStopped==='boolean'?{directionsStopped:v.directionsStopped}:{})};}
  const readRaw=()=>{try{return JSON.parse(storage.getItem(VISIT_STORAGE_KEY));}catch{return null;}};
  const snapshot=v=>({x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,night:v.night,...extras(v)});
  const valid=v=>validFields(v)&&!blocked(v.x,v.z);
  return {
    read(){const v=readRaw();return valid(v)?snapshot(v):null;},
    readForEntry(gate){
      const v=readRaw();
      if(!validFields(v))return null;
      if(!blocked(v.x,v.z))return {spot:snapshot(v),movedToGate:false};
      // A valid saved point may become occupied when new scenery is added.
      if(v.x< -61||v.x>53||v.z< -92||v.z>178||(v.x< -53&&v.z<128)||(v.z< -79&&Math.abs(v.x)>12))return null;
      const spot={...snapshot(v),x:gate.x,z:gate.z,yaw:0,pitch:0};
      return valid(spot)?{spot,movedToGate:true}:null;
    },
    save(v){if(!valid(v))return false;try{const value=JSON.stringify({x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,night:v.night,...extras(v)});try{if(storage.getItem(VISIT_STORAGE_KEY)===value)return true;}catch{/* A failed read must not prevent an available write. */}storage.setItem(VISIT_STORAGE_KEY,value);return true;}catch{return false;}}
  };
}
