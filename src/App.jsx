import { BrowserRouter, Route, Routes } from "react-router";
import { AppProvider } from "./context/AppContext.jsx";
import AppShell from "./components/AppShell.jsx";
import Home from "./pages/Home.jsx";
import Explore from "./pages/Explore.jsx";
import MovieDetails from "./pages/MovieDetails.jsx";
import Library from "./pages/Library.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/movie/:id" element={<MovieDetails />} />
            <Route path="/watchlist" element={<Library mode="watchlist" />} />
            <Route path="/watched" element={<Library mode="watched" />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
