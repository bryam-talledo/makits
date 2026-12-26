import { answer } from '../../shared/background';
import { readPhoto } from './read-photo';

answer(readPhoto, ({ bitmap }) => [bitmap]);
