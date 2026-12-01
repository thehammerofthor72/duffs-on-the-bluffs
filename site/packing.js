const packingList = document.querySelector('#packing-list')
const storageKey = 'duffs-2027-packing-list'

if (packingList) {
  const checkboxes = Array.from(packingList.querySelectorAll('input[type="checkbox"]'))

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(saved)) {
      for (const checkbox of checkboxes) {
        checkbox.checked = saved.includes(checkbox.value)
      }
    }
  } catch {
    // The checklist is still usable when storage is unavailable or corrupt.
  }

  packingList.addEventListener('change', () => {
    const checked = checkboxes.filter(checkbox => checkbox.checked).map(checkbox => checkbox.value)
    try {
      localStorage.setItem(storageKey, JSON.stringify(checked))
    } catch {
      // The browser may block persistent storage.
    }
  })
}
