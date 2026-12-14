import React from 'react'
import logo from '../assets/images/student_logo.jpg'
const Nav = () => {
  return (
   <>
  <div className='bg-blue-600 p-1'>
     <div className='bg-blue-400 w-10 h-10 m-3'>
    <img src={logo} alt="" />
    </div>
    <div className='flex items-center justify-end  mr-10  l-20 g-5'>
    <a href="">HOME</a>
    <a href="">ST DETAILS</a>
    <a href="">CLG ID</a>
    {/* <BUtton>LOGIN</BUtton> */}
   </div>
  </div> 






   </>
  )
}

export default Nav