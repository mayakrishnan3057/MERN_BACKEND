
import React, { useState } from 'react'

const Password = () => {

  const [show, setShow] = useState(false)

  return (
    <div>
      <h1>Password</h1>

      <input
        type={show ? "text" : "password"}
        placeholder="Enter Password"
      />

      <button onClick={() => setShow(!show)}>
        {show ? "Hide" : "Show"}
      </button>

    </div>
  )
}

export default Password
