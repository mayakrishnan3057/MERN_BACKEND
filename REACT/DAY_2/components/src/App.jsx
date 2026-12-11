import React from 'react'
import Img from "./components/Img";
import Welcome from "./components/Welcome"
import Student from "./components/Student"

const App = () => {
  return (
    <>
      <div>This is my image</div>
      <img src="./favicon.svg" alt="" />


       <Img/>
      <Welcome/>
      <Student/>
    </>
  )
}

export default App;