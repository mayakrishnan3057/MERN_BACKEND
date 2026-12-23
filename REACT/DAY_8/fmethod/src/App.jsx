import React from 'react'

const App = () => {
   const [name,setName]=useState("")
    const [student,setStudend]=useState([])
  return (
<>
<input type="text" value={name} onChange={()=>setName(e.target.value)}/>
</>
  )
}

export default App