// import { useState } from "react";
// import Login from "./pages/Login";
// import Admin from "./pages/Admin";
// import User from "./pages/User";

// function App() {

//   const [role, setRole] = useState(null);

//   console.log("CURRENT ROLE:", role); 

//   if (!role) {
//     return <Login onLogin={setRole} />;
//   }

//   if (role === "ADMIN") {
//     return <Admin onLogout={() => setRole(null)} />;
//   }

//   if (role === "USER") {
//     return <User onBack={() => setRole(null)} />;
//   }

//   return null;
// }

// export default App;

import { useState } from "react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import User from "./pages/User";

function App() {
  const [page, setPage] = useState("HOME");
  if (page === "HOME") {
    return <Home onLoginClick={() => setPage("LOGIN")} />;
  }
  if (page === "LOGIN") {
    return (
      <Login
        onLogin={(role) => setPage(role)}
      />
    );
  }
  if (page === "ADMIN") {
    return (
      <Admin onLogout={() => setPage("HOME")} />
    );
  }
  if (page === "USER") {
    return (
      <User onBack={() => setPage("HOME")} />
    );
  }

  return null;
}

export default App;
