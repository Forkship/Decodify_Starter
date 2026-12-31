import { registerEntity } from '@/core/Registry';
import { Goal } from '@/entities/Goal';
// Chapters own their authored interactions; the loader still creates goal markers.
registerEntity('goal', (scene, spec) => new Goal(scene, spec.x, spec.y));
