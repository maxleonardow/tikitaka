import { create } from 'zustand';
import api from '../api/client';

const useSettingsStore = create((set) => ({
  positions: [],
  genders: { USER: [], TEAM: [], GAME: [] },
  gameStatuses: [],
  gameModes: [],
  gamePayments: [],
  gameTypes: [],
  tournamentTypes: [],
  loaded: false,

  fetchSettings: async () => {
    try {
      const { data } = await api.get('/settings');
      // API returns: genders.user/team/game (lowercase), game_status, game_modes, etc.
      const g = data.genders || {};
      set({
        positions: data.positions || [],
        genders: {
          USER: g.USER || g.user || [],
          TEAM: g.TEAM || g.team || [],
          GAME: g.GAME || g.game || [],
        },
        gameStatuses: data.gameStatuses || data.game_status || [],
        gameModes: data.gameModes || data.game_modes || [],
        gamePayments: data.gamePayments || data.game_payment || [],
        gameTypes: data.gameTypes || data.game_type || [],
        tournamentTypes: data.tournamentTypes || data.tournament_type || [],
        loaded: true,
      });
    } catch (err) {
      console.error('Failed to fetch settings', err);
    }
  },

  getPositionLabel: (value) => {
    const positions = useSettingsStore.getState().positions;
    return positions.find((p) => p.value === value)?.label || '';
  },

  getGenderLabel: (type, value) => {
    const genders = useSettingsStore.getState().genders;
    return (genders[type] || []).find((g) => g.value === value)?.label || '';
  },

  getGameStatusLabel: (value) => {
    const statuses = useSettingsStore.getState().gameStatuses;
    return statuses.find((s) => s.value === value)?.label || '';
  },

  getGameModeLabel: (id) => {
    const modes = useSettingsStore.getState().gameModes;
    return modes.find((m) => m.id === id)?.name || '';
  },
}));

export default useSettingsStore;
