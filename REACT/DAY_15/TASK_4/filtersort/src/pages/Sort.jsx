import React, { useEffect, useState } from 'react'

const Sort = () => {
    const [products,setProducts]=useState([])
    const [search,setSearch]=useState("")
    const [price,setPrice]=useState("")
    const [sort,setSort]=useState("")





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
// const name = copy.filter((e,i)=>e.title.toLowerCase().includes(search.toLowerCase()))

  const filteringdata = copy.filter((e, i) =>
        e.title.toLowerCase().includes(search.toLowerCase())
    )

const haldilechange=(e)=>{
    setSearch(e.target.value)
}






const handlieprice =(e)=>{
setPrice(e.target.value)
}

const prizeing = filteringdata.filter((e)=>{
        if (price === "above 1000") {
            return e.price > 100
        }
        if (price === "above 2000") {
            return e.price > 200
        }
         if (price === "below 1000") {
            return e.price < 100
        }
        if (price === "below 2000") {
            return e.price < 200
        }
        return true
    })




    const handilesort=((e)=>{
        setSort(e.target.value)
    })


    const shorting =[...prizeing].sort((a,b)=>{
    if(sort=== "ace"){
        return a.price - b.price
    }
    if(sort === "dec"){
        return b.price - a.price
    }
     return 0
})
 

  return (
    <>
    
    <input type="text" placeholder='Enter Title' onChange={haldilechange} />
     
     <select value={price} onChange={handlieprice}>
        <option value="">ALL</option>
        <option value="above 1000">Above 100</option>
        <option value="above 2000">Above 200</option>
        <option value="below 1000">Below 100</option>
        <option value="below 2000">Below 200</option>
        
     </select>
     


     <select value={sort} onChange={handilesort}>
        <option value="">All</option>
        <option value="ace">LOW TO HIGH</option>
        <option value="dec">HIGH TO LOW</option>
     </select>
     

     <h2>Totall : {shorting.length}</h2>
    {shorting.length==0?<p>No Datas Found</p>:
    (shorting.map((e,i)=>(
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

export default Sort