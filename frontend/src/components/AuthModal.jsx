import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AuthPage = () => {
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [isSignup, setIsSignup] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isSignup && formData.password !== formData.confirmPassword) {
            alert("Passwords don't match!");
            return;
        }
        console.log(isSignup ? 'Signing up...' : 'Logging in...', formData);
        // Add your API call logic here
    };

    // Helper components remain the same
    const InputField = ({ name, type, placeholder, icon, required = true }) => (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative mb-6 group"
        >
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-teal-500 transition-colors duration-300">
                {icon}
            </div>
            <input
                type={type}
                name={name}
                value={formData[name]}
                onChange={handleChange}
                placeholder={placeholder}
                required={required}
                className="w-full pl-12 pr-4 py-4 bg-white/70 backdrop-blur-md rounded-2xl border-2 border-transparent group-focus-within:border-teal-400 focus:outline-none transition-all duration-300 text-gray-800 placeholder-gray-500 shadow-md"
            />
        </motion.div>
    );

    const FormTitle = ({ text }) => (
        <motion.h2
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-extrabold text-gray-800 mb-2 text-center"
        >
            {text}
        </motion.h2>
    );

    const SwitchModeButton = ({ text, onClick }) => (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onClick}
            className="text-teal-600 font-semibold hover:underline transition-colors duration-300"
        >
            {text}
        </motion.button>
    );

    const PrimaryButton = ({ text, disabled = false }) => (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={disabled}
            className={`w-full py-4 mt-8 font-bold text-white rounded-2xl transition-all duration-300 transform
            ${disabled
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-teal-500 shadow-lg hover:shadow-xl'
            }`}
        >
            {text}
        </motion.button>
    );

    // Image URLs for the background design.
    const loginImage = "https://images.unsplash.com/photo-1612349317150-2f736e3c3d92?ixlib=rb-4.0.3&auto=format&fit=crop&w=1080&q=80";
    const signupImage = "https://images.unsplash.com/photo-1579684385127-640a2569255b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1080&q=80";
    const doctorImage = isSignup ? signupImage : loginImage;

    // SVG icons for form fields.
    const emailIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6zm-2 0l-8 5-8-5h16zm0 12H4V8l8 5.01L20 8v10z"/></svg>;
    const passwordIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z"/></svg>;
    const userIcon = <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-teal-100">
            {/* Landing page content */}
            <div className="text-center mb-10">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-5xl font-extrabold text-gray-800 mb-4"
                >
                    Welcome to Khushi Clinic
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="text-gray-600 text-lg max-w-2xl mx-auto"
                >
                    Your trusted partner in health and wellness. We provide comprehensive healthcare services with care and compassion.
                </motion.p>
            </div>

            {/* Login Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAuthModal(true)}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
                Login / Sign Up
            </motion.button>

            {/* Auth Modal */}
            <AnimatePresence>
                {showAuthModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowAuthModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="relative w-full max-w-lg p-8 md:p-12 bg-white/10 backdrop-blur-2xl rounded-[3rem] border border-white/30 shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button 
                                onClick={() => setShowAuthModal(false)}
                                className="absolute top-4 right-4 text-white text-2xl hover:text-teal-300 transition-colors"
                            >
                                &times;
                            </button>
                            
                            <div className="text-center mb-10">
                                <motion.h1
                                    initial={{ opacity: 0, y: -20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                    className="text-5xl font-extrabold text-white mb-2 drop-shadow-lg"
                                >
                                    Khushi Clinic
                                </motion.h1>
                                <motion.p
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.2 }}
                                    className="text-white text-lg drop-shadow"
                                >
                                    Your trusted partner in health and wellness.
                                </motion.p>
                            </div>
                            
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={isSignup ? "signup" : "login"}
                                    initial={{ opacity: 0, x: isSignup ? 50 : -50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: isSignup ? -50 : 50 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <FormTitle text={isSignup ? 'Sign Up' : 'Login'} />
                                    <p className="text-gray-200 mt-2 text-center mb-8">
                                        {isSignup ? "Create your new account." : "Access your account."}
                                    </p>

                                    <form onSubmit={handleSubmit}>
                                        {isSignup && (
                                            <InputField
                                                name="name"
                                                type="text"
                                                placeholder="Full Name"
                                                icon={userIcon}
                                            />
                                        )}
                                        <InputField
                                            name="email"
                                            type="email"
                                            placeholder="Email Address"
                                            icon={emailIcon}
                                        />
                                        <InputField
                                            name="password"
                                            type="password"
                                            placeholder="Password"
                                            icon={passwordIcon}
                                        />
                                        {isSignup && (
                                            <InputField
                                                name="confirmPassword"
                                                type="password"
                                                placeholder="Confirm Password"
                                                icon={passwordIcon}
                                            />
                                        )}
                                        <PrimaryButton text={isSignup ? 'Create Account' : 'Login'} />
                                    </form>

                                    <div className="mt-8 text-center text-gray-200">
                                        {isSignup ? "Already have an account?" : "Don't have an account?"}
                                        {" "}
                                        <SwitchModeButton
                                            text={isSignup ? 'Login' : 'Sign Up'}
                                            onClick={() => setIsSignup(!isSignup)}
                                        />
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AuthPage;