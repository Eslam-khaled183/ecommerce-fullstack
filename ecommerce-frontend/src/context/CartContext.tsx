"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

export interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  images: string | string[];
  stock: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType>({} as CartContextType);

export const CartProvider = ({ children }: { children: ReactNode }) => {

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if(savedCart){
      try{
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCart(JSON.parse(savedCart));
      }catch(error){
        console.error("Error parsing cart from localStorage:", error);
      }
    }
    setIsInitialized(true);
  }, []);

  useEffect(()=>{
    if(isInitialized){
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  },[cart, isInitialized])

  const addToCart = (product: Omit<CartItem, "quantity">, quantity = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if(existingItem){
        return prevCart.map((item) => 
          item.id === product.id ? {...item , quantity: Math.min(item.stock, item.quantity + quantity)} : item
        )
      }
      return [...prevCart, {...product, quantity}];
    })
  };

  const removeFromCart = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if(quantity <= 0){
      removeFromCart(id);
      return;
    }
    setCart((prevCart) => 
      prevCart.map((item) =>
        item.id === id ? {...item , quantity: Math.min(item.stock, quantity)} : item
      )
    )
  };

  const clearCart = async () => {
    setCart([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem("cart");
    }
  };
  const totalItems = cart.reduce((sum,item) => sum + item.quantity,0)
  const totalPrice = cart.reduce((sum,item) => sum + item.price * item.quantity,0)

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
