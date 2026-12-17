// Polar coordinates around a moving point keep the camera above the board
// throughout a handoff, including a half-turn between the teams.
import * as T from "three";

import { BOARD_VIEWS } from "../demo.js";

export function roleCamera(camera,controls) {
  let flight;
  const offset=new T.Vector3(), spherical=new T.Spherical();
  controls.addEventListener("start",()=>{flight=null;});
  function update(now) {
    if(!flight)return;
    const {from,to,aim,target,start}=flight;
    const t=Math.min(1,(now-start)/1250);
    const k=t*t*(3-2*t);
    controls.target.lerpVectors(aim,target,k);
    spherical.set(T.MathUtils.lerp(from.radius,to.radius,k),
      T.MathUtils.lerp(from.phi,to.phi,k),T.MathUtils.lerp(from.theta,to.theta,k));
    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
    if(t===1)flight=null;
  }
  return {
    get moving(){return Boolean(flight);},
    go(role,still) {
      const view=BOARD_VIEWS[role];
      if(!view)return;
      // Flush any residual drag damping before taking the starting bearing.
      controls.enableDamping=false;controls.update();controls.enableDamping=true;
      const aim=controls.target.clone(),target=new T.Vector3(...view.aim);
      const from=new T.Spherical().setFromVector3(offset.copy(camera.position).sub(aim));
      const to=new T.Spherical().setFromVector3(offset.set(...view.eye).sub(target));
      const delta=to.theta-from.theta;
      to.theta=from.theta+Math.atan2(Math.sin(delta),Math.cos(delta));
      const start=performance.now();
      flight={from,to,aim,target,start};
      update(still ? start+1250 : start);
      controls.update();
    }, update
  };
}
