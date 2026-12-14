import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Home from '../pages/Home'
import About from '../pages/About'
import Student from '../pages/Student'
import Contect from '../pages/Contect'

const Router = () => {
  return (
 <>
 <Navbar/>
 <Routes>
    <Route path='' element={<Home/>}/>
    <Route path='/about' element={<About/>}/>
    <Route path='/student' element={<Student/>}/>
    <Route path='/contect' element={<Contect/>}/>

 </Routes>
 </>

  )
}

export default Router