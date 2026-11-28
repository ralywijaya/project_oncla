// import { StrictMode } from "react";
// import { createRoot } from "react-dom/client";
// import App from "./App";
// import { AuthProvider } from "./auth/AuthProvider";
// import { GoogleProvider } from "./auth/GoogleProvider";
// import { StoreProvider } from "./store/AppStore";
// import { ThemeProvider } from "./theme/ThemeProvider";
// import "./styles/index.css";
// import { Provider } from "react-redux";
// import StoreRedux from "../src/setupRedux/storeRedux/StoreRedux";
// createRoot(document.getElementById("root") as HTMLElement).render(
//   <StrictMode>
// <Provider store={StoreRedux}>
//     <ThemeProvider>
//       <GoogleProvider>
//         <AuthProvider>
//           <StoreProvider>
//             <App />
//           </StoreProvider>
//         </AuthProvider>
//       </GoogleProvider>
//     </ThemeProvider>
//     </Provider>
//   </StrictMode>
// );



import { GoogleOAuthProvider } from "@react-oauth/google";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import StoreRedux from "../src/setupRedux/storeRedux/StoreRedux";
import queryClient from "../src/config/QueryClient";
import { Router } from "../src/utils/Router";
// import Masuk from './Masuk/Masuk.jsx'
import { RouterProvider } from "react-router-dom";
import "./styles/index.css"
// import App from './App.jsx'

const element = document.getElementById("root");
const root = createRoot(element);

root.render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <Provider store={StoreRedux}>
      <QueryClientProvider client={queryClient}>
          <StrictMode>
        <RouterProvider router={Router} />
      </StrictMode>
      </QueryClientProvider>
    
    </Provider>
  </GoogleOAuthProvider>
);

