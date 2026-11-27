export class SceneManager {
  constructor(demos, planned, formal = []) {
    this.demos = demos;
    const byNumber = new Map(formal.map(scene => [scene.number, scene]));
    this.planned = planned.map(([number, type, title]) => byNumber.get(number) ?? ({
      id: `planned-${number}`, number, type, title, data_kind: "unverified",
      purpose: "规划占位；未填入任何原实验数字、R 代码或结论",
      takeaway: "待后续独立任务设计、核实和实现。"
    }));
    this.all = [...demos, ...this.planned];
    this.current = demos[0].id;
    this.returnPoint = null;
  }
  get(id = this.current) { return this.all.find(scene => scene.id === id); }
  index() { return this.all.findIndex(scene => scene.id === this.current); }
  go(id, { branch = false } = {}) {
    if (!this.get(id)) return false;
    if (branch && !this.returnPoint) this.returnPoint = this.current;
    this.current = id;
    return true;
  }
  move(offset) {
    const scene = this.all[this.index() + offset];
    if (scene) this.go(scene.id);
    return scene;
  }
  returnToMain() {
    if (!this.returnPoint) return false;
    this.current = this.returnPoint;
    this.returnPoint = null;
    return true;
  }
}
