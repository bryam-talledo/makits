/** Un texto para quien usa ratón y otro para quien usa el dedo. El CSS muestra solo el que toca. */
export default function PointerText({ mouse, touch }: { mouse: string; touch: string }) {
  return (
    <>
      <span className="only-mouse">{mouse}</span>
      <span className="only-touch">{touch}</span>
    </>
  );
}
