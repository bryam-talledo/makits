import { answer } from '../background';
import { openReduced } from './open';

answer(openReduced, ({ bitmap }) => [bitmap]);
