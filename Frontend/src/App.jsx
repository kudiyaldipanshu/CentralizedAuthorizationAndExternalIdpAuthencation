// import { useAuth } from "react-oidc-context";
// import signOutRedirect from "./components/Logout";

// function App() {
//   const auth = useAuth();

//   const callApi = async () => {
//     const token = auth.user?.access_token;
    
//     const res = await fetch(
//       "https://omw68t1tqi.execute-api.us-east-1.amazonaws.com/api/admin",
//       {
//         method: "GET",
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       }
//     );

//     const userRes = await fetch(
//       "https://omw68t1tqi.execute-api.us-east-1.amazonaws.com/api/user",
//       {
//         method: "GET",
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       }
//     );

//     const data = await res.json();
//     console.log(data);
//     alert(JSON.stringify(data, null, 2));
//   };

//   const callUserApi = async () => {
//     const token = auth.user?.access_token;
//     const res = await fetch(
//       "https://omw68t1tqi.execute-api.us-east-1.amazonaws.com/api/user",
//       {
//         method: "GET",
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       }
//     );

//     const data = await res.json();
//     console.log(data);
//     alert(JSON.stringify(data, null, 2));
//   };

//   if (auth.isLoading) return <div>Loading...</div>;
//   if (auth.error) return <div>Encountering error... {auth.error.message}</div>;

//   if (auth.isAuthenticated) {
//     return (
//       <div>
//         <pre>Hello: {auth.user?.profile.email}</pre>
//         <pre>Access Token: {auth.user?.access_token}</pre>
//         <button onClick={callApi}>Call API Gateway</button>
//         <button onClick={callUserApi}>Call User API</button>
//         <button onClick={signOutRedirect(auth)}>Sign out</button>
//       </div>
//     );
//   }

//   return (
//     <div>
//       <button onClick={() => auth.signinRedirect()}>Sign in</button>
//       <button onClick={signOutRedirect}>Sign out</button>
//     </div>
//   );
// }

// export default App;

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Dashboard from "./components/Dashboard";
import Logout from "./components/Logout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/logout" element={<Logout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;