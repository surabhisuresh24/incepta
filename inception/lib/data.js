// Simple in-memory store shared across API routes while the dev server runs
import { getData, saveData } from './db.js'

export function getAllSorted() {
  const data = getData()
  // sort by score desc, then by creation time asc (older first) to keep stable ordering on ties
  return data.branches.slice().sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    const ta = a.created_at || ''
    const tb = b.created_at || ''
    if (ta < tb) return -1
    if (ta > tb) return 1
    return 0
  })
}

export function getById(id) {
  const data = getData()
  return data.branches.find(b => b.id === id)
}

export function updateScore(id, score) {
  const data = getData()
  const b = data.branches.find(b => b.id === id)
  if (!b) return null
  b.score = score
  saveData(data)
  return b
}

export function addBranch(name, score = 0) {
  const data = getData()
  const upperName = name.toUpperCase()
  
  // Check if branch already exists
  if (data.branches.find(b => b.name === upperName)) {
    throw new Error('Branch name already exists')
  }
  
  // assign a monotonic id counter: store nextId in data.json if present
  if (typeof data.nextId === 'undefined') data.nextId = 1
  const id = data.nextId++
  const now = new Date().toISOString()
  const b = { id, name: upperName, score, created_at: now }
  data.branches.push(b)
  saveData(data)
  return b
}

export function deleteBranch(id) {
  const data = getData()
  const index = data.branches.findIndex(b => b.id === id)
  if (index === -1) return null
  const deleted = data.branches.splice(index, 1)[0]
  saveData(data)
  return deleted
}
