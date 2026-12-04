// Fixed simulation time. Discard wall-clock backlog, never skip simulation ticks.
export class Scheduler {
 constructor(){this.credit=0;this.last=null;}
 reset(){this.credit=0;this.last=null;}
 update(now,world){if(this.last===null){this.last=now;return 0;}const elapsed=Math.max(0,Math.min(250,now-this.last));this.last=now;if(!world.speed){this.credit=0;return 0;}this.credit+=elapsed*world.speed/50;const count=Math.min(40,Math.floor(this.credit));this.credit=Math.min(40,this.credit-count);world.step(count);return count;}
}
