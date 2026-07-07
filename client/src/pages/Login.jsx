import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submitHandler = async (e) => {

    e.preventDefault();

    try {

      const { data } = await API.post(
        "/auth/login",
        {
          email,
          password,
        }
      );

      localStorage.setItem(
        "userInfo",
        JSON.stringify(data)
      );

      navigate("/chat");

    } catch (error) {

      alert(
        error.response?.data?.message
      );
    }
  };

  return (
    <div className="h-screen bg-gray-950 flex justify-center items-center">

      <form
        onSubmit={submitHandler}
        className="bg-gray-900 p-8 rounded-2xl w-[400px] shadow-2xl"
      >

        <h1 className="text-white text-4xl font-bold mb-6">
          Login
        </h1>

        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 rounded mb-4 bg-gray-800 text-white outline-none"
          onChange={(e) =>
            setEmail(e.target.value)
          }
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 rounded mb-4 bg-gray-800 text-white outline-none"
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <button
          className="w-full bg-blue-600 hover:bg-blue-700 transition-all p-3 rounded text-white"
        >
          Login
        </button>

        <p className="text-gray-400 mt-4">
          Don't have account?

          <Link
            to="/register"
            className="text-blue-500 ml-2"
          >
            Register
          </Link>
        </p>

      </form>
    </div>
  );
}

export default Login;