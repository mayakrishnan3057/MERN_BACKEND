import React from 'react'
import { useNavigate } from 'react-router-dom'

const About = () => {



  const navigate = useNavigate()

  const studentmove = () =>{

    navigate ("/Student")
  }

  return (
<>

      <div className='flex gap-20 bg-red-600 h-100 justify-center items-center'>

        <button onClick={()=>{ navigate(-1)}} className='bg-amber-200 p-2 w-60 flex items-center justify-between'>Back</button>

      <button onClick={studentmove} className='bg-amber-200 p-2 w-60 flex items-center justify-between'> Move to student</button>


      </div>

</>
  )
}

export default About