import React from 'react'
import { useState } from 'react'

const App = () => {

  const [count,setCount]=useState(["HTML","CSS","JS"])
 


  const handclick = ()=>{
    const copy=[...count,"REACT"]
   setCount(copy)
  }


  const update =()=>{
    setCount((p)=>[...p].map((e,i)=>i==1?"NODE":e))
  }




  return (
   <>
   <div>
   <h2>{count.map((e,i)=>(
  <div key={i}>{e}</div>
   ))}</h2>
   <br>
   </br>
    <button onClick={handclick} className='bg-red-500 w-40 text-white p-1 rounded-2xl'>ADDING</button>
    <button onClick={update} className='bg-amber-300 p-2 rounded-3xl w-40'>UPDATE</button>
   </div>
   </>
  )
}

export default App