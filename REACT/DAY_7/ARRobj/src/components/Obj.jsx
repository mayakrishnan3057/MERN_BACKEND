
import React, { useState } from 'react'

const Obj = () => {

  const [user, setUser] = useState({ name: "Bala", age: 22,city: "Chennai"
  })

 
  const addEmail = () => {setUser({ ...user,  email: "bala@gmail.com"})
  }

 
  const updateName = () => {setUser({...user, name: "Maya"})
  }

  
  const updateAge = () => {setUser({...user,age: 25})
  }

 
  const deleteCity = () => {const { city, ...rest } = user
setUser(rest)
  }

  const updateMultiple = () => {
    setUser({
      ...user,
      name: "Arun",
      age: 30,
      email: "arun@gmail.com"
    })
  }

  return (
    <div className="p-5">

      <h1 className="text-2xl font-bold mb-4">
        User Profile Management
      </h1>

      <button onClick={addEmail} className="bg-blue-500 text-white p-2 m-2">
        Add Email
      </button>

      <button onClick={updateName} className="bg-green-500 text-white p-2 m-2">
        Update Name
      </button>

      <button onClick={updateAge} className="bg-orange-500 text-white p-2 m-2">
        Update Age
      </button>

      <button onClick={deleteCity} className="bg-red-500 text-white p-2 m-2">
        Delete City
      </button>

      <button onClick={updateMultiple} className="bg-purple-500 text-white p-2 m-2">
        Update Multiple
      </button>

      <h2 className="text-xl font-bold mt-5">
        Updated User Object
      </h2>

      <pre className="bg-gray-900 text-green-400 p-4 mt-3 rounded">
        {JSON.stringify(user, null, 2)}
      </pre>

    </div>
  )
}

export default Obj
