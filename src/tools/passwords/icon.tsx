import { Box, Face, FaceIcon } from '../../shared/ui/FaceIcon';

/** Una llave. */
export default function Icon() {
  return (
    <FaceIcon>
      <g transform="rotate(45 32 32)">
        <Box x={24} y={28.5} w={36} h={7} r={3} fill="#ffc933" shade="#e0a411" band={2.5} />
        <path d="M44 35h6v10h-3v-3.5h-3z" fill="#ffc933" stroke-width="2.8" />
        <path d="M53 35h7v12h-4v-4.5h-3z" fill="#ffc933" stroke-width="2.8" />
        <Box x={31} y={25.5} w={5} h={13} r={2} fill="#ffc933" shade="#e0a411" band={2.5} />
        <circle cx="5" cy="32" r="8.5" fill="#ffc933"/>
        <circle cx="14" cy="23" r="8.5" fill="#ffc933"/>
        <circle cx="14" cy="41" r="8.5" fill="#ffc933"/>
        <circle cx="23" cy="32" r="8.5" fill="#ffc933"/>
        <circle cx="5" cy="32" r="6.9" fill="#ffc933" stroke="none"/>
        <circle cx="14" cy="23" r="6.9" fill="#ffc933" stroke="none"/>
        <circle cx="14" cy="41" r="6.9" fill="#ffc933" stroke="none"/>
        <circle cx="23" cy="32" r="6.9" fill="#ffc933" stroke="none"/>
        <circle cx="14" cy="32" r="12.5" fill="#ffc933" stroke="#e0a411" stroke-width="2.4"/>
      </g>
      <Face x={19.5} y={17.5} gap={8} r={2.7} />
    </FaceIcon>
  );
}
