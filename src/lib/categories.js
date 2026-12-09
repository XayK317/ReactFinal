export const categories = [
  { value: 'travel', label: 'Travel' },
  { value: 'nature', label: 'Nature' },
  { value: 'landmarks', label: 'Landmarks' },
  { value: 'scavenger hunts', label: 'Scavenger hunts' },
];

export function groupDiscoveries(items) {
  const groups = categories.map(({ value, label }) => ({ value, label, items: [] }));
  const uncategorized = { value: '', label: 'Uncategorized', items: [] };

  for (const item of items) {
    const group = groups.find(({ value }) => value === item.category) || uncategorized;
    group.items.push(item);
  }

  return [...groups, uncategorized].filter((group) => group.items.length > 0);
}
