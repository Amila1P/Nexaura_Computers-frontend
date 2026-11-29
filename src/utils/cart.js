const exampleCart = [
    {
        product: {
            productId: "123",
            productName: "Example Product",
            image: "https://placeholder.com",
            labelledPrice: 29.99,
            price: 19.99,
        },
        quantity: 2
    },
    {
        product: {
            productId: "456",
            productName: "Another Product",
            image: "https://placeholder.com",
            labelledPrice: 49.99,
            price: 39.99,
        },
        quantity: 1
    }
];

export function getCart() {
    localStorage.removeItem("cart");

    const token = localStorage.getItem("token");
    if (!token) {
        return [];
    }

    const key = getCartKey();
    if (!key) {
        return [];
    }

    const cartString = localStorage.getItem(key);
    if (cartString == null) {
        localStorage.setItem(key, "[]");
        return [];
    } else {
        const cart = JSON.parse(cartString);
        return cart;
    }
}

export function addToCart(product, quantity) {
    const token = localStorage.getItem("token");
    const key = getCartKey();
    if (!token || !key) {
        return false;
    }

    const cart = getCart().map((item) => {
        if (item.product) {
            return item;
        }

        return {
            product: {
                productId: item.productId,
                productName: item.productName,
                image: item.image,
                labelledPrice: item.labelledPrice,
                price: item.price,
            },
            quantity: item.quantity,
        };
    });

    const existingProductIndex = cart.findIndex(item => item.product.productId === product.productId);

    if (existingProductIndex === -1) {
        if (quantity > 0) {
            cart.push({
                product: {
                    productId: product.productId,
                    productName: product.name || product.productName,
                    image: product.images?.[0] || product.image || "",
                    labelledPrice: product.labelledPrice,
                    price: product.price,
                },
                quantity: quantity
            });
        } else {
            return false;
        }
    } else {
        const newQty = cart[existingProductIndex].quantity + quantity;
        if (newQty > 0) {
            cart[existingProductIndex].quantity = newQty;
        } else {
            cart.splice(existingProductIndex, 1);
        }
    }

    const cartString = JSON.stringify(cart);
    localStorage.setItem(key, cartString);
    return true;
}

export function getCartTotal(cart) {

    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        total = total + cart[i].product.price * cart[i].quantity;
    }
    return total;

}

export function getCartKey() {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.email ? `cart_${payload.email}` : null;
    } catch (error) {
        return null;
    }
}

export function saveCart(cart) {
    const key = getCartKey();
    if (key) {
        localStorage.setItem(key, JSON.stringify(cart));
    }
}
export function clearCart() {
    const key = getCartKey();
    if (key) {
        localStorage.setItem(key, "[]");
    }
}
