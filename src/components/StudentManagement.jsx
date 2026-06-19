import { useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { ThemeContext } from '../ThemeContext'

const STUDENT_STORAGE_KEY = 'students'

const majorOptions = [
  'IT',
  'Business Administration',
  'Marketing',
  'Software Engineering',
]

const initialStudents = [
  { id: 'HE205101', name: 'Vu Nam Khanh', age: 20, major: 'Software Engineering' },
  { id: 'HE204051', name: 'Dam Trin Ngoc Ha', age: 21, major: 'IT' },
  { id: 'HE200050', name: 'Pham Minh Hai', age: 19, major: 'Marketing' },
]

function studentReducer(students, action) {
  switch (action.type) {
    case 'ADD_STUDENT':
      return [...students, action.payload]
    case 'DELETE_STUDENT':
      return students.filter((student) => student.id !== action.payload)
    case 'UPDATE_STUDENT':
      return students.map((student) =>
        student.id === action.payload.id ? action.payload : student,
      )
    default:
      return students
  }
}

function loadStudents() {
  const savedStudents = localStorage.getItem(STUDENT_STORAGE_KEY)

  if (!savedStudents) {
    return initialStudents
  }

  try {
    const parsedStudents = JSON.parse(savedStudents)
    return Array.isArray(parsedStudents) ? parsedStudents : initialStudents
  } catch {
    return initialStudents
  }
}

function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext)

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme}>
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  )
}

export default function StudentManagement() {
  const { theme } = useContext(ThemeContext)
  const [students, dispatch] = useReducer(studentReducer, initialStudents, loadStudents)
  const [studentName, setStudentName] = useState('')
  const [studentAge, setStudentAge] = useState('')
  const [studentMajor, setStudentMajor] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [searchText, setSearchText] = useState('')
  const [majorFilter, setMajorFilter] = useState('All Majors')

  const isEditing = editingId !== null

  const filteredStudents = useMemo(() => {
    const keyword = searchText.trim().toLowerCase()

    return students.filter((student) => {
      const matchesName = student.name.toLowerCase().includes(keyword)
      const matchesMajor =
        majorFilter === 'All Majors' || student.major === majorFilter

      return matchesName && matchesMajor
    })
  }, [students, searchText, majorFilter])

  useEffect(() => {
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(students))
  }, [students])

  const clearForm = () => {
    setStudentName('')
    setStudentAge('')
    setStudentMajor('')
    setEditingId(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const name = studentName.trim()
    const age = studentAge.trim()
    const major = studentMajor.trim()

    if (!name || !age || !major) {
      return
    }

    if (isEditing) {
      dispatch({
        type: 'UPDATE_STUDENT',
        payload: { id: editingId, name, age, major },
      })
    } else {
      const nextId =
        students.length === 0
          ? 1
          : Math.max(...students.map((student) => student.id)) + 1

      dispatch({
        type: 'ADD_STUDENT',
        payload: { id: nextId, name, age, major },
      })
    }

    clearForm()
  }

  const handleEdit = (student) => {
    setEditingId(student.id)
    setStudentName(student.name)
    setStudentAge(String(student.age))
    setStudentMajor(student.major)
  }

  const handleDelete = (id) => {
    dispatch({ type: 'DELETE_STUDENT', payload: id })

    if (editingId === id) {
      clearForm()
    }
  }

  return (
    <main className={`app-shell ${theme}`}>
      <section className="student-management">
        <div className="header-row">
          <div>
            <p className="eyebrow">Student Management</p>
            <h1>Manage Students</h1>
          </div>
          <ThemeToggle />
        </div>

        <form className="student-form" onSubmit={handleSubmit}>
          <label>
            Student Name
            <input
              type="text"
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              placeholder="Enter name"
            />
          </label>

          <label>
            Student Age
            <input
              min="1"
              type="number"
              value={studentAge}
              onChange={(event) => setStudentAge(event.target.value)}
              placeholder="Enter age"
            />
          </label>

          <label>
            Student Major
            <select
              value={studentMajor}
              onChange={(event) => setStudentMajor(event.target.value)}
            >
              <option value="">Select major</option>
              {majorOptions.map((major) => (
                <option key={major} value={major}>
                  {major}
                </option>
              ))}
            </select>
          </label>

          <div className="form-actions">
            <button className="primary-button" type="submit">
              {isEditing ? 'Update Student' : 'Add Student'}
            </button>
            {isEditing && (
              <button className="secondary-button" type="button" onClick={clearForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="student-tools">
          <label>
            Search by Name
            <input
              type="text"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search student name"
            />
          </label>

          <label>
            Major Filter
            <select
              value={majorFilter}
              onChange={(event) => setMajorFilter(event.target.value)}
            >
              <option value="All Majors">All Majors</option>
              {majorOptions.map((major) => (
                <option key={major} value={major}>
                  {major}
                </option>
              ))}
            </select>
          </label>

          <p className="total-count">Total: {filteredStudents.length} students</p>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Major</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>{student.id}</td>
                  <td>{student.name}</td>
                  <td>{student.age}</td>
                  <td>{student.major}</td>
                  <td>
                    <div className="row-actions">
                      <button type="button" onClick={() => handleEdit(student)}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(student.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="5">No students found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
