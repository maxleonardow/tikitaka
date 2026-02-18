import React, { useState } from 'react';
import PlayersSearchPage from './PlayersSearchPage';
import TeamsSearchPage from './TeamsSearchPage';

const TABS = [
  { key: 'players', label: 'Jugadores' },
  { key: 'teams', label: 'Equipos' },
  { key: 'ranking', label: 'Ranking' },
];

export default function DraftPage() {
  const [activeTab, setActiveTab] = useState('players');

  return (
    <div className="p-4">
      {/* Tab bar */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 text-sm font-semibold py-2.5 rounded-lg transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-white text-[#0E8828] shadow-sm'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'players' && <PlayersSearchPage />}
      {activeTab === 'teams' && <TeamsSearchPage />}
      {activeTab === 'ranking' && <PlayersSearchPage isRanking />}
    </div>
  );
}
