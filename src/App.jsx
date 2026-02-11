import React, { useState, useEffect, useMemo } from 'react'
import { Star, ShoppingBag, Truck, Ticket } from 'lucide-react'
import { useProductConfig } from './hooks/useProductConfig'
import businessCards from './schema/example-product.json'
import flyers from './schema/flyers.json'
import jacket from './schema/jacket.json'
import polo from './schema/polo.json'

// Simulating a database/API Map
const PRODUCT_Database = {
    '123': businessCards,
    '456': flyers,
    '123': businessCards,
    '456': flyers,
    '789': jacket,
    'polo': polo
}

function App({ productId, initialImage }) {
    const [loadedProduct, setLoadedProduct] = useState(null)

    useEffect(() => {
        // Simulate API fetch
        setTimeout(() => {
            const data = PRODUCT_Database[productId] || businessCards
            setLoadedProduct(data)
        }, 300)
    }, [productId])

    if (!loadedProduct) {
        return <div className="p-8 text-center text-gray-400">Cargando producto...</div>
    }

    return <ProductConfigurator initialProduct={loadedProduct} initialImage={initialImage} />
}

function ProductConfigurator({ initialProduct, initialImage }) {
    const { product, selections, totalPrice, selectOption, updateOptionQuantity } = useProductConfig(initialProduct);

    if (!product) return null;

    // Helper to get selected label for an attribute
    const getSelectedLabel = (attrId) => {
        const selectedId = selections[attrId];
        const option = product.attributes.find(a => a.id === attrId)?.options.find(o => o.id === selectedId);
        return option ? option.label : '';
    }

    // Dynamic Image Logic:
    const currentImage = useMemo(() => {
        const imageAttribute = product.attributes.find(a => a.type === 'image-grid');
        if (imageAttribute) {
            const selectedOptionId = selections[imageAttribute.id];
            const selectedOption = imageAttribute.options.find(o => o.id === selectedOptionId);
            if (selectedOption && selectedOption.image) {
                return selectedOption.image;
            }
        }
        return initialImage || "https://placehold.co/600x750?text=Product+Default";
    }, [product, selections, initialImage]);


    return (
        <div className="font-sans text-gray-800 bg-white p-4 max-w-5xl mx-auto flex flex-col md:flex-row gap-8">

            {/* Left Column: Image Area */}
            <div className="md:w-1/2">
                <div className="bg-gray-100 aspect-[4/5] rounded-xl overflow-hidden shadow-inner flex items-center justify-center relative border border-gray-200 transition-all duration-500">
                    <img
                        key={currentImage}
                        src={currentImage}
                        alt={product.name}
                        className="object-cover w-full h-full animate-fade-in"
                    />
                    {initialImage && !product.attributes.some(a => a.type === 'image-grid') && (
                        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded text-xs font-bold text-indigo-600 shadow-sm border border-indigo-100">
                            ✨ Diseño Personalizado
                        </div>
                    )}
                </div>
            </div>

            {/* Right Column: Details & Config */}
            <div className="md:w-1/2 space-y-6">

                {/* Header */}
                <div className="border-b pb-4">
                    <h1 className="text-2xl font-bold text-gray-900 leading-tight">
                        {product.name}
                    </h1>

                    <div className="flex items-center space-x-2 mt-2">
                        <span className="text-blue-600 font-bold text-lg">{product.rating || "5.0"}</span>
                        <div className="flex text-amber-500">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={16} fill="currentColor" stroke="none" />
                            ))}
                        </div>
                        <a href="#" className="text-sm text-blue-600 hover:underline">
                            {product.reviews} Customer Reviews
                        </a>
                    </div>
                </div>

                {/* Price Display */}
                <div>
                    {product.basePrice > 0 && (
                        <div className="text-sm text-gray-500 font-medium">Starting at <span className="text-red-600 text-3xl font-bold">{product.currency}{product.basePrice}</span></div>
                    )}
                    <div className="mt-1 text-sm text-gray-700">
                        Total: <span className="text-blue-600 text-xl font-bold">{product.currency}{totalPrice.toFixed(2)}</span>
                    </div>
                </div>

                {/* Attributes Configurator */}
                <div className="space-y-8">
                    {product.attributes.map(attr => {

                        // 1. RENDER IMAGE GRID (Compact 4-Col row)
                        if (attr.type === 'image-grid') {
                            return (
                                <div key={attr.id} className="mb-6">
                                    <label className="font-bold text-gray-900 text-sm block mb-3 uppercase tracking-wide">{attr.label}</label>
                                    <div className="grid grid-cols-4 gap-2">
                                        {attr.options.map(opt => {
                                            const isSelected = selections[attr.id] === opt.id;
                                            const isDisabled = opt.disabled;
                                            return (
                                                <div
                                                    key={opt.id}
                                                    onClick={() => !isDisabled && selectOption(attr.id, opt.id)}
                                                    className={`
                                                        group relative cursor-pointer rounded-lg border-2 overflow-hidden transition-all duration-300
                                                        ${isDisabled
                                                            ? 'opacity-50 grayscale cursor-not-allowed border-gray-100'
                                                            : isSelected
                                                                ? 'border-blue-600 ring-2 ring-blue-50 shadow-md transform scale-[1.02]'
                                                                : 'border-gray-200 hover:border-blue-400 hover:shadow-sm'
                                                        }
                                                    `}
                                                >
                                                    {/* Image Container - 4:3 Aspect Ratio for compactness */}
                                                    <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                                                        <img
                                                            src={opt.image}
                                                            alt={opt.label}
                                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                        />
                                                        {isSelected && (
                                                            <div className="absolute inset-0 bg-blue-600/20 flex items-center justify-center animate-fade-in">
                                                                <div className="bg-blue-600 text-white rounded-full p-0.5 shadow-lg">
                                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                </div>
                                                            </div>
                                                        )}
                                                        {opt.stock && opt.stock !== 'Disponible' && (
                                                            <div className="absolute top-1 right-1 bg-black/70 text-white text-[8px] uppercase font-bold px-1 py-0.5 rounded">
                                                                {opt.stock}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Info Footer - Compact Text */}
                                                    <div className="p-1.5 bg-white text-center">
                                                        <div className={`font-bold text-[10px] sm:text-xs truncate ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>{opt.label}</div>
                                                        <div className="text-[10px] text-gray-500 mt-0.5 font-medium leading-none">
                                                            {opt.priceDisplay === '0.00' ? '' : (
                                                                opt.priceDisplay.startsWith('+')
                                                                    ? `+ ${product.currency}${opt.priceDisplay.substring(1)}`
                                                                    : `${product.currency}${opt.priceDisplay}`
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        }

                        // 2. RENDER COLOR ATTRIBUTE
                        if (attr.type === 'color') {
                            return (
                                <div key={attr.id}>
                                    <div className="mb-2">
                                        <label className="font-bold text-gray-900 uppercase text-sm block mb-1">{attr.label}</label>
                                        <div className="flex space-x-2">
                                            {attr.options.map(opt => {
                                                const isSelected = selections[attr.id] === opt.id;
                                                return (
                                                    <button
                                                        key={opt.id}
                                                        onClick={() => selectOption(attr.id, opt.id)}
                                                        className={`w-10 h-10 border-2 rounded-full shadow-sm transition-all ${isSelected ? 'border-indigo-600 ring-2 ring-indigo-100 transform scale-110' : 'border-gray-200 hover:border-gray-400'}`}
                                                        style={{ backgroundColor: opt.hex }}
                                                        title={opt.label}
                                                    />
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )
                        }

                        // 3. RENDER RICH GRID
                        if (attr.type === 'rich-grid') {
                            return (
                                <div key={attr.id}>
                                    <label className="font-bold text-gray-900 text-sm block mb-3 uppercase tracking-wide">{attr.label}</label>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                        {attr.options.map(opt => {
                                            const isSelected = selections[attr.id] === opt.id;
                                            const isDisabled = opt.disabled;

                                            return (
                                                <div
                                                    key={opt.id}
                                                    onClick={() => !isDisabled && selectOption(attr.id, opt.id)}
                                                    className={`
                                                        relative flex flex-col items-center rounded-lg border-2 transition-all duration-200
                                                        ${isDisabled
                                                            ? 'bg-gray-100 border-gray-200 opacity-60 cursor-not-allowed'
                                                            : isSelected
                                                                ? 'bg-white border-blue-500 shadow-md transform -translate-y-1 z-10'
                                                                : 'bg-white border-gray-200 hover:border-blue-300 cursor-pointer hover:shadow-sm'
                                                        }
                                                    `}
                                                >
                                                    <div className={`w-full py-2 text-center text-sm font-bold border-b ${isDisabled ? 'text-gray-400 border-gray-200' : 'text-gray-800 border-gray-100'}`}>
                                                        {opt.label}
                                                    </div>
                                                    <div className="py-2 flex flex-col items-center justify-center p-2 min-h-[4rem]">
                                                        {isDisabled ? (
                                                            <span className="text-xs font-bold text-gray-400">OUT</span>
                                                        ) : (
                                                            <>
                                                                <span className="text-sm font-bold text-blue-600">
                                                                    {product.currency}{opt.priceDisplay || product.basePrice}
                                                                </span>
                                                                {opt.stock && (
                                                                    <span className={`text-[10px] font-medium mt-1 leading-tight text-center ${opt.stock === 'Disponible' ? 'text-green-600' : 'text-orange-500'}`}>
                                                                        {opt.stock}
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        }

                        // 4. RENDER QUANTITY MATRIX
                        if (attr.type === 'quantity-matrix') {
                            return (
                                <div key={attr.id} className="mb-8">
                                    <label className="font-bold text-gray-900 text-lg block mb-4 border-b pb-2">{attr.label}</label>
                                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                        {attr.options.map(opt => {
                                            const currentQty = selections[attr.id]?.[opt.id] || '';
                                            return (
                                                <div key={opt.id} className="flex flex-col items-center">
                                                    <div className="font-regular text-gray-700 mb-0.5 text-sm">{opt.label}</div>
                                                    <div className="text-green-600 font-bold text-xs mb-1">
                                                        {product.currency}{opt.price}
                                                    </div>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        placeholder="0"
                                                        value={currentQty}
                                                        onChange={(e) => {
                                                            let val = e.target.value;
                                                            if (val === '') {
                                                                updateOptionQuantity(attr.id, opt.id, '');
                                                                return;
                                                            }
                                                            let numVal = parseInt(val);
                                                            if (numVal > opt.stock) {
                                                                numVal = opt.stock;
                                                            }
                                                            if (numVal < 0) numVal = 0;
                                                            updateOptionQuantity(attr.id, opt.id, numVal.toString());
                                                        }}
                                                        className="w-full border border-gray-300 rounded p-1 text-center text-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-bold text-gray-900"
                                                    />
                                                    <div className="text-[10px] text-gray-400 mt-1 font-medium">
                                                        Stock: {opt.stock}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        }

                        // 5. FALLBACK (Pills)
                        return (
                            <div key={attr.id} className="mb-4">
                                <label className="font-bold text-gray-900 text-sm block mb-2 uppercase">{attr.label}</label>
                                <div className="flex flex-wrap gap-2">
                                    {attr.options.map(opt => {
                                        const isSelected = selections[attr.id] === opt.id;
                                        return (
                                            <button
                                                key={opt.id}
                                                onClick={() => selectOption(attr.id, opt.id)}
                                                className={`
                                                    px-5 py-2.5 text-sm font-bold rounded-md border transition-all flex items-center justify-center gap-2
                                                    ${isSelected
                                                        ? 'bg-gray-900 text-white border-gray-900 shadow-md'
                                                        : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                                                    }
                                                `}
                                            >
                                                <span>{opt.label}</span>
                                                {opt.priceMod > 0 && (
                                                    <span className={`text-xs font-normal ${isSelected ? 'text-gray-300' : 'text-gray-400'}`}>
                                                        +{product.currency}{opt.priceMod.toFixed(2)}
                                                    </span>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        )

                    })}
                </div>

                {/* Actions */}
                <div className="pt-4 space-y-4">
                    <button className="w-full bg-red-700 hover:bg-red-800 text-white py-4 text-xl font-bold uppercase tracking-wider rounded shadow-md flex items-center justify-center gap-3 transition-colors">
                        <ShoppingBag className="w-6 h-6" />
                        <span>Add to Cart</span>
                    </button>

                    <div className="flex justify-between border-t pt-4 text-gray-600">
                        <div className="flex items-center gap-2 cursor-pointer hover:text-black hover:underline">
                            <Truck size={20} />
                            <span className="text-xs uppercase font-bold">Shipping & Returns</span>
                        </div>
                        <div className="flex items-center gap-2 cursor-pointer hover:text-black hover:underline">
                            <Ticket size={20} />
                            <span className="text-xs uppercase font-bold">Volume Discounts</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Debug - Collapsed */}
            {import.meta.env.DEV && (
                <details className="mt-8 border-t pt-4">
                    <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600">Dev Debug Info</summary>
                    <div className="mt-2 p-4 bg-gray-100 text-xs font-mono rounded w-full whitespace-pre-wrap">
                        <strong>Product ID:</strong> {product.id}
                        <br />
                        <strong>Selections:</strong> {JSON.stringify(selections, null, 2)}
                    </div>
                </details>
            )}
        </div>
    )
}

export default App
