import { useState, useEffect } from 'react';

export function useProductConfig(initialProduct) {
    const [product, setProduct] = useState(initialProduct);
    const [selections, setSelections] = useState({});
    const [totalPrice, setTotalPrice] = useState(0);

    // Initialize selections with defaults when product loads
    useEffect(() => {
        if (initialProduct) {
            setProduct(initialProduct);

            const defaults = {};
            initialProduct.attributes.forEach(attr => {
                defaults[attr.id] = attr.default;
            });
            setSelections(defaults);
        }
    }, [initialProduct]);

    // Handle option selection
    const selectOption = (attributeId, optionId) => {
        setSelections(prev => ({
            ...prev,
            [attributeId]: optionId
        }));
    };

    // Calculate Price
    useEffect(() => {
        if (!product || Object.keys(selections).length === 0) return;

        let price = product.basePrice;

        product.attributes.forEach(attr => {
            const selectedOptionId = selections[attr.id];
            const selectedOption = attr.options.find(opt => opt.id === selectedOptionId);

            if (selectedOption) {
                price += selectedOption.priceMod || 0;
            }
        });

        setTotalPrice(price);
    }, [product, selections]);

    return {
        product,
        selections,
        totalPrice,
        selectOption
    };
}
