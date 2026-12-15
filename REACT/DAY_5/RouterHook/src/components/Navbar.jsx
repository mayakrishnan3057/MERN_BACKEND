import React from 'react'
import { Link } from 'react-router-dom';
import logo from '../assets/images/student_logo.jpg'


const Navbar = () => {
  return (
 <>
   <header>
      <nav className="bg-black w-full flex items-center justify-between px-6 py-3">

     
        <div>
        
          <img
            src="/student_logo.jpg"
            alt="Student Logo"
            className="w-16 h-16 object-contain"
          />
        </div>

       
        <div className="flex items-center gap-8 text-white font-semibold">
<Link to=>Karthii</Link>
          <Link to="/" className="hover:text-yellow-400 transition">
            Home
          </Link>

          <Link to="/about" className="hover:text-yellow-400 transition">
            About
          </Link>

          <Link to="/student" className="hover:text-yellow-400 transition">
            Student
          </Link>

          <Link to="/contact" className="hover:text-yellow-400 transition">
            Contact
          </Link>

        </div>

      </nav>
    </header>

  </>
  )
}

export default Navbar