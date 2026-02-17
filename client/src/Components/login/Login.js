import React, { useState,useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import img2 from './2.png';
import img3 from './3.png';
import img1 from './1.png';
import { FaUser, FaEye, FaEyeSlash } from 'react-icons/fa';
import { RiLockPasswordFill } from 'react-icons/ri';
import { useUser } from './UserContext';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UnRegister from '../UnRegisterdUsers/UnRegister';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUserData } = useUser();
  const [showPassword, setShowPassword] = useState(false);
  const [showUnRegister, setShowUnRegister] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [delaySeconds, setDelaySeconds] = useState(0);
  const [isDelaying, setIsDelaying] = useState(false);


  



  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      if (email === 'super' && password === 'super') {
        toast.success("Login successful!");
        setTimeout(() => {
          navigate('/superadmin');
        }, 2000); // Shortened delay
        return;
      }
  
      const response = await axios.post('https://localhost:7143/api/user/Login/login', { email, password });
  
      if (response.status === 200) {
        const userData = response.data.userData;
        setUserData(userData);
        console.log(userData);
        sessionStorage.setItem('UserId', userData.id);
  
        toast.success("Login successful!");
        setTimeout(() => {
          if (userData.changePassword === false) {
            switch (userData.role) {
              case 'Admin':
                navigate('/admindashboard');
                break;
              case 'Client':
                navigate('/clientdashboard');
                break;
              case 'LeadManager':
                navigate('/salesrepdashboard');
                break;
              case 'CustomerSupporter':
                navigate('/customersupporterdashboard');
                break;
              default:
                navigate('/user-dashboard');
            }
          } else {
            switch (userData.role) {
              case 'Admin':
                navigate('/admin-reset-password-window-1');
                break;
              case 'Client':
                navigate('/client-reset-password-window-1');
                break;
              case 'LeadManager':
                navigate('/salesrep-reset-password-window-1');
                break;
              case 'CustomerSupporter':
                navigate('/customersupporter-reset-password-window-1');
                break;
              default:
                navigate('/user-dashboard');
            }
          }
        }, 2000); // Shortened delay
      } else {
        throw new Error('Login failed');
      }
   } catch (error) {
  if (error.response) {
    const data = error.response.data;

    // Account locked
    if (data.message?.includes("Account is locked")) {
      setIsLocked(true);
      setLockoutSeconds(data.remainingLockoutMinutes * 60);


      toast.error(
        `Account locked. Try again in ${data.remainingLockoutMinutes} minutes`
      );
      return;
    }

    // Invalid password with attempt count
    if (data.failedAttempts) {
      setFailedAttempts(data.failedAttempts);

      // ⏳ Progressive delay handling
  if (data.delaySeconds && data.delaySeconds > 0) {
    setDelaySeconds(data.delaySeconds);
    setIsDelaying(true);

    toast.info(`⏳ Please wait ${data.delaySeconds} seconds before trying again`);
  }

      if (data.failedAttempts === 3) {
        toast.warning("⚠️ Warning: 2 attempts remaining");
      } else if (data.failedAttempts === 4) {
        toast.warning("⚠️ Last attempt before account lock");
      } else {
        toast.error("Invalid password");
      }
      return;
    }
  }

  toast.error("Login failed");
}

  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // forget password navigate
  const handleForgetPassword =() =>{
    navigate('/forgot-password');
}

const handleCreateNewAccount = () => {
  setShowUnRegister(true);
};

const handleCloseUnRegister = () => {
  setShowUnRegister(false);
};

useEffect(() => {
  if (!isLocked || lockoutSeconds <= 0) return;

  const timer = setInterval(() => {
    setLockoutSeconds(prev => prev - 1);
  }, 1000);

  return () => clearInterval(timer);
}, [isLocked, lockoutSeconds]);

useEffect(() => {
  if (lockoutSeconds === 0 && isLocked) {
    setIsLocked(false);
  }
}, [lockoutSeconds, isLocked]);

useEffect(() => {
  if (!isDelaying || delaySeconds <= 0) return;

  const timer = setInterval(() => {
    setDelaySeconds(prev => prev - 1);
  }, 1000);

  return () => clearInterval(timer);
}, [isDelaying, delaySeconds]);

useEffect(() => {
  if (delaySeconds === 0 && isDelaying) {
    setIsDelaying(false);
  }
}, [delaySeconds, isDelaying]);



  return (
    <div className="flex">
      <div className="relative h-screen">
        <img src={img2} alt="" className="absolute z-30 w-full h-full" />
        <img src={img3} alt="" className="relative z-40 w-full h-full -ml-8" />
      </div>

      <div className="flex flex-col items-center justify-center p-4 ml-80">
        <img className="w-40 h-32" src={img1} alt="" />
        <h1 className='text-3xl text-blue-950'>LOGIN</h1>

        <form className="w-full mt-16 space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Username"
              style={{ width: 'calc(100% - 2.5rem)' }}
              className="block h-16 p-4 pl-10 mb-8 text-xl placeholder-black placeholder-opacity-50 rounded-xl bg-gray-300"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <FaUser className="absolute mt-2 text-gray-800 left-3 top-4" />
          </div>

          <div className="relative">
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="Password"
    style={{ width: 'calc(100% - 2.5rem)' }}
    className="block h-16 p-4 pl-10 mb-2 text-xl placeholder-black placeholder-opacity-50 rounded-xl bg-gray-300"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    disabled={isLocked || isDelaying}
  />

  <div
    className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer mt-2 mr-10"
    onClick={togglePasswordVisibility}
  >
    {showPassword ? <FaEye /> : <FaEyeSlash />}
  </div>

  <RiLockPasswordFill className="absolute mt-2 text-gray-800 left-3 top-4" />

  {/* ⏳ Progressive Delay Message */}
{/* 🔐 Authentication Timing Message */}
{isLocked ? (
  <div className="mt-2 text-red-700 font-bold">
    🔒 Account locked. Try again in{" "}
    {Math.floor(lockoutSeconds / 60)}m {lockoutSeconds % 60}s
  </div>
) : isDelaying ? (
  <div className="mt-2 text-orange-700 font-semibold">
    ⏳ Please wait {delaySeconds} seconds before trying again
  </div>
) : null}



</div>


           {/* Forget Password */}
           <div className="flex justify-start mb-4">
            <span className="font-bold text-teal-700 cursor-pointer hover:text-teal-900" onClick={handleForgetPassword}>
              Forget password?
            </span>
          </div>
          <div className="flex justify-start mb-4">
            <span className="font-bold text-teal-700 cursor-pointer hover:text-teal-900" onClick={handleCreateNewAccount}>
         
              Create New Account
            </span>
          </div>

          <div className="flex items-center justify-center">
           <button type="submit" onClick={handleLogin} disabled={isLocked || isDelaying} className={`p-2 mt-4 w-36 h-14 rounded-xl ${(isLocked || isDelaying)
      ? 'bg-gray-400 cursor-not-allowed'
      : 'bg-teal-800 hover:bg-teal-600 hover:text-black'}
          `}
              >
                {isLocked
                  ? 'Locked'
                  : isDelaying
                    ? `Wait (${delaySeconds}s)`
                    : 'Log in'}
              </button>


          </div>
        </form>
      </div>

      {showUnRegister && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <button 
              onClick={handleCloseUnRegister}
              className="float-right text-gray-600 hover:text-gray-800"
            >
              ✕
            </button>
            <UnRegister />
          </div>
        </div>
      )}
      <ToastContainer />
    </div>
  );
};

export default Login;
