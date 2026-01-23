import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import LandingPage from './components/LandingPage';
import Register from './components/Register';
import Login from './components/Login';
import StudentDashboard from './components/student/StudentDashboard';
import TutorFeed from './components/student/TutorFeed';
import TutorPostDetails from './components/student/TutorPostDetails';
import FindTutor from './components/student/FindTutor';
import PostTuition from './components/student/PostTuition';
import StudentProfile from './components/student/StudentProfile';
import StudentChangePassword from './components/student/ChangePassword';
import TutorDashboard from './components/tutor/TutorDashboard';
import TuitionFeed from './components/tutor/TuitionFeed';
import TuitionPostDetails from './components/tutor/TuitionPostDetails';
import TutorPostTuition from './components/tutor/PostTuition';
import TutorProfile from './components/tutor/TutorProfile';
import TutorChangePassword from './components/tutor/ChangePassword';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/tutors" element={<TutorFeed />} />
          <Route path="/student/tutor/:id" element={<TutorPostDetails />} />
          <Route path="/student/find" element={<FindTutor />} />
          <Route path="/student/post" element={<PostTuition />} />
          <Route path="/student/profile" element={<StudentProfile />} />
          <Route path="/student/change-password" element={<StudentChangePassword />} />

          {/* Tutor Routes */}
          <Route path="/tutor/dashboard" element={<TutorDashboard />} />
          <Route path="/tutor/tuition-feed" element={<TuitionFeed />} />
          <Route path="/tutor/post/:id" element={<TuitionPostDetails />} />
          <Route path="/tutor/post-tuition" element={<TutorPostTuition />} />
          <Route path="/tutor/profile" element={<TutorProfile />} />
          <Route path="/tutor/change-password" element={<TutorChangePassword />} />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </div>
    </BrowserRouter>
  );
}
