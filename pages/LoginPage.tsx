import React, { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../utils/firebase';
import { GoogleIcon } from '../components/icons/GoogleIcon';
import { GlobalLogoIcon } from '../components/icons/GlobalLogoIcon';

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [view, setView] = useState<'signin' | 'signup' | 'reset' | 'reset_sent' | 'pending_approval'>('signin');
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const checkUserStatus = async (user: any) => {
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists() && userDoc.data().status === 'approved') {
      onLogin();
    } else {
      // If user is not approved, or doc doesn't exist yet
      if (!userDoc.exists()) {
        // This case can happen with Google Sign-In for a new user
        await setDoc(userDocRef, {
          name: user.displayName || name, // from Google or from signup form
          email: user.email,
          status: 'pending',
        });
      }
      setView('pending_approval');
      await auth.signOut();
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await checkUserStatus(result.user);
    } catch (error: any) {
      setError(error.message);
      console.error("Google sign-in error:", error);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await checkUserStatus(userCredential.user);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        setError("No user found with this email. Please sign up.");
      } else if (error.code === 'auth/wrong-password') {
        setError("Incorrect password. Please try again.");
      } else {
        setError("An error occurred during sign-in.");
      }
      console.error("Email sign-in error:", error);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await checkUserStatus(userCredential.user); // This will handle creating the user doc and setting view
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setError("This email is already in use. Please sign in.");
      } else {
        setError("An error occurred during sign-up.");
      }
      console.error("Email sign-up error:", error);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setView('reset_sent');
    } catch (error: any) {
      setError("Failed to send password reset email.");
      console.error("Password reset error:", error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md p-10 space-y-8 bg-glass rounded-2xl shadow-lg border border-border-color">
        <div className="flex flex-col items-center">
          <GlobalLogoIcon className="h-12 w-auto text-primary" />
          <h2 className="mt-4 text-3xl font-bold text-center text-text-primary">
            {view === 'signin' && 'Sign in to your account'}
            {view === 'signup' && 'Create your account'}
            {view === 'reset' && 'Reset your password'}
            {view === 'reset_sent' && 'Check your email'}
            {view === 'pending_approval' && 'Request Sent'}
          </h2>
          <p className="mt-2 text-sm text-center text-text-secondary">
            {view === 'signin' && 'Welcome back to the dashboard.'}
            {view === 'signup' && 'Start your journey with us.'}
            {view === 'reset' && 'Enter your email to receive a password reset link.'}
            {view === 'reset_sent' && `We've sent a password reset link to ${email}.`}
            {view === 'pending_approval' && 'Your request has been sent for approval. You will be notified by email once your account is activated.'}
          </p>
        </div>

        {error && <p className="text-red-500 text-sm text-center py-2">{error}</p>}

        {view === 'signin' && (
          <>
            <button
              onClick={handleGoogleSignIn}
              type="button"
              className="w-full flex justify-center items-center py-3 px-4 border border-border-color rounded-lg shadow-sm text-sm font-medium text-text-primary bg-glass hover:bg-glass-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary transition-colors"
            >
              <GoogleIcon className="w-5 h-5 mr-2" />
              Sign in with Google
            </button>

            <div className="flex items-center justify-center">
              <div className="flex-grow border-t border-border-color"></div>
              <span className="flex-shrink mx-4 text-sm text-text-secondary">Or continue with</span>
              <div className="flex-grow border-t border-border-color"></div>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleEmailLogin}>
              <div className="space-y-4 rounded-md shadow-sm">
                <div>
                  <label htmlFor="email-address" className="sr-only">Email address</label>
                  <input
                    id="email-address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="appearance-none relative block w-full px-3 py-3 border border-border-color bg-glass-light placeholder-text-secondary text-text-primary rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="password" className="sr-only">Password</label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="appearance-none relative block w-full px-3 py-3 border border-border-color bg-glass-light placeholder-text-secondary text-text-primary rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-primary bg-glass-light border-border-color rounded focus:ring-primary"/>
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-text-secondary">Remember me</label>
                </div>
                <div className="text-sm">
                  <a href="#" onClick={(e) => { e.preventDefault(); setView('reset'); }} className="font-medium text-primary hover:text-primary-hover">Forgot your password?</a>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
                >
                  Sign in
                </button>
              </div>
            </form>
            <div className="text-sm text-center">
                <p className="text-text-secondary">
                    Don't have an account?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); setView('signup'); }} className="font-medium text-primary hover:text-primary-hover">
                        Sign up
                    </a>
                </p>
            </div>
          </>
        )}

        {view === 'signup' && (
           <form className="mt-8 space-y-6" onSubmit={handleEmailSignup}>
              <div className="space-y-4 rounded-md shadow-sm">
                 <div>
                  <label htmlFor="full-name" className="sr-only">Full Name</label>
                  <input
                    id="full-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    className="appearance-none relative block w-full px-3 py-3 border border-border-color bg-glass-light placeholder-text-secondary text-text-primary rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="email-address-signup" className="sr-only">Email address</label>
                  <input
                    id="email-address-signup"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="appearance-none relative block w-full px-3 py-3 border border-border-color bg-glass-light placeholder-text-secondary text-text-primary rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="password-signup" className="sr-only">Password</label>
                  <input
                    id="password-signup"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    className="appearance-none relative block w-full px-3 py-3 border border-border-color bg-glass-light placeholder-text-secondary text-text-primary rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                    placeholder="Password"
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <button
                  type="submit"
                  className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
                >
                  Create Account
                </button>
              </div>
                <div className="text-sm text-center mt-4">
                <p className="text-text-secondary">
                    Already have an account?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); setView('signin'); }} className="font-medium text-primary hover:text-primary-hover">
                        Sign in
                    </a>
                </p>
            </div>
           </form>
        )}

        {view === 'reset' && (
           <form className="mt-8 space-y-6" onSubmit={handlePasswordReset}>
             <div>
                <label htmlFor="email-reset" className="sr-only">Email address</label>
                <input
                  id="email-reset"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="appearance-none relative block w-full px-3 py-3 border border-border-color bg-glass-light placeholder-text-secondary text-text-primary rounded-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
               <div className="flex items-center justify-between">
                 <div className="text-sm">
                    <a href="#" onClick={(e) => { e.preventDefault(); setView('signin'); }} className="font-medium text-primary hover:text-primary-hover">Back to Sign in</a>
                 </div>
              </div>
              <div>
                <button
                  type="submit"
                  className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface focus:ring-primary"
                >
                  Send Reset Link
                </button>
              </div>
           </form>
        )}

        {view === 'reset_sent' || view === 'pending_approval' ? (
             <div className="text-center mt-6">
                <button
                  onClick={() => setView('signin')}
                  className="font-medium text-primary hover:text-primary-hover text-sm"
                >
                  Back to Sign in
                </button>
              </div>
        ) : null}

      </div>
    </div>
  );
};

export default LoginPage;
