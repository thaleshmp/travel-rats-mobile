/** Stable spot id shared with the database seed (api/db/migrations), e.g. `lisboa-se-de-lisboa`. */
export function spotId(cityId: string, name: string) {
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return cityId + '-' + slug;
}
