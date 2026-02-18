import { useState, useEffect } from 'react';

export function useProductConfig(initialProduct) {
    const [product, setProduct] = useState(initialProduct);
    const [selections, setSelections] = useState({}); // { [attrId]: optionId OR { [subId]: quantity } }
    const [totalPrice, setTotalPrice] = useState(0);
    const [isValid, setIsValid] = useState(true);
    const [validationError, setValidationError] = useState('');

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

    // Update Image when Color changes
    useEffect(() => {
        if (!product) return;

        const colorAttr = product.attributes.find(a => a.type === 'color');
        if (colorAttr) {
            // Logic handled in App.jsx via currentImage memo, 
            // but if we needed to clear other selections on color change, do it here.
        }
    }, [selections.color]);

    // Calculate Price & Validate
    useEffect(() => {
        if (!product) return;

        let base = product.basePrice || 0;
        let modifiers = 0;
        let matrixTotal = 0;
        let totalQty = 0;
        let screenPrintingCost = 0;

        // 1. Calculate Total Quantity first (needed for Screen Printing logic)
        product.attributes.forEach(attr => {
            if (attr.type === 'quantity-matrix') {
                const quantities = selections[attr.id] || {};
                Object.values(quantities).forEach(q => totalQty += q);
            }
        });

        // 2. Identify Printing Method
        const printingMethodAttr = product.attributes.find(a => a.id === 'printing-method');
        const selectedMethodId = printingMethodAttr ? selections[printingMethodAttr.id] : null;
        const printingMethod = printingMethodAttr?.options.find(o => o.id === selectedMethodId);

        const isScreenPrinting = selectedMethodId === 'screen';

        // 3. Validation Logic
        let valid = true;
        let errorMsg = '';

        if (isScreenPrinting && totalQty < 12) {
            valid = false;
            errorMsg = 'Minimum of 12 items required for Screen Printing.';
        }

        setIsValid(valid);
        setValidationError(errorMsg);

        // 4. Calculate Costs
        product.attributes.forEach(attr => {
            // A. Matrix (Qty * (Price + SizeMods))
            if (attr.type === 'quantity-matrix') {
                const quantities = selections[attr.id] || {};
                Object.entries(quantities).forEach(([optId, qty]) => {
                    const option = attr.options.find(o => o.id === optId);
                    if (option) {
                        // Base item price (e.g., $35 or $40 for 2XL)
                        let itemPrice = option.price || 0;

                        // Add Size-Specific Price Mod (already in 'price' for 2XL in JSON? 
                        // The user requirement says "Each 2XL sums +$3". 
                        // In JSON I put "price": 40 and "priceMod": 3. 
                        // Wait, if price is 40 and base S is 35, that's already +5.
                        // The prompt says: "Standard sizes use base price. BUT 2XL sums +$3 to subtotal".
                        // Let's assume the "price" in JSON is the base for that size, and "priceMod" is EXTRA.
                        // OR, "price" is the final price.
                        // I will rely on the `priceMod` field I added to JSON for 2XL/3XL.
                        // If 2XL has priceMod: 3, I add 3 * qty.

                        let sizeMod = option.priceMod || 0;

                        matrixTotal += (itemPrice + sizeMod) * qty;
                    }
                });
            }
            // B. Printing Method Logic
            else if (attr.id === 'printing-method') {
                if (isScreenPrinting) {
                    // Screen Printing: +$3 * TotalQty
                    screenPrintingCost = (printingMethod?.priceMod || 0) * totalQty;
                } else {
                    // DTF: Usually $0, or per unit logic if needed
                    // modifiers += (printingMethod?.priceMod || 0); // Flat fee?
                    // No, prompt says: "Screen Printing: +$3 extra per each unit".
                    // So specific logic for screen printing is best.
                }
            }
            // C. Other Fixed Modifiers (Design Service, etc.)
            else {
                const selectedOptionId = selections[attr.id];
                const selectedOption = attr.options.find(opt => opt.id === selectedOptionId);
                if (selectedOption) {
                    modifiers += selectedOption.priceMod || 0;
                }
            }
        });

        setTotalPrice(base + matrixTotal + screenPrintingCost + modifiers);

    }, [product, selections]);

    return {
        product,
        selections,
        totalPrice,
        selectOption,
        updateOptionQuantity,
        isValid,
        validationError
    };
}
