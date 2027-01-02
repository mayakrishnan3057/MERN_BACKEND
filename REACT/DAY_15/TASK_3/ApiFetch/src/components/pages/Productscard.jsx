
import React from 'react'

const ProductCard = ({ product }) => {

    return (

        <div className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl">

            {/* Product Image */}

            <div className="flex h-56 items-center justify-center bg-gray-50 p-5">

                <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                />

            </div>


            {/* Product Details */}

            <div className="p-5">

                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold capitalize text-blue-600">
                    {product.category}
                </span>

                <h2 className="mt-4 text-lg font-bold text-gray-800">
                    {product.title}
                </h2>

                <p className="mt-2 h-12 overflow-hidden text-sm leading-6 text-gray-500">
                    {product.description}
                </p>

                {/* Price and Rating */}

                <div className="mt-5 flex items-center justify-between">

                    <h3 className="text-xl font-bold text-green-600">
                        ${product.price}
                    </h3>

                    <p className="rounded-lg bg-yellow-50 px-3 py-2 text-sm font-semibold text-yellow-600">
                        ⭐ {product.rating}
                    </p>

                </div>

            </div>

        </div>

    )
}

export default ProductCard
