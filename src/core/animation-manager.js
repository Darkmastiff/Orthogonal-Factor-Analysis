export class AnimationManager {
  constructor(onStep) {
    // Classroom projectors and background tabs may throttle animation frames.
    // Keep timeline seconds tied to wall time instead of stretching each step indefinitely.
    gsap.ticker.lagSmoothing(0);
    this.onStep = onStep; this.timeline = null; this.steps = []; this.index = -1; this.playing = false;
  }
  load(steps) {
    this.destroy();
    this.steps = steps;
    this.index = steps.length ? 0 : -1;
    this.render();
    if (!steps.length) return;
    this.timeline = gsap.timeline({ paused: true, onComplete: () => { this.playing = false; this.render(); } });
    for (let index = 1; index < steps.length; index++) {
      this.timeline.to({}, { duration: 1.1, onComplete: () => { this.index = index; this.render(); } });
    }
  }
  render() { this.onStep(this.index, this.steps.length, this.playing); }
  play() {
    if (!this.timeline || this.playing) return;
    if (this.index >= this.steps.length - 1) this.replay(false);
    this.playing = true;
    this.timeline.play();
    this.render();
  }
  pause() { this.timeline?.pause(); this.playing = false; this.render(); }
  seek(index) {
    if (!this.steps.length) return;
    this.pause();
    this.index = Math.max(0, Math.min(index, this.steps.length - 1));
    // Suppress intermediate callbacks: render exactly the requested step.
    this.timeline?.seek(this.index * 1.1, true);
    this.render();
  }
  next() { this.seek(this.index + 1); }
  previous() { this.seek(this.index - 1); }
  replay(autoPlay = true) {
    this.seek(0);
    if (autoPlay) this.play();
  }
  destroy() { this.timeline?.kill(); this.timeline = null; this.playing = false; this.steps = []; this.index = -1; }
}
