
import React, { useState } from 'react'

const Counter = () => {

  const [count, setCount] = useState(0)

  const handliclick = () => {
    setCount(count + 1)


    useEffect(() => { setCount((prev) => prev + 1)
}, [])
  }

  return (
    <>
      <p>{count}</p>
      <button onClick={handliclick}>Click Increase</button>
    </>
  )
}

export default Counter
