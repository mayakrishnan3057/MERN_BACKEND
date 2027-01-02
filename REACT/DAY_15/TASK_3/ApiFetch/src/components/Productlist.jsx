// import React, { useEffect, useState } from 'react'

// const Productlist = () => {
//     const[products,setProducts]=useState([])

//     const apifetch = async ()=>{
//         try {
//             const res = await fetch ('https://dummyjson.com/products?limit=0')
//             const convert = await res.json()
//             console.log(convert.products);
          
//             alert('loadding...')
//              setProducts(convert.products)
//         } catch (error) {
//             console.log('error'.message);
            
//         }
//     }

  

//     useEffect(()=>{
//         apifetch()
//     },[])
//   return (
//     <>
//     <div>
//           <h2></h2>
//       <h1>Totall products :   {products.length}</h1>
//     </div>
//     <div>
//         {products.length==0?<p>No data found</p>:
//         <span>
//         {products.map((e,i)=>(
//         <div key={e.id}>
//              <img src={products.thumbnail}alt={products.title}width="150"/>
//             <h2>{e.title}</h2>
//             <p>{e.description}</p>
//             <p>{e.category}</p>
//             <p>{e.price}</p>
//         </div>
//     ))}
//     </span>}
//     </div>


    
//     </>
//   )
// }

// export default Productlist



import React, { useEffect, useState } from 'react'

const Productlist = () => {
    const [products, setProducts] = useState([])

    const apifetch = async () => {
        try {
            const res = await fetch('https://dummyjson.com/products?limit=0')
            const convert = await res.json()
            console.log(convert.products)

            alert('loading...')
            setProducts(convert.products)
        } catch (error) {
            console.log(error.message)
        }
    }

    useEffect(() => {
        apifetch()
    }, [])

    return (
        <>
            <div className="min-h-screen bg-gray-100 px-4 py-10 sm:px-6 lg:px-10">

                {/* Heading */}
                <div className="mb-10 text-center">
                    <h1 className="mb-3 text-3xl font-extrabold text-gray-800 sm:text-4xl lg:text-5xl">
                        Our Products
                    </h1>

                    <p className="text-gray-500">
                        Explore Our Amazing Collection
                    </p>

                    <h2 className="mt-5 inline-block rounded-xl bg-white px-6 py-3 text-lg font-bold text-gray-700 shadow-md">
                        Total Products :
                        <span className="ml-2 text-blue-600">
                            {products.length}
                        </span>
                    </h2>
                </div>

                {/* Product Cards */}
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                    {products.length === 0 ? (
                        <p className="col-span-full py-10 text-center text-lg font-semibold text-gray-500">
                            No data found
                        </p>
                    ) : (
                        products.map((e, i) => (
                            <div
                                key={e.id}
                                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
                            >

                                {/* Product Image */}
                                <div className="flex h-56 items-center justify-center overflow-hidden bg-gray-50 p-4">
                                    <img
                                        src={e.thumbnail}
                                        alt={e.title}
                                        className="h-full w-full object-contain transition duration-300 group-hover:scale-110"
                                    />
                                </div>

                                {/* Product Details */}
                                <div className="p-5">

                                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                                        {e.category}
                                    </span>

                                    <h2 className="mt-4 line-clamp-1 text-xl font-bold text-gray-800">
                                        {e.title}
                                    </h2>

                                    <p className="mt-2 line-clamp-3 min-h-[72px] text-sm leading-6 text-gray-500">
                                        {e.description}
                                    </p>

                                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">

                                        <h3 className="text-2xl font-extrabold text-green-600">
                                            ${e.price}
                                        </h3>

                                        <span className="rounded-lg bg-yellow-50 px-3 py-2 text-sm font-bold text-yellow-600">
                                            ⭐ {e.rating}
                                        </span>

                                    </div>

                                </div>
                            </div>
                        ))
                    )}

                </div>
            </div>
        </>
    )
}

export default Productlist
