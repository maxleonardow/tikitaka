module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'tikitaka-demo-secret-2024',
  jwtExpiresIn: '7d',
  port: process.env.PORT || 3000,
  timezone: 'America/Mexico_City',
  dateFormat: 'DD/MM/YYYY',
  datetimeFormat: 'DD/MM/YYYY HH:mm:ss',

  GENDERS: {
    USER: [
      { value: 1, label: 'Masculino' },
      { value: 2, label: 'Femenino' }
    ],
    TEAM: [
      { value: 1, label: 'Masculino' },
      { value: 2, label: 'Femenino' },
      { value: 3, label: 'Mixto' }
    ],
    GAME: [
      { value: 1, label: 'Masculino' },
      { value: 2, label: 'Femenino' },
      { value: 3, label: 'Mixto' }
    ]
  },

  POSITIONS: [
    { value: 1, label: 'Portero' },
    { value: 2, label: 'Delantero' },
    { value: 3, label: 'Medio' },
    { value: 4, label: 'Defensa' }
  ],

  GAME_STATUS: [
    { value: 1, label: 'Por Jugar' },
    { value: 2, label: 'Jugado' },
    { value: 3, label: 'Cancelado' },
    { value: 4, label: 'Finalizado' }
  ],

  GAME_PAYMENT: [
    { value: 1, label: 'En la cancha' }
  ],

  GAME_TYPE: [
    { value: 1, label: 'Entre Jugadores' }
  ],

  TOURNAMENT_TYPE: [
    { value: 1, label: 'Torneo' },
    { value: 2, label: 'Liga' }
  ],

  TEAM_USER_STATUS: {
    PENDING: 1,
    ACCEPTED: 2,
    REJECTED: 3,
    PENDING_INVITATION: 4
  },

  GAME_USER_STATUS: {
    PENDING: 1,
    ACCEPTED: 2
  },

  ACTIVITY_TYPES: [
    { value: 1, label: 'Ha creado un partido' },
    { value: 2, label: 'Se ha anotado en un partido' },
    { value: 3, label: 'Ha creado un equipo' },
    { value: 4, label: 'Se ha unido a un equipo' }
  ],

  NOTIFICATION_CODES: {
    GAME_PLAYER_ACCEPTED: 'game.players.accepted',
    GAME_PLAYER_LEAVE: 'game.players.leave',
    GAME_UPDATE: 'game.update',
    GAME_CANCEL: 'game.cancel',
    GAME_QUALIFY: 'game.qualify',
    GAME_PLAYED_SOON: 'game.played_soon',
    TEAM_PLAYER_JOIN: 'team.players.join',
    TEAM_PLAYER_NEW: 'team.players.new',
    TEAM_PLAYER_ACCEPTED: 'team.players.accepted',
    TEAM_UPDATE: 'team.update',
    TEAM_DELETE: 'team.delete',
    FRIEND_ADD: 'user.friend.add',
    FRIEND_ACCEPT: 'user.friend.accept'
  }
};
