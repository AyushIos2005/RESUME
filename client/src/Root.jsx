import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { RedirectToSignIn, SignedIn, SignedOut } from '@clerk/clerk-react'
import Hero    from './pages/Hero'
import Profile from './pages/Profile'

export default function Root() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Hero />} />
        <Route
          path="/profile"
          element={
            <>
              <SignedIn>
                <Profile />
              </SignedIn>
              <SignedOut>
                <RedirectToSignIn redirectUrl="/profile" />
              </SignedOut>
            </>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}