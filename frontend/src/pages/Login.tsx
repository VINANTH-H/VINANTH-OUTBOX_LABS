import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        // Fetch real user data from Google
        const userInfo = await axios.get(
          'https://www.googleapis.com/oauth2/v3/userinfo',
          { headers: { Authorization: `Bearer ${tokenResponse.access_token}` } }
        );
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userProfile', JSON.stringify(userInfo.data));
        toast.success('Login successful!');
        navigate('/dashboard');
      } catch (err) {
        console.error('Failed to fetch user info', err);
        toast.error('Failed to fetch user profile');
      }
    },
    onError: () => {
      console.error('Login Failed');
      toast.error('Google Login Failed');
    }
  });

  const handleEmailLogin = () => {
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }
    
    // Check against demo credentials
    if (email === 'admin@outboxlabs.io' && password === 'password123') {
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('userProfile', JSON.stringify({
        name: 'Oliver Brown',
        email: 'admin@outboxlabs.io',
        picture: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Oliver'
      }));
      toast.success('Login successful!');
      navigate('/dashboard');
    } else {
      toast.error('Invalid credentials. Use admin@outboxlabs.io and password123');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[var(--bg-page)]">
      
      {/* Background Container (Width 496, Height ~494, Radius 10) */}
      <div className="w-[496px] min-h-[494px] border border-[var(--border-color)] rounded-[10px] flex items-center justify-center shadow-sm">
        
        {/* Form Container (Width 380, gap 28px) */}
        <div className="w-[380px] flex flex-col gap-[28px]">
          
          <h1 className="text-[28px] font-semibold text-center text-[var(--text-main)]">
            Login
          </h1>

          {/* Google Login Button */}
          <button 
            onClick={() => loginWithGoogle()}
            className="w-full flex items-center justify-center gap-2 bg-[var(--input-bg)] text-[var(--text-main)] py-3 rounded-md hover:bg-gray-100 transition-colors border border-[var(--border-color)]"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
            <span className="text-[14px] font-medium">Login with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-[1px] bg-[var(--border-color)]"></div>
            <span className="text-[12px] text-[var(--text-muted)]">or login through email</span>
            <div className="flex-1 h-[1px] bg-[var(--border-color)]"></div>
          </div>

          {/* Email Input */}
          <input 
            type="email" 
            placeholder="Email ID" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-md px-4 py-3 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          />

          {/* Password Input */}
          <input 
            type="password" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-md px-4 py-3 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]"
          />

          {/* Login Button */}
          <button 
            onClick={handleEmailLogin}
            className="w-full bg-[var(--primary)] text-white py-3 rounded-md font-medium hover:bg-green-700 transition-colors text-[14px]"
          >
            Login
          </button>
          
        </div>
      </div>
    </div>
  );
}
