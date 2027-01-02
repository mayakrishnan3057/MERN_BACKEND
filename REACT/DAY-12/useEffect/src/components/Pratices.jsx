import React, { useEffect, useState } from 'react'

const Pratices = () => {
    const [count,setCount]=useState(0)


    useEffect(()=>{
        console.log(count);
        
    },[count]);
  return (
   <>
   <div>
      <p>{count}</p>
      <button onClick={()=>setCount(count + 1)}>click button</button>
   </div>
   </>
  )
}

export default Pratices