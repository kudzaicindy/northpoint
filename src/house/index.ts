import type { HouseModule } from './api';
import { createHouse } from './scene';

const api: HouseModule = { create: createHouse };
window.ArcHouse = api;
