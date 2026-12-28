const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ');

/** True if every word typed appears somewhere in the given fields. */
export function matches(query, ...fields) {
  const text = plain(fields.filter(Boolean).join(' '));
  return plain(query).split(' ').filter(Boolean).every((word) => text.includes(word));
}
