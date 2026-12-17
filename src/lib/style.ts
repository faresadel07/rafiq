// Background gradient for an event card, from the event's hue.
export const eventBg = (hue: number) => `linear-gradient(145deg, hsl(${hue} 70% 42%), hsl(${(hue + 40) % 360} 75% 28%))`
