const dateFormatter = new Intl.DateTimeFormat('fr');
const timeFormatter = new Intl.DateTimeFormat('fr', {
  hour: '2-digit',
  minute: '2-digit',
});

export default function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  return `${dateFormatter.format(date)} à ${timeFormatter.format(date)}`;
}
