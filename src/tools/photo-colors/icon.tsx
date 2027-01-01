import { Box, Eyes, FaceIcon } from '../../shared/ui/FaceIcon';

/** Un gotero que toma un color. */
export default function Icon() {
  return (
    <FaceIcon>
      <g transform="rotate(45 32 32)">
        <path d="M23 4a9 8 0 0 1 18 0v14H23z" fill="#c9b3f7" />
        <path d="M21 19h22v26l-8 12h-6l-8-12z" fill="#fffdf7" />
        <path d="M22 37h20v7l-8 11h-4l-8-11z" fill="#9edcf2" stroke="none" />
        <path d="M21 19h22v26l-8 12h-6l-8-12z" fill="none" />
        <Box x={16} y={15} w={32} h={8} r={3} fill="#c9b3f7" shade="#a98fe8" band={3} />
      </g>
      <Eyes x={31} y={31} gap={10} r={3.3} />
      <path d="M9 47q8 9 5 13a6 6 0 0 1-10 0q-3-4 5-13z" fill="#9edcf2" stroke-width="2.8" />
    </FaceIcon>
  );
}
