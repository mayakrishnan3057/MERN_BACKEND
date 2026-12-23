
import React, { useState } from 'react'

const Counter = () => {

  const [count, cetCount] =    useState(0)
 
  

  return (
    <div>
      <h1>Counter</h1>

      <h2>{count}</h2>
    

      <button onClick={() => cetCount(prev => prev + 1)}>
        Increment
      </button>

      <button onClick={() => cetCount(prev => prev - 1)}>
        Decrement
      </button>

      <button onClick={() => cetCount(0)}>
        Reset
      </button>
    </div>
  )
}

export default Counter
