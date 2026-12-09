const ENTRANCE_DURATION = .72;

export function animateCharacters(characters, elapsed, reducedMotion = false) {
  characters.forEach((character, index) => {
    const delay = index * .2;
    const progress = reducedMotion ? 1 : Math.min(1, Math.max(0, (elapsed - delay) / ENTRANCE_DURATION));
    const eased = 1 - Math.pow(1 - progress, 3);
    character.scale.setScalar(Math.max(.001, eased));
    const bob = reducedMotion || progress < 1 ? 0 : Math.sin(elapsed * 2.2 + index) * .06;
    character.position.y = character.userData.baseY + bob;
    character.rotation.y = reducedMotion ? 0 : Math.sin(elapsed * .75 + index * 1.7) * .06;
  });
}
