
import React, { useEffect, useState } from 'react'

const Increment = () => {

  const [count, setCount] = useState(0)

  const handliclick = () => {
    setCount(count + 1)
  }

  useEffect(() => {
    console.log("Count value:", count)
  })

  return (
    <>
      <p>Count: {count}</p>

      <button onClick={handliclick}>
        Increment
      </button>
    </>
  )
}

export default Increment
