
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {

  const navigate = useNavigate();

  const [userData, setUserData] = useState({
    userEmail: "",
    userPassword: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = JSON.parse(
      localStorage.getItem("users")
    ) || [];

    const found = data.find(
      (item) =>
        item.userEmail === userData.userEmail &&
        item.userPassword === userData.userPassword
    );

    if (found) {

      localStorage.setItem(
        "loggedUser",
        JSON.stringify(found)
      );

      alert("Login Successful!");

      navigate("/dashboard");

    } else {

      setError("Invalid Email or Password!");

    }
  };

  return (
    <div>
      <h1>Login Page</h1>

      <form onSubmit={handleSubmit}>

        <input
          type="email"
          name="userEmail"
          placeholder="Enter Email"
          value={userData.userEmail}
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          type="password"
          name="userPassword"
          placeholder="Enter Password"
          value={userData.userPassword}
          onChange={handleChange}
          required
        />

        <br /><br />

        <button type="submit">
          Login
        </button>

      </form>

      <p style={{ color: "red" }}>{error}</p>

      <p>
        New user? <Link to="/">Register</Link>
      </p>

    </div>
  );
};

export default Login;
