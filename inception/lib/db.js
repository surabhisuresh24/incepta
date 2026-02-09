import fs from 'fs'
import path from 'path'

const dbPath = path.join(process.cwd(), 'data.json')

function readData() {
  try {
    if (fs.existsSync(dbPath)) {
      const content = fs.readFileSync(dbPath, 'utf-8')
      return JSON.parse(content)
    }
  } catch (err) {
    console.error('Error reading data.json:', err)
  }
  return { branches: [] }
}

function writeData(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8')
  } catch (err) {
    console.error('Error writing data.json:', err)
  }
}

export function getData() {
  return readData()
}

export function saveData(data) {
  writeData(data)
}

