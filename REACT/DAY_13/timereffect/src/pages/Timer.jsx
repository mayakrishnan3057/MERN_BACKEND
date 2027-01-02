import React, { useEffect, useState } from 'react'

const Timer = () => {
    const[count,setCount]=useState(0)
    // const[stop,setStop]=useState(false)




    useEffect(()=>{
        if(stop) return
        const timer= setInterval(() => {
            setCount((p)=> p + 1)
             },1000);


              return () => {
      clearInterval(timer)
    }

    },)
const handilclick=()=>{
   setStop(true)
}

const handilreset=()=>{
    setCount(0)
    setStop(false)
}

  return (
   <>
   <div>{count}</div>
   <button onClick={handilclick}>stop</button>
   <button onClick={handilreset}>Reset</button>
   </>
  )
}

export default Timer