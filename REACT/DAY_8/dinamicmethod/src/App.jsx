import React, { useState } from 'react'
import Fruits from './components/Fruties'

const App = () => {
  const [store,setStore]=useState("")
  const [add,setAdd]=useState([])
  const [edit,setEdit]=useState(null)


  const handilchange =(e)=>{
    setStore(e.target.value)
  }


  const handleclick =()=>{
    
    setAdd([...add, store])
  }


  // const handleedit =()=>{
  //   setEdit((p)=>[...p,...store]
  // }

  
  return (
   <>
   <input type="text" onChange={handilchange} className='bg-amber-100 w-40 text-black p-1'/>
  
  <button onClick={handleclick} className='bg-amber-200 p-1 m-5 w-30'>ADD</button>
  <div>
    {add.map((e,i)=>(
      <div key={i}>{e}
      {/* <button onClick={handleedit}>EDIT</button>
      <button onClick={handledelete}>DELETE</button> */}
      </div>

    ))}
  </div>
  <div>
    <Fruits/>
  </div>
   </>
  )
}

export default App