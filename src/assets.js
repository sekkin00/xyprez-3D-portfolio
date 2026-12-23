// Keep the download filename separate from its cache key.
export function assetUrl(path) {
  return `${import.meta.env.BASE_URL}${path}?v=${__BUILD_ID__}`
}
