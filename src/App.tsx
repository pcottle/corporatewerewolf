import { HashRouter, Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing";
import CreateGame from "./pages/CreateGame";
import JoinGame from "./pages/JoinGame";
import GameRoom from "./pages/GameRoom";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/new" element={<CreateGame />} />
        <Route path="/join/:code" element={<JoinGame />} />
        <Route path="/game/:code" element={<GameRoom />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </HashRouter>
  );
}
