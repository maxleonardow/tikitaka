import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import useSettingsStore from './store/settingsStore';
import { connectSocket, disconnectSocket } from './api/socket';

// Layout
import MainLayout from './layouts/MainLayout';

// Auth
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Games
import GamesPage from './pages/games/GamesPage';
import GameDetailPage from './pages/games/GameDetailPage';
import GameCreatePage from './pages/games/GameCreatePage';

// Draft
import DraftPage from './pages/draft/DraftPage';
import PlayersSearchPage from './pages/draft/PlayersSearchPage';
import TeamsSearchPage from './pages/draft/TeamsSearchPage';

// Profile
import MyProfilePage from './pages/profile/MyProfilePage';
import ProfileEditPage from './pages/profile/ProfileEditPage';
import ProfileShowPage from './pages/profile/ProfileShowPage';

// Teams
import TeamDetailPage from './pages/teams/TeamDetailPage';
import TeamCreatePage from './pages/teams/TeamCreatePage';

// Alerts
import AlertsPage from './pages/alerts/AlertsPage';

// Chat
import ChatRoomPage from './pages/chat/ChatRoomPage';

// Tournaments
import TournamentsPage from './pages/tournaments/TournamentsPage';
import TournamentDetailPage from './pages/tournaments/TournamentDetailPage';

// Friends
import FriendRequestsPage from './pages/friends/FriendRequestsPage';

// Home
import HomePage from './pages/home/HomePage';

import './App.css';

function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const token = useAuthStore((s) => s.token);
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);

  useEffect(() => {
    if (token) {
      connectSocket(token);
      fetchSettings();
    }
    return () => disconnectSocket();
  }, [token, fetchSettings]);

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected with bottom tabs */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/home" replace />} />

        {/* Home */}
        <Route path="home" element={<HomePage />} />

        {/* Games */}
        <Route path="games" element={<GamesPage />} />
        <Route path="games/create" element={<GameCreatePage />} />
        <Route path="games/:id" element={<GameDetailPage />} />

        {/* Draft */}
        <Route path="draft" element={<DraftPage />} />
        <Route path="draft/players" element={<PlayersSearchPage />} />
        <Route path="draft/teams" element={<TeamsSearchPage />} />

        {/* Profile */}
        <Route path="profile" element={<MyProfilePage />} />
        <Route path="profile/edit" element={<ProfileEditPage />} />
        <Route path="users/:id" element={<ProfileShowPage />} />

        {/* Teams */}
        <Route path="teams/create" element={<TeamCreatePage />} />
        <Route path="teams/:id" element={<TeamDetailPage />} />

        {/* Alerts */}
        <Route path="alerts" element={<AlertsPage />} />

        {/* Chat */}
        <Route path="chat/:room" element={<ChatRoomPage />} />

        {/* Tournaments */}
        <Route path="tournaments" element={<TournamentsPage />} />
        <Route path="tournaments/:id" element={<TournamentDetailPage />} />

        {/* Friends */}
        <Route path="friends/requests" element={<FriendRequestsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
