import React, { useEffect, useState } from 'react'

const Duplicat = () => {
    const [products,setProducts]=useState([])
    const [search,setSearch]=useState("")
    const [category,setCategory]=useState("")




    const filtering = async()=>{
        try {
            const res = await fetch('https://dummyjson.com/products')
            const convert = await res.json()
            console.log(convert.products);
            setProducts(convert.products)
            
        } catch (error) {
         console.log('error');
            
        }
    }

    useEffect(()=>{
        filtering()
    },[])

let copy = [...products]

  const filteringdata = copy.filter((e, i) =>
        e.title.toLowerCase().includes(search.toLowerCase())
    )
const haldilechange=(e)=>{
    setSearch(e.target.value)
}




const cat = copy.map((e)=>e.category)
 let duplicate = [...new Set(cat)];
// console.log(duplicate);
const handilcategory =((e)=>{
    setCategory(e.target.value)
    // setProducts(1)
})


if(category)

    copy =copy.filter((e)=>e.category==category)


  return (
    <>
    <input type="text" placeholder='Enter Title' onChange={haldilechange} />
     
     <select value={category} onChange={handilcategory}>
        <option value="">ALL</option>
        {duplicate.map((e,i)=>(
            <option key={e} value={e}>{e}</option>
        ))}

     </select>


    {filteringdata.length==0?<p>No Datas Found</p>:
    (filteringdata.map((e,i)=>(
        <div key={e.id}>
            <h1>{e.title}</h1>
            <p>{e.category}</p>
            <p>{e.price}</p>
            <p>{e.description}</p>
        </div>
    )))}
    </>
  )
}

export default Duplicat