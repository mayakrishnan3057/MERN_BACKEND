import React from 'react'
import { useNavigate } from 'react-router-dom'

const Home = () => {
   const navigate = useNavigate()
  const Moveabout = () => {
   navigate("/About")
  }
  return (
    <>
    <div>
      <button onClick={Moveabout} className='bg-amber-200 p-2 w-30 flex items-center justify-between m-150 my-30'> Move to About</button>
    </div>
    </>
  )
}

export default Home