const clone = value => structuredClone(value);
export const parametersOf = scene => scene.parameters ?? (scene.parameter ? [scene.parameter] : []);

export class StateManager {
  constructor() { this.baselines = new Map(); this.temporary = new Map(); }
  register(scene, data) {
    const baseline = {};
    const definitions = parametersOf(scene);
    for (const parameter of definitions) {
      const key = parameter.key;
      const value = data.parameter_defaults?.[key];
      if (!this.valid(parameter, value)) throw new Error(`Invalid approved baseline: ${scene.id}/${key}`);
      baseline[key] = value;
    }
    if (new Set(definitions.map(parameter => parameter.key)).size !== definitions.length) throw new Error(`Duplicate parameter key: ${scene.id}`);
    this.definitions ??= new Map();
    this.definitions.set(scene.id, clone(definitions));
    this.baselines.set(scene.id, clone(baseline));
    this.temporary.set(scene.id, clone(baseline));
  }
  get(id) { return clone(this.temporary.get(id) ?? {}); }
  valid(parameter, value) {
    if (parameter.type === "enum") return parameter.options?.includes(value) ?? false;
    if (!Number.isFinite(value) || value < parameter.min || value > parameter.max) return false;
    const quotient = (value - parameter.min) / parameter.step;
    return Number.isFinite(quotient) && Math.abs(quotient - Math.round(quotient)) < 1e-8;
  }
  set(id, key, value) {
    const definition = this.definitions?.get(id)?.find(parameter => parameter.key === key);
    if (!definition || !this.valid(definition, value)) return false;
    this.temporary.get(id)[key] = value;
    return true;
  }
  reset(id) {
    this.temporary.set(id, clone(this.baselines.get(id) ?? {}));
    return this.get(id);
  }
}
