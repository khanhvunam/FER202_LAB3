import { useState } from 'react'
import './App.css'
import StudentManagement from './components/StudentManagement'
import { ThemeContext } from './ThemeContext'

export default function App() {
  const [theme, setTheme] = useState('light')

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <StudentManagement />
    </ThemeContext.Provider>
  )
}
