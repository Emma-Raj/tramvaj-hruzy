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
    const rig = character.userData.model.userData;
    if (rig.legs) {
      character.scale.set(1, 1 + breath, 1);
      character.position.z = character.userData.card.position[2] + (1 - eased) * .85;
      rig.legs.forEach((leg, i) => {
        leg.rotation.x = reducedMotion ? 0 : Math.sin(progress * Math.PI * 4 + i * Math.PI) * .3 * (1-progress);
      });
      if (rig.tail) rig.tail.rotation.z = reducedMotion ? 0 : Math.sin(elapsed * 4) * .29;
    }
    character.rotation.y = reducedMotion ? 0 : Math.sin(elapsed * .75 + index * 1.7) * .06;
  });
}
