import React from 'react'
// import images from './Images';
const Img = () => {
  return (
   <>  
    <Images/>
    </>
  )
}

export default Img

import firstimg from '../assets/Images/hero.png'

const Images = () => {
  return (
    <>
    
    <img src={firstimg} alt="" />
    </>
  )
}
 