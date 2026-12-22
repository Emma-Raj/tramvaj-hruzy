const ENTRANCE_DURATION = .72;

export function animateCharacters(characters, elapsed, reducedMotion = false, arriving) {
  characters.forEach((character, index) => {
    const delay = arriving === undefined ? index * .2 : 0;
    const stationary = arriving !== undefined && arriving !== character.userData.card.id;
    const progress = reducedMotion || stationary ? 1 : Math.min(1, Math.max(0, (elapsed - delay) / ENTRANCE_DURATION));
    const eased = 1 - Math.pow(1 - progress, 3);
    character.scale.setScalar(Math.max(.001, eased));
    const breath = reducedMotion || progress < 1 ? 0 : Math.sin(elapsed * 2.2 + index) * .013;
    character.scale.y *= 1 + breath;
    const facing = character.userData.card.facing;
    const rig = character.userData.model.userData;
    rig.idle?.(elapsed+index, reducedMotion || progress<1);
    if (rig.legs) {
      character.scale.set(1, 1 + breath, 1);
      const approach = (1-eased)*.85;
      character.position.z = character.userData.card.position[2] + (facing == null ? approach : Math.cos(facing)*approach);
      if (facing != null) character.position.x = character.userData.card.position[0] + Math.sin(facing)*approach;
      rig.legs.forEach((leg, i) => {
        leg.rotation.x = (leg.userData.restAngle ?? 0) + (reducedMotion ? 0 : Math.sin(progress * Math.PI * 4 + i * Math.PI) * .3 * (1-progress));
      });
      if (rig.tail) rig.tail.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * 4) * .29;
    }
    if(!reducedMotion) {
      const react=Math.max(0,1-(performance.now()-(character.userData.reaction??-10000))/650);
      const hover=character.userData.hover?1.07:1;
      character.scale.multiplyScalar(hover);
      character.position.y=character.userData.baseY+Math.sin(react*Math.PI)*.13;
      rig.arms?.forEach((arm,i)=>arm.rotation.z=Math.sin(elapsed*3+i)*.20);
    }
    character.rotation.y = (facing ?? 0) + (reducedMotion ? 0 : Math.sin(elapsed * .75 + index * 1.7) * .06);
  });
}
