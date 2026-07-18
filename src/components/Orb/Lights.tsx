/**
 * Lighting rig for the AI Core. Kept separate from Scene so the light
 * setup can be reused if we add secondary 3D scenes later (e.g. a mini
 * orb indicator in the Header) without duplicating tuning.
 */
export function Lights() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 3]} intensity={40} color="#38bdf8" />
      <pointLight position={[-3, -2, 2]} intensity={20} color="#34d399" />
      <pointLight position={[0, 0, -4]} intensity={15} color="#7dd3fc" />
    </>
  );
}
