
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {

  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {

    const storedUser = localStorage.getItem("loggedUser");

    if (storedUser) {

      const parsedData = JSON.parse(storedUser);

      setUser(parsedData);

    } else {

      navigate("/login");

    }

  }, [navigate]);

  const handleLogout = () => {

    localStorage.removeItem("loggedUser");

    navigate("/login");

  };

  return (
    <div>

      <h1>Dashboard</h1>

      {user && (
        <div>

          <h2>Welcome {user.userName}</h2>

          <p>Name: {user.userName}</p>

          <p>Email: {user.userEmail}</p>

          <button onClick={handleLogout}>
            Logout
          </button>

        </div>
      )}

    </div>
  );
};

export default Dashboard;
