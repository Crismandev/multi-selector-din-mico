import React, { useState, useEffect, useMemo } from 'react'
import { Star, ShoppingBag, Truck, Upload, Check, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { useProductConfig } from './hooks/useProductConfig'
import businessCards from './schema/example-product.json'
import flyers from './schema/flyers.json'
import jacket from './schema/jacket.json'
import polo from './schema/polo.json'

// Simulating a database/API Map
const PRODUCT_Database = {
    '123': businessCards,
    '456': flyers,
    '789': jacket,
    'polo': polo
}

function App({ productId, initialImage }) {
    const [loadedProduct, setLoadedProduct] = useState(null)

    useEffect(() => {
        setTimeout(() => {
            const data = PRODUCT_Database[productId] || polo
            setLoadedProduct(data)
        }, 300)
    }, [productId])

    if (!loadedProduct) {
        return <div className="p-8 text-center text-gray-400">Cargando producto...</div>
    }

    return <ProductConfigurator initialProduct={loadedProduct} initialImage={initialImage} />
}

function ProductConfigurator({ initialProduct, initialImage }) {
    const {
        product,
        selections,
        totalPrice,
        selectOption,
        updateOptionQuantity,
        isValid,
        validationError
    } = useProductConfig(initialProduct);

    // Design upload state
    const [uploadedDesign, setUploadedDesign] = useState(null);
    const [uploadError, setUploadError] = useState('');

    // Reference logo upload state (for Free Design Service)
    const [uploadedReference, setUploadedReference] = useState(null);
    const [referenceError, setReferenceError] = useState('');

    // Extra sleeves state
    const [showExtra, setShowExtra] = useState(false);
    const [extraLeftSleeve, setExtraLeftSleeve] = useState(false);
    const [extraRightSleeve, setExtraRightSleeve] = useState(false);

    if (!product) return null;

    // Helper to get selected label for an attribute
    const getSelectedLabel = (attrId) => {
        const selectedId = selections[attrId];
        const option = product.attributes.find(a => a.id === attrId)?.options.find(o => o.id === selectedId);
        return option ? option.label : '';
    }

    // Dynamic Image Logic
    const currentImage = useMemo(() => {
        const colorAttr = product.attributes.find(a => a.type === 'color');
        if (colorAttr) {
            const selectedOptionId = selections[colorAttr.id];
            const selectedOption = colorAttr.options.find(o => o.id === selectedOptionId);
            if (selectedOption && selectedOption.image) {
                return selectedOption.image;
            }
        }
        const imageAttribute = product.attributes.find(a => a.type === 'image-grid');
        if (imageAttribute) {
            const selectedOptionId = selections[imageAttribute.id];
            const selectedOption = imageAttribute.options.find(o => o.id === selectedOptionId);
            if (selectedOption && selectedOption.image) {
                return selectedOption.image;
            }
        }
        return initialImage || "https://placehold.co/800x800?text=Product+Default";
    }, [product, selections, initialImage]);

    // Handle Design Upload (PNG only)
    const handleFileUpload = (e) => {
        const file = e.target.files && e.target.files[0];
        setUploadError('');
        if (!file) return;

        if (file.type !== 'image/png') {
            setUploadError('Only PNG files are allowed.');
            e.target.value = '';
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setUploadError('File exceeds 5MB limit.');
            e.target.value = '';
            return;
        }
        const url = URL.createObjectURL(file);
        setUploadedDesign(url);
    };

    // Handle Reference Upload (Free Design Service)
    const handleReferenceUpload = (e) => {
        const file = e.target.files && e.target.files[0];
        setReferenceError('');
        if (!file) return;

        if (file.type !== 'image/png') {
            setReferenceError('Only PNG files are allowed.');
            e.target.value = '';
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setReferenceError('File exceeds 5MB limit.');
            e.target.value = '';
            return;
        }
        const url = URL.createObjectURL(file);
        setUploadedReference(url);
    };

    // Calculate extra sleeve price
    const extraPrice = (extraLeftSleeve ? 3 : 0) + (extraRightSleeve ? 3 : 0);

    // Check if a print area is selected
    const printAreaAttr = product.attributes.find(a => a.type === 'print-area');
    const isPrintAreaSelected = printAreaAttr && selections[printAreaAttr.id];

    // Design source
    const designSourceAttr = product.attributes.find(a => a.type === 'design-source');
    const selectedDesignSource = designSourceAttr ? selections[designSourceAttr.id] : null;

    return (
        <div className="font-sans text-gray-800 bg-white p-4 max-w-6xl mx-auto flex flex-col md:flex-row gap-8">

            {/* Left Column: Image Area */}
            <div className="md:w-1/2">
                <div className="bg-gray-100 aspect-square rounded-xl overflow-hidden shadow-inner relative border border-gray-200 sticky top-4">
                    <img
                        key={currentImage}
                        src={currentImage}
                        alt={product.name}
                        className="object-cover w-full h-full animate-fade-in"
                    />

                    {initialImage && !product.attributes.some(a => a.type === 'color' || a.type === 'image-grid') && (
                        <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded text-xs font-bold text-indigo-600 shadow-sm border border-indigo-100">
                            ✨ Diseño Personalizado
                        </div>
                    )}
                </div>
            </div>

            {/* Right Column: Details & Config */}
            <div className="md:w-1/2 space-y-8 md:pl-8">

                {/* Header */}
                <div className="border-b pb-4">
                    <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                        {product.name}
                    </h1>

                    <div className="flex items-center space-x-2 mt-2">
                        <span className="text-blue-600 font-bold text-lg">{product.rating || "5.0"}</span>
                        <div className="flex text-amber-500">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={18} fill="currentColor" stroke="none" />
                            ))}
                        </div>
                        <span className="text-xs text-gray-400">•</span>
                        <a href="#" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                            {product.reviews} Verified Reviews
                        </a>
                    </div>
                </div>

                {/* Price Display */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <div className="flex items-baseline justify-between">
                        <span className="text-gray-500 font-medium text-sm">Estimated Total</span>
                        <span className="text-4xl font-black text-gray-900 tracking-tight">
                            {product.currency}{(totalPrice + extraPrice).toFixed(2)}
                        </span>
                    </div>
                    {product.basePrice > 0 && (
                        <div className="text-right text-xs text-gray-400 mt-1">
                            Base price: {product.currency}{product.basePrice} per unit
                        </div>
                    )}
                    {extraPrice > 0 && (
                        <div className="text-right text-xs text-indigo-500 font-bold mt-1">
                            + {product.currency}{extraPrice.toFixed(2)} sleeves add-on
                        </div>
                    )}
                </div>

                {/* Attributes Configurator */}
                <div className="space-y-10">
                    {product.attributes.map(attr => {

                        // 1. CHOOSE COLOR
                        if (attr.type === 'color') {
                            return (
                                <div key={attr.id} className="animate-fade-in-up">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="font-bold text-gray-900 text-sm uppercase tracking-wide">Selected Color:</span>
                                        <span className="text-gray-600 font-medium text-sm">{getSelectedLabel(attr.id)}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {attr.options.map(opt => {
                                            const isSelected = selections[attr.id] === opt.id;
                                            return (
                                                <button
                                                    key={opt.id}
                                                    onClick={() => selectOption(attr.id, opt.id)}
                                                    className={`
                                                        w-7 h-7 rounded shadow-sm transition-all duration-200 flex items-center justify-center relative
                                                        ${isSelected
                                                            ? 'ring-2 ring-offset-1 ring-indigo-600 z-10'
                                                            : 'hover:scale-110 ring-1 ring-black/5 hover:ring-black/10'
                                                        }
                                                    `}
                                                    style={{ backgroundColor: opt.hex }}
                                                    title={opt.label}
                                                >
                                                    {isSelected && (
                                                        <Check size={14} className={`drop-shadow-sm ${['#ffffff', '#fff', '#F5F5F5', '#f5f5f5'].includes(opt.hex.toLowerCase()) ? 'text-black' : 'text-white'}`} strokeWidth={3} />
                                                    )}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        }

                        // 2. PRINTING METHOD
                        if (attr.type === 'printing-method') {
                            return (
                                <div key={attr.id} className="animate-fade-in-up">
                                    <label className="font-bold text-gray-900 text-sm block mb-3 uppercase tracking-wide">{attr.label}</label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {attr.options.map(opt => {
                                            const isSelected = selections[attr.id] === opt.id;
                                            return (
                                                <div
                                                    key={opt.id}
                                                    onClick={() => selectOption(attr.id, opt.id)}
                                                    className={`
                                                        border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 relative overflow-hidden
                                                        ${isSelected
                                                            ? 'border-indigo-600 bg-indigo-50/50'
                                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                        }
                                                    `}
                                                >
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className={`font-bold ${isSelected ? 'text-indigo-900' : 'text-gray-800'}`}>{opt.label}</span>
                                                        {isSelected && <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center"><Check size={12} className="text-white" /></div>}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mb-2">{opt.description}</div>
                                                    <div className="text-sm font-bold text-indigo-600">{opt.priceDisplay}</div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        }

                        // 3. PRINT AREAS — BEFORE Design
                        if (attr.type === 'print-area') {
                            return (
                                <div key={attr.id} className="animate-fade-in-up">
                                    <label className="font-bold text-gray-900 text-sm block mb-3 uppercase tracking-wide">{attr.label}</label>

                                    {/* Main 3 area buttons */}
                                    <div className="grid grid-cols-3 gap-2 mb-3">
                                        {attr.options.map(opt => {
                                            const isSelected = selections[attr.id] === opt.id;
                                            return (
                                                <button
                                                    key={opt.id}
                                                    onClick={() => selectOption(attr.id, opt.id)}
                                                    className={`
                                                        px-3 py-2 text-xs font-bold rounded-md border transition-all text-center
                                                        ${isSelected
                                                            ? 'bg-gray-800 text-white border-gray-800 shadow-md'
                                                            : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:bg-gray-50'
                                                        }
                                                    `}
                                                >
                                                    {opt.label}
                                                </button>
                                            )
                                        })}
                                    </div>

                                    {/* Extra Button */}
                                    <button
                                        onClick={() => setShowExtra(prev => !prev)}
                                        className={`
                                            flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-md border transition-all
                                            ${showExtra
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-400 hover:text-indigo-600'
                                            }
                                        `}
                                    >
                                        Extra
                                        {showExtra ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                    </button>

                                    {/* Extra Sleeves Panel */}
                                    {showExtra && (
                                        <div className="mt-2 p-3 border border-indigo-100 rounded-lg bg-indigo-50/40 animate-fade-in space-y-2">
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    checked={extraLeftSleeve}
                                                    onChange={e => setExtraLeftSleeve(e.target.checked)}
                                                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                                                />
                                                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                                                    Left Sleeve <span className="text-indigo-600 font-bold">+$3</span>
                                                </span>
                                            </label>
                                            <label className="flex items-center gap-3 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    checked={extraRightSleeve}
                                                    onChange={e => setExtraRightSleeve(e.target.checked)}
                                                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                                                />
                                                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                                                    Right Sleeve <span className="text-indigo-600 font-bold">+$3</span>
                                                </span>
                                            </label>
                                        </div>
                                    )}

                                    {/* Upload Your Design — shown when any print area is selected */}
                                    {isPrintAreaSelected && (
                                        <div className="mt-4 animate-fade-in">
                                            <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Upload Your Design</p>
                                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-indigo-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-indigo-50/30 transition-colors">
                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                    <Upload className="w-8 h-8 text-indigo-400 mb-2" />
                                                    <p className="text-sm text-gray-600 font-semibold">Drag or Upload your design here</p>
                                                    <p className="text-xs text-gray-400 mt-1">ONLY PNG FILE (MAX. 5MB)</p>
                                                </div>
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept=".png,image/png"
                                                    onChange={handleFileUpload}
                                                />
                                            </label>
                                            {uploadError && (
                                                <div className="mt-2 text-xs text-red-600 font-bold flex items-center gap-1">
                                                    <AlertCircle size={12} /> {uploadError}
                                                </div>
                                            )}
                                            {uploadedDesign && !uploadError && (
                                                <div className="mt-2 text-xs text-green-600 font-bold flex items-center gap-1">
                                                    <Check size={12} /> File Uploaded Successfully
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )
                        }

                        // 4. DESIGN SOURCE
                        if (attr.type === 'design-source') {
                            return (
                                <div key={attr.id} className="animate-fade-in-up p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <label className="font-bold text-gray-900 text-sm block mb-3 uppercase tracking-wide">{attr.label}</label>
                                    <div className="space-y-3">
                                        {attr.options.map(opt => {
                                            const isSelected = selections[attr.id] === opt.id;
                                            return (
                                                <div key={opt.id}>
                                                    <label className="flex items-center space-x-3 cursor-pointer group">
                                                        <input
                                                            type="radio"
                                                            name={attr.id}
                                                            checked={isSelected}
                                                            onChange={() => selectOption(attr.id, opt.id)}
                                                            className="w-5 h-5 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                                        />
                                                        <span className={`text-sm font-medium ${isSelected ? 'text-gray-900' : 'text-gray-600 group-hover:text-gray-800'}`}>
                                                            {opt.label}
                                                            {opt.description && (
                                                                <span className="ml-2 text-xs text-indigo-500 font-bold">{opt.description}</span>
                                                            )}
                                                        </span>
                                                    </label>

                                                    {/* Free Design Service: show reference upload */}
                                                    {isSelected && opt.id === 'service' && (
                                                        <div className="mt-3 ml-8 animate-fade-in">
                                                            <p className="text-sm text-gray-700 font-medium mb-3">
                                                                Upload Your sample or reference logo —{' '}
                                                                <span className="text-indigo-600 font-bold">We design it for you.</span>
                                                            </p>
                                                            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-gray-50 transition-colors">
                                                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                                                                    <p className="text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                                                    <p className="text-xs text-gray-400">ONLY PNG FILE (MAX. 5MB)</p>
                                                                </div>
                                                                <input
                                                                    type="file"
                                                                    className="hidden"
                                                                    accept=".png,image/png"
                                                                    onChange={handleReferenceUpload}
                                                                />
                                                            </label>
                                                            {referenceError && (
                                                                <div className="mt-2 text-xs text-red-600 font-bold flex items-center gap-1">
                                                                    <AlertCircle size={12} /> {referenceError}
                                                                </div>
                                                            )}
                                                            {uploadedReference && !referenceError && (
                                                                <div className="mt-2 text-xs text-green-600 font-bold flex items-center gap-1">
                                                                    <Check size={12} /> Reference Uploaded Successfully
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        }

                        // 5. IMAGE GRID (Legacy)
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
                                                    <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden">
                                                        <img
                                                            src={opt.image}
                                                            alt={opt.label}
                                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                        />
                                                        {isSelected && (
                                                            <div className="absolute inset-0 bg-blue-600/20 flex items-center justify-center animate-fade-in">
                                                                <div className="bg-blue-600 text-white rounded-full p-0.5 shadow-lg">
                                                                    <Check size={12} strokeWidth={3} />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="p-1.5 bg-white text-center">
                                                        <div className={`font-bold text-[10px] sm:text-xs truncate ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>{opt.label}</div>
                                                        <div className="text-[10px] text-gray-500 mt-0.5 font-medium leading-none">
                                                            {opt.priceDisplay === '0.00' ? '' : (
                                                                opt.priceDisplay?.startsWith('+')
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

                        // 6. RICH GRID (Legacy)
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

                        // 7. PILL / RADIO
                        if (attr.type === 'pill' || attr.type === 'radio') {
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
                        }

                        // 8. QUANTITY MATRIX
                        if (attr.type === 'quantity-matrix') {
                            // Obtener precio base de la primera opción sin priceMod
                            const baseUnitPrice = attr.options.find(o => !o.priceMod)?.price || attr.options[0]?.price || 0;
                            return (
                                <div key={attr.id} className="mb-4 pt-4 border-t">
                                    <div className="flex items-baseline justify-between mb-4">
                                        <label className="font-bold text-gray-900 text-lg">{attr.label}</label>
                                        <span className="text-xs text-gray-400 font-medium tracking-wide">
                                            {product.currency}{baseUnitPrice.toFixed(2)}<span className="text-gray-300"> / unit</span>
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                        {attr.options.map(opt => {
                                            const currentQty = selections[attr.id]?.[opt.id] || '';
                                            const unitPrice = (opt.price || 0) + (opt.priceMod || 0);
                                            return (
                                                <div key={opt.id} className="flex flex-col items-center">
                                                    <div className="font-medium text-gray-600 mb-1 text-xs">{opt.label}</div>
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
                                                            if (numVal > (opt.stock || 999)) {
                                                                numVal = (opt.stock || 999);
                                                            }
                                                            if (numVal < 0) numVal = 0;
                                                            updateOptionQuantity(attr.id, opt.id, numVal.toString());
                                                        }}
                                                        className="w-full border border-gray-300 rounded p-2 text-center text-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-bold text-gray-900 bg-white shadow-sm"
                                                    />
                                                    <div className="text-[10px] mt-1 font-medium text-gray-400 flex flex-col items-center leading-tight">
                                                        <span>{product.currency}{unitPrice.toFixed(2)}</span>
                                                        {opt.priceMod > 0 && (
                                                            <span className="text-red-400">(+{product.currency}{opt.priceMod})</span>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        }

                        return null;
                    })}
                </div>

                {/* Validation & Actions */}
                <div className="pt-6 space-y-4">
                    {!isValid && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-start gap-3 animate-pulse">
                            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                            <p className="text-red-700 font-bold text-sm">{validationError}</p>
                        </div>
                    )}

                    <button
                        disabled={!isValid}
                        className={`
                            w-full py-4 text-xl font-bold uppercase tracking-wider rounded-lg shadow-lg flex items-center justify-center gap-3 transition-all duration-300
                            ${!isValid
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-red-600 hover:bg-red-700 text-white hover:shadow-xl hover:-translate-y-1'
                            }
                        `}
                    >
                        <ShoppingBag className="w-6 h-6" />
                        <span>{isValid ? 'Add to Cart' : 'Select Choices'}</span>
                    </button>

                    <div className="flex justify-between text-gray-500 pt-2 text-xs font-medium">
                        <div className="flex items-center gap-2">
                            <Check size={14} className="text-green-500" /> Secure Checkout
                        </div>
                        <div className="flex items-center gap-2">
                            <Truck size={14} className="text-blue-500" /> Fast Shipping
                        </div>
                    </div>
                </div>

            </div>

        </div>
    )
}

export default App
