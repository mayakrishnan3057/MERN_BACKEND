
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {

  const navigate = useNavigate();

  const [userData, setUserData] = useState({
    userName: "",
    userEmail: "",
    userPassword: ""
  });

  const handleChange = (e) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const oldUsers = JSON.parse(
      localStorage.getItem("users")
    ) || [];

    const updatedUsers = [...oldUsers, userData];

    localStorage.setItem(
      "users",
      JSON.stringify(updatedUsers)
    );

    alert("Registration Successful!");

    navigate("/login");
  };

  return (
    <div>
      <h1>Register Page</h1>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          name="userName"
          placeholder="Enter Name"
          value={userData.userName}
          onChange={handleChange}
          required
        />

        <br /><br />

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
          Register
        </button>

      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>

    </div>
  );
};

export default Register;
