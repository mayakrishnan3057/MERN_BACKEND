
import React, { useEffect, useState } from 'react'
import ProductCard from './pages/Productscard'

const Chatproductlist = () => {

    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const apifetch = async () => {
        try {
            setLoading(true)
            setError("")

            const res = await fetch(
                'https://dummyjson.com/products?limit=0'
            )

            if (!res.ok) {
                throw new Error("Failed to fetch products")
            }

            const convert = await res.json()

            setProducts(convert.products)

        } catch (error) {
            setError(error.message)

        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        apifetch()
    }, [])

    return (
        <div className="min-h-screen bg-gray-100 px-4 py-10 sm:px-6 lg:px-10">

            {/* Header */}

            <div className="mx-auto max-w-7xl">

                <div className="mb-10 text-center">

                    <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                        Our Products
                    </h1>

                    <p className="mt-3 text-gray-500">
                        Explore our amazing product collection
                    </p>

                    <div className="mt-6 inline-block rounded-xl bg-white px-6 py-3 shadow-sm">

                        <h2 className="text-lg font-semibold text-gray-700">
                            Total Products :
                            <span className="ml-2 text-blue-600">
                                {products.length}
                            </span>
                        </h2>

                    </div>

                </div>


                {/* Loading */}

                {loading && (
                    <div className="py-20 text-center">
                        <p className="animate-pulse text-xl font-semibold text-blue-600">
                            Loading products...
                        </p>
                    </div>
                )}


                {/* Error */}

                {error && (
                    <div className="mx-auto max-w-md rounded-xl bg-red-100 p-5 text-center text-red-600">
                        <h2 className="font-bold">Something went wrong!</h2>
                        <p className="mt-2">{error}</p>

                        <button
                            onClick={apifetch}
                            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
                        >
                            Try Again
                        </button>
                    </div>
                )}


                {/* Products */}

                {!loading && !error && (
                    products.length === 0 ? (

                        <p className="py-10 text-center text-gray-500">
                            No products found
                        </p>

                    ) : (

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                            {products.map((e) => (
                                <ProductCard
                                    key={e.id}
                                    product={e}
                                />
                            ))}

                        </div>

                    )
                )}

            </div>

        </div>
    )
}

export default Chatproductlist
