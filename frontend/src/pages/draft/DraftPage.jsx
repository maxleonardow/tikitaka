import React, { useState } from 'react';
import PlayersSearchPage from './PlayersSearchPage';
import TeamsSearchPage from './TeamsSearchPage';

const TABS = [
  { key: 'players', label: 'Jugadores' },
  { key: 'teams', label: 'Equipos' },
];

export default function DraftPage() {
  const [activeTab, setActiveTab] = useState('players');

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Explorar</h2>

      {/* Tab bar */}
      <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 text-sm font-medium py-2 rounded-md transition ${
              activeTab === tab.key
                ? 'bg-white text-[#0E8828] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'players' ? <PlayersSearchPage /> : <TeamsSearchPage />}
    </div>
  );
}
