import { useState } from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  const [cart, setCart] = useState([]);

  return (
    <BrowserRouter>
      <AppRoutes cart={cart} setCart={setCart} />
    </BrowserRouter>
  );
}
