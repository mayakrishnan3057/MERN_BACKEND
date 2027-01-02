import React, { useEffect, useState } from 'react'

const Search = () => {
    const[data,setData]=useState([])

    const apidata = async()=>{
        try {
            const response= await fetch('https://dummyjson.com/products') 
            const convert = await response.json()
            // console.log(convert);
            
            setData(convert.products)
        } catch (error) {
            console.log(error);
            
        }
    }

    useEffect(()=>{
        apidata();
    },[]);
  return (
    <>
    {/* <div>
        {data.map((e)=>(
            <div key={e.id}>
                <h2>{e.title}</h2>
                <p>{e.category}</p>
            </div>))}
    </div> */}



     <div>
                {data.map((e) => (
                    <div key={e.id}>
                        <h2>{e.title}</h2>
                        <p>Price: ${e.price}</p>
                        <img src={e.thumbnail} width="100" alt={e.title} />
                    </div>
                ))}
            </div>
    </>
    
  )
}

export default Search