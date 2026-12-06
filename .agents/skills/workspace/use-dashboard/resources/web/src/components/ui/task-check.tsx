export function TaskCheck({ checked }: { checked: boolean }) {
  return <input type="checkbox" checked={checked} disabled readOnly className="mr-2 align-middle" />;
}
