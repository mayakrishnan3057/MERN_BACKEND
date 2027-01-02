import React, { useEffect, useState } from 'react'

const Sort = () => {
    const[products,setProducts]=useState([])





    const fech = async () => {
        try {
            const response= await fetch ("https://dummyjson.com/products")
            const convert = await response.json()
             console.log(convert);
             setProducts(convert)
            
             

        } catch (error) {
            console.log('Error'.message);
            
        }
        
    }
    useEffect(()=>{
        fech()
    },[])


    const copy = [...products]
    
  return (
    <>
    



    <div>
        <table>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>prize</th>
                    <th>category</th>
                </tr>
            </thead>
            <tbody>
                <tr >
                    <td key={i}>{copy.map((e)=(
                        <td>{e.title}</td>
                        <td>{e.category}</td>
                        <td>{e.price}</td>
                          
                    ))}</td>
                </tr>
            </tbody>
        </table>
    </div>
    </>
  )
}

export default Sort