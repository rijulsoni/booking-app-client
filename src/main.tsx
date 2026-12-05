import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App.tsx";
import "./index.css";
import "./homepage.css";
import { store } from "./redux/store/store.ts";
import { initErrorTracking } from "./lib/monitoring";

initErrorTracking();

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <App />
  </Provider>
);
