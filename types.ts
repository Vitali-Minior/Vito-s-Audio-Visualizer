
export type AudioSourceState = 'idle' | 'requesting' | 'playing';

export interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    alpha: number;
    decay: number;
    color: string;
}
