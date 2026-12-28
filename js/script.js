const apiUrl = "https://rickandmortyapi.com/api/character"
const perPage = 6

const params = new URLSearchParams(window.location.search)
const keyword = (params.get("search") || "").trim()
let currentPage = Number(params.get("page")) || 1
let list = []
let totalPages = 1

const wrapper = document.createElement("div")
wrapper.className = "wrapper"

const title = document.createElement("h1")
title.textContent = "Rick and Morty Characters"

const searchWrap = document.createElement("div")
searchWrap.className = "search-wrap"

const searchInput = document.createElement("input")
searchInput.type = "text"
searchInput.className = "search-input"
searchInput.placeholder = "Search character..."
searchInput.value = keyword
searchInput.disabled = true
searchWrap.append(searchInput)

const statusText = document.createElement("p")
statusText.className = "status"

const grid = document.createElement("div")
grid.className = "grid"

const pagination = document.createElement("div")
pagination.className = "pagination"

wrapper.append(title, searchWrap, statusText, grid, pagination)
document.body.append(wrapper)

function makeInfo(label, value) {
  const p = document.createElement("p")
  const b = document.createElement("strong")
  b.textContent = label + ": "
  p.append(b, value)
  return p
}

function applyFilter(results) {
  if (!keyword) return results

  const q = keyword.toLowerCase()
  return results.filter((item) =>
    item.name.toLowerCase().includes(q) ||
    item.status.toLowerCase().includes(q) ||
    item.species.toLowerCase().includes(q) ||
    item.gender.toLowerCase().includes(q) ||
    item.origin.name.toLowerCase().includes(q) ||
    item.location.name.toLowerCase().includes(q)
  )
}

function showCards(items) {
  grid.textContent = ""

  if (items.length === 0) {
    const empty = document.createElement("p")
    empty.className = "empty"
    empty.textContent = "No characters found."
    grid.append(empty)
    return
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i]

    const card = document.createElement("div")
    card.className = "card"

    const img = document.createElement("img")
    img.src = item.image
    img.alt = item.name

    const body = document.createElement("div")
    body.className = "card-body"

    const name = document.createElement("h3")
    name.textContent = item.name

    body.append(
      name,
      makeInfo("Status", item.status),
      makeInfo("Species", item.species),
      makeInfo("Gender", item.gender),
      makeInfo("Origin", item.origin.name),
      makeInfo("Location", item.location.name)
    )

    card.append(img, body)
    grid.append(card)
  }
}

function showPagination() {
  pagination.textContent = ""
  if (totalPages <= 1) return

  const prev = document.createElement("button")
  prev.type = "button"
  prev.className = "page-btn"
  prev.textContent = "Prev"
  prev.disabled = currentPage <= 1
  prev.addEventListener("click", () => {
    renderPage(currentPage - 1)
  })
  pagination.append(prev)

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = i === currentPage ? "page-btn active" : "page-btn"
    btn.textContent = i
    btn.addEventListener("click", () => {
      if (i !== currentPage) renderPage(i)
    })
    pagination.append(btn)
  }

  const next = document.createElement("button")
  next.type = "button"
  next.className = "page-btn"
  next.textContent = "Next"
  next.disabled = currentPage >= totalPages
  next.addEventListener("click", () => {
    renderPage(currentPage + 1)
  })
  pagination.append(next)
}

function renderPage(page) {
  if (page < 1) page = 1
  if (page > totalPages) page = totalPages
  currentPage = page

  params.set("page", currentPage)
  window.history.replaceState(null, "", "?" + params.toString())

  const start = (currentPage - 1) * perPage
  const shown = list.slice(start, start + perPage)

  if (keyword) {
    statusText.textContent = `Showing ${shown.length} of ${list.length} results for "${keyword}"`
  } else {
    statusText.textContent = `Showing ${shown.length} of ${list.length} characters`
  }

  showCards(shown)
  showPagination()
}

function handleError(err) {
  list = []
  totalPages = 1
  statusText.textContent = err.message
  showCards([])
  showPagination()
}

// async-await + try-catch
async function loadAsync() {
  statusText.textContent = "Loading..."
  try {
    const res = await fetch(apiUrl)
    if (!res.ok) throw new Error("Failed to fetch data")
    const data = await res.json()
    list = applyFilter(data.results)
    totalPages = Math.ceil(list.length / perPage) || 1
    renderPage(currentPage)
  } catch (err) {
    handleError(err)
  }
}

// then-catch
function loadThen() {
  statusText.textContent = "Loading..."
  fetch(apiUrl)
    .then((res) => {
      if (!res.ok) throw new Error("Failed to fetch data")
      return res.json()
    })
    .then((data) => {
      list = applyFilter(data.results)
      totalPages = Math.ceil(list.length / perPage) || 1
      renderPage(currentPage)
    })
    .catch((err) => {
      handleError(err)
    })
}

if (keyword) {
  loadThen()
} else {
  loadAsync()
}
