export function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
export default function Brand() {
  return (
    <a className="brand" href="/" aria-label="COST home">
      <Mark />
      COST
    </a>
  );
}
