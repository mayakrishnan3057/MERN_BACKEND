import React, { useState } from 'react'
import New from './component/New'

const App = () => {
//   const [datas,setDatas]=useState({username:"",userage:"",useremail:""})
//   const [arr,setArr]=useState([])
//   const [edit,setEdit]=useState(null)

//     const handlechange=(e)=>{
//       const copy = {...datas,[e.target.name]:e.target.value}
//       setDatas(copy)

//     }

//     const handlesubmit=(e)=>{
//      e.preventDefault()
//       setArr((p)=>[...p,datas])
//       setDatas({username:"",userage:"",useremail:""})
//     }

//     const handleedit=(e)=>{
//       e.preventDefault()
//       setArr((p)=>[...p].map((e,i)=>i==edit?{...e,...datas}:e))
//       setEdit(null)
//      setDatas({username:"",userage:"",useremail:""})

//     }



//     const editdatas=(e, i)=>{
//       setDatas(e)
//       setEdit(i)

//     }

//     const deletedatas = (i) => {
//   setArr((p) => p.filter((e, index) => index !== i))
// }
  
  return (
    <>
    <New/>
    {/* <form onSubmit={edit==null?handlesubmit:handleedit}>
      <input type="text" name='username' onChange={handlechange} value={datas.username} placeholder='Enter The Name'/>
      <input type="text" name='userage' onChange={handlechange} value={datas.userage} placeholder='Enter The Age' />
      <input type="text" name='useremail' onChange={handlechange} value={datas.useremail} placeholder='Enter The Email'/>
      <input type="submit" value={edit==null?"Adding":"Update"} />
    </form>
    <div>
     {arr.length==0?<p>Datas Not Fount</p>: arr.map((e,i)=>(
       <div key={i}> <h2>{e.username}</h2>
        <p>{e.userage}</p>
        <p>{e.useremail}</p>
        <button onClick={()=>editdatas(e,i)}>EDIT</button>
        <button onClick={()=>deletedatas(e,i)}>DELETE</button>
        </div>
      ))}
    </div> */}
    </>
  )
}

export default App