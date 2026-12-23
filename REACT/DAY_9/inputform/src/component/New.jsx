import React, { useState } from 'react'

const New = () => {
    const[data,setData]=useState({username:"",userage:"",usermobile:""})
    const [arr,setArr]=useState([])
    const [edit,setEdit]=useState(null)



    const handlechange=(e)=>{
        const copy={...data,[e.target.name]:e.target.value}
        setData(copy)
    }

    const handlesubmit=(e)=>{
       e.preventDefault()
       setArr((p)=>[...p,data])
       setData({username:"",userage:"",usermobile:""})
    }
const handleedit=(e)=>{
    e.preventDefault()
      setArr((p)=>[...p].map((e,i)=>i==edit?{...e,...data}:e))
      setEdit(null)
      setData({username:"",userage:"",useremail:""})
}

const editdata=(e,i)=>{
setData(e)
setEdit(i)
}
const deletedata=()=>{
    setArr((p) => p.filter((e, index) => index !== i))
}


  return (
    <>
<form onSubmit={edit==null?handlesubmit:handleedit}>
<input type="text" name='username' onChange={handlechange} value={data.username} placeholder='enter the name' />
<input type="text" name='userage' onChange={handlechange} value={data.userage} placeholder='enter the age' />
<input type="number" name='usermobile' onChange={handlechange} value={data.usermobile} placeholder='enter your num' />
<input type="submit" value={edit==null?"Adding":"update"} />
</form>
<div>{arr.map((e,i)=>(
    <div key={i}>
        <h1>{e.username}</h1>
        <p>{e.userage}</p>
        <p>{e.usermobile}</p>
        <button onClick={()=>editdata(e,i)}>edit</button>
        <button onClick={()=>deletedata(e,i)}>delete</button>
    </div>
))}</div>

    </>
  )
}

export default New