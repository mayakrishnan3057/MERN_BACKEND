
import React, { useState } from 'react'

const Crud = () => {

  
  const [userData, setUserData] = useState({userName: "",userEmail: "",userAge: ""  })

  
  const [arr, setArr] = useState([])

  
  const handleChange = (e) => {
    setUserData({...userData,[e.target.name]: e.target.value})
  }


  const handleClick = (e) => {
    e.preventDefault()

    const obj = { id: Date.now(),userName: userData.userName,userEmail: userData.userEmail,userAge: userData.userAge
    }

    setArr((prev) => [...prev, obj])

    setUserData({userName: "",userEmail: "",userAge: ""
     })

    alert("Task Added Successfully!")
  }

  return (
    <div className="p-5">

      <h1 className="text-2xl font-bold mb-4">
        User Registration
      </h1>

      <form onSubmit={handleClick}>

        <input
          type="text"
          name="userName"
          value={userData.userName}
          onChange={handleChange}
          placeholder="Enter Name"
          className="border p-2 m-2"
          required
        />

        <input
          type="email"
          name="userEmail"
          value={userData.userEmail}
          onChange={handleChange}
          placeholder="Enter Email"
          className="border p-2 m-2"
          required
        />

        <input
          type="number"
          name="userAge"
          value={userData.userAge}
          onChange={handleChange}
          placeholder="Enter Age"
          className="border p-2 m-2"
          required
        />

        <button
          type="submit"
          className="bg-blue-500 text-white p-2 rounded"
        >
          Add Task
        </button>

      </form>

      <h2 className="text-xl font-bold mt-5">
        User Records
      </h2>

      {arr.map((item) => (
        <div key={item.id} className="border p-3 m-2">

          <h3>Name: {item.userName}</h3>
          <h3>Email: {item.userEmail}</h3>
          <h3>Age: {item.userAge}</h3>

        </div>
      ))}

    </div>
  )
}

export default Crud
