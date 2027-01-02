import React, { useEffect, useState } from 'react'


const App = () => {
   const[data,setData]=useState([])
   const[search,setSearch]=useState("")
  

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

      const copy =[...data]


       const filteredUsers = copy.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()))

     
    const handilclick =(e)=>{
        
     setSearch(e.target.value)

      }


      const categories = [
    ...new Set(data.map(e => e.category))
  ];
 console.log(categories);
 

    return (
      <>

      {/* <select>
        <option>All</option>
      </select> */}
     
      <input type="text" placeholder='Enter a Title' onChange={handilclick}/>
  
  
       <div>
                  {filteredUsers.map((e) => (
                      <div key={e.id}>
                          <h2>{e.title}</h2>
                          <p>{e.price}</p>
                          <p>{e.category}</p>
                          
                      </div>
                  ))}
              </div>



               {/* <div>
          {data.map((e)=>(
              <div key={e.id}>
                  <h2>{e.title}</h2>
                  <p>{e.category}</p>
              </div>))}
      </div> */}
      </>
      
    )
  }

export default App