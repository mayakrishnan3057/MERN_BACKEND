
import React, { useState } from 'react'

const Arrobj = () => {

 
  const [students, setStudents] = useState([
    { id: 1, name: "Bala", marks: 80 },
    { id: 2, name: "Arun", marks: 65 },
    { id: 3, name: "Priya", marks: 90 }
  ])

  
  const [name, setName] = useState("")
  const [marks, setMarks] = useState("")

  const addStudent = () => {

    if (name.trim() === "" || marks === "") {
      alert("Please enter all details")
      return
    }

    const obj = {
      id: Date.now(),
      name: name,
      marks: Number(marks)
    }

    setStudents((prev) => [...prev, obj])

    setName("")
    setMarks("")
  }

 
  const updateStudent = (id) => {

    setStudents((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, name: "Maya", marks: 95 }
          : item
      )
    )
  }

 
  const deleteStudent = (id) => {

    setStudents((prev) =>
      prev.filter((item) => item.id !== id)
    )
  }

 
  const increaseMarks = () => {

    setStudents((prev) =>
      prev.map((item) => ({
        ...item,
        marks: Math.min(item.marks + 5, 100)
      }))
    )
  }

  
  const topStudents = students.filter(
    (item) => item.marks > 75
  )

  return (
    <div className="p-5">

      <h1 className="text-2xl font-bold mb-4">
        Student Management
      </h1>

     

      <input
        type="text"
        placeholder="Enter Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="border p-2 m-2"
      />

      <input
        type="number"
        placeholder="Enter Marks"
        value={marks}
        onChange={(e) => setMarks(e.target.value)}
        className="border p-2 m-2"
      />

      <button
        onClick={addStudent}
        className="bg-blue-500 text-white p-2 rounded"
      >
        Add Student
      </button>

     

      <h2 className="text-xl font-bold mt-5">
        Total Students: {students.length}
      </h2>


      <button
        onClick={increaseMarks}
        className="bg-green-600 text-white p-2 rounded mt-3"
      >
        Increase All Marks +5
      </button>

     

      <h2 className="text-xl font-bold mt-5">
        All Students
      </h2>

      {students.map((item) => (
        <div key={item.id} className="border p-3 m-2">

          <h3>Name: {item.name}</h3>
          <h3>Marks: {item.marks}</h3>
          <h3>ID: {item.id}</h3>

          <button
            onClick={() => updateStudent(item.id)}
            className="bg-orange-500 text-white p-2 m-2 rounded"
          >
            Update
          </button>

          <button
            onClick={() => deleteStudent(item.id)}
            className="bg-red-500 text-white p-2 rounded"
          >
            Delete
          </button>

        </div>
      ))}

      

      <h2 className="text-xl font-bold mt-5">
        Students Above 75 Marks
      </h2>

      {topStudents.map((item) => (
        <div key={item.id} className="bg-green-100 p-3 m-2">

          <h3>Name: {item.name}</h3>
          <h3>Marks: {item.marks}</h3>

        </div>
      ))}

    </div>
  )
}

export default Arrobj
