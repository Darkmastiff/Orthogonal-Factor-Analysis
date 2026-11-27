// Pure transition rule: the presenter advances within a scene before changing scenes.
// An empty planned scene has a single navigable placeholder state.
export function stageTransition(index, count, direction) {
  if (count === 0) return direction > 0
    ? { sceneOffset: 1, step: 0 }
    : { sceneOffset: -1, step: "last" };
  const last = Math.max(0, count - 1);
  if (direction > 0) return index < last
    ? { sceneOffset: 0, step: index + 1 }
    : { sceneOffset: 1, step: 0 };
  return index > 0
    ? { sceneOffset: 0, step: index - 1 }
    : { sceneOffset: -1, step: "last" };
}
