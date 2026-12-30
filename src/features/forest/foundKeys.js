const NAME = 'keys'

/** Ids of the keys this visitor has found, also on earlier visits. */
export function readKeys() {
  try {
    return new Set(JSON.parse(localStorage.getItem(NAME) ?? '[]'))
  } catch {
    return new Set()
  }
}

export function saveKeys(keys) {
  try {
    localStorage.setItem(NAME, JSON.stringify([...keys]))
  } catch {
    // Private browsing: the keys then only count until the page is closed.
  }
}
