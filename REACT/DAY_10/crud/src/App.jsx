
import React, { useState } from 'react'
import Crud from './components/Crud'

const App = () => {


  const [userData, setUserData] = useState({userName: "",userEmail: "",userAge: ""
  })

  
  const handleChange = (e) => {
    setUserData({...userData,[e.target.name]: e.target.value
    })
  }

  return (
<>
   <div> 
    <Crud/>
    </div>
    <div className="p-5">

      <h1 className="text-2xl font-bold mb-4">
        User Details
      </h1>

      
      <input
        type="text"
        name="userName"
        value={userData.userName}
        onChange={handleChange}
        placeholder="Enter Name"
        className="border p-2 m-2"
      />

     
      <input
        type="email"
        name="userEmail"
        value={userData.userEmail}
        onChange={handleChange}
        placeholder="Enter Email"
        className="border p-2 m-2"
      />

      
      <input
        type="number"
        name="userAge"
        value={userData.userAge}
        onChange={handleChange}
        placeholder="Enter Age"
        className="border p-2 m-2"
      />

     
      <h2>Name: {userData.userName}</h2>
      <h2>Email: {userData.userEmail}</h2>
      <h2>Age: {userData.userAge}</h2>

    </div>
    </>
  
  )
}

export default App
