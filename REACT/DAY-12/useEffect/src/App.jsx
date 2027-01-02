import React, { useEffect, useState } from 'react'
import Counter from './components/Counter'
import Increment from './components/Increment'
import Pratices from './components/Pratices'
const App = () => {

  const [timercount, setTimercount] = useState(0)
  const [clickk, setClickk] = useState(false)
  const [stop,setStop]=useState(false)

  useEffect(() => {

    if (!clickk) return

    const timer = setInterval(() => {
      setTimercount((p) => p + 1)
    }, 2000)

    return () => {
      clearInterval(timer)
    }

  }, [clickk,stop])

  const handliclick = () => {
    setClickk(true)
  }

  const handilstop=()=>{
       setStop(true)
  }
  return (
    <>
      <div>
        <h1>{timercount}</h1>
        <button onClick={handliclick}>Click</button>
        <button onClick={handilstop}>Stop</button>
      </div>

      <div>
        <Counter/>
        <Increment/>
        <Pratices/>
      </div>
    </>
  )
}

export default App


















// import React, { useEffect, useState } from 'react'

// const App = () => {
//   const [timercount,setTimercount]=useState(0)
//    const [click,setClick]=useState(false)

//   const timer =()=>{
//     return setInterval(()=>{
//       setTimercount((p)=>p+1)
//     },2000)


    
//   const handliclick=()=>{
//      setClick(timer)
//   }

//   useEffect(()=>{
//       click()

//       return()=>{
//         clearInterval(click)
//       }
//     },[click])
//   }
//   return (
//     <>
//     <div>
//       <h1>{timercount}</h1>
//       <button onClick={handliclick}> click </button>
//     </div>
//     </>
//   )
// }

// export default App
