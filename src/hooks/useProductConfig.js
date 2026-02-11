import { useState, useEffect } from 'react';

export function useProductConfig(initialProduct) {
    const [product, setProduct] = useState(initialProduct);
    const [selections, setSelections] = useState({}); // { [attrId]: optionId OR { [subId]: quantity } }
    const [totalPrice, setTotalPrice] = useState(0);

    // Initialize selections with defaults when product loads
    useEffect(() => {
        if (initialProduct) {
            setProduct(initialProduct);

            const defaults = {};
            initialProduct.attributes.forEach(attr => {
                if (attr.type === 'quantity-matrix') {
                    defaults[attr.id] = {}; // Initialize as empty object for matrix
                } else {
                    defaults[attr.id] = attr.default;
                }
            });
            setSelections(defaults);
        }
    }, [initialProduct]);

    // Handle option selection for standard attributes
    const selectOption = (attributeId, optionId) => {
        setSelections(prev => ({
            ...prev,
            [attributeId]: optionId
        }));
    };

    // Handle quantity updates for matrix attributes
    const updateOptionQuantity = (attributeId, optionId, quantity) => {
        const qty = parseInt(quantity) || 0;
        setSelections(prev => ({
            ...prev,
            [attributeId]: {
                ...prev[attributeId],
                [optionId]: qty
            }
        }));
    };

    // Calculate Price
    useEffect(() => {
        if (!product) return;

        let base = product.basePrice || 0;
        let modifiers = 0;
        let matrixTotal = 0;

        product.attributes.forEach(attr => {
            if (attr.type === 'quantity-matrix') {
                const quantities = selections[attr.id] || {};
                Object.entries(quantities).forEach(([optId, qty]) => {
                    const option = attr.options.find(o => o.id === optId);
                    if (option) {
                        matrixTotal += (option.price || 0) * qty;
                    }
                });
            } else {
                const selectedOptionId = selections[attr.id];
                const selectedOption = attr.options.find(opt => opt.id === selectedOptionId);
                if (selectedOption) {
                    modifiers += selectedOption.priceMod || 0;
                }
            }
        });

        // The logic here depends on how modifiers work with the matrix.
        // If modifiers are "per item", we need to know the total quantity.
        // For simplicity in this iteration (and based on the limited scope), 
        // we'll assume modifiers are added to the *unit price* if there is a matrix, 
        // OR just added flat if it's a fixed price product.

        // HOWEVER, for a Polo shirt, "Embroidery" usually adds to the unit price of EVERY shirt.
        // So: Total = (Sum(SizePrice * Quantity)) + (ModifierPrice * TotalQuantity)

        let totalQty = 0;
        product.attributes.forEach(attr => {
            if (attr.type === 'quantity-matrix') {
                const quantities = selections[attr.id] || {};
                Object.values(quantities).forEach(q => totalQty += q);
            }
        });

        // If we have a matrix product, modifiers apply to each unit
        if (product.attributes.some(a => a.type === 'quantity-matrix')) {
            // Recalculate matrix total with modifiers
            matrixTotal = 0; // Reset to recalculate with modifiers
            product.attributes.forEach(attr => {
                if (attr.type === 'quantity-matrix') {
                    const quantities = selections[attr.id] || {};
                    Object.entries(quantities).forEach(([optId, qty]) => {
                        const option = attr.options.find(o => o.id === optId);
                        if (option) {
                            // Price of this specific size + Global Modifiers
                            matrixTotal += ((option.price || 0) + modifiers) * qty;
                        }
                    });
                }
            });
            setTotalPrice(matrixTotal);
        } else {
            // Standard behavior
            setTotalPrice(base + modifiers);
        }

    }, [product, selections]);

    return {
        product,
        selections,
        totalPrice,
        selectOption,
        updateOptionQuantity
    };
}
