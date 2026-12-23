import React from 'react'
import { useState } from 'react'

const App = () => {

  const [fruits, setFruits] = useState([
  "Apple", "Mango", "Banana"
]);


  const handclick = ()=>{
    const copy=[...fruits,"Orange"]
   setFruits(copy)
  }


  const update =()=>{
    setFruits((p)=>[...p].map((e,i)=>i==1?"Graps":e))
  }

const deletee = () => {
  setFruits((p) => p.filter((e, i) => i !== 2))
}



  return (
   <>
   
   <div>
   <h2>{fruits.map((e,i)=>(
  <div key={i}>{e}</div>
   ))}</h2>
   <br>
   </br>
    <button onClick={handclick} className='bg-red-500 w-40 text-white p-1 rounded-2xl'>ADDING</button>
   
    <button onClick={update} className='bg-amber-300 p-2 rounded-3xl w-40'>UPDATE</button>

     <button onClick={deletee} className='bg-blue-400 p-2 rounded-3xl w-40'>DELETE</button>
   
   </div>

   </>
  )
}

export default App