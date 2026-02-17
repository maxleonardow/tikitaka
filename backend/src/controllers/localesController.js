function getLanguages(req, res) {
  res.json({ languages: ['es'], current: 'es' });
}

function getMessages(req, res) {
  res.json({
    notification: {
      'game.players.accepted': 'se ha unido a tu partido',
      'game.players.leave': 'ha salido de tu partido',
      'game.update': 'ha actualizado el partido',
      'game.cancel': 'ha cancelado el partido',
      'game.qualify': 'califica a los jugadores del partido',
      'game.played_soon': 'tu partido comienza pronto',
      'team.players.join': 'quiere unirse a tu equipo',
      'team.players.new': 'te ha invitado a un equipo',
      'team.players.accepted': 'has sido aceptado en el equipo',
      'team.update': 'ha actualizado el equipo',
      'team.delete': 'ha eliminado el equipo',
      'user.friend.add': 'te ha enviado solicitud de amistad',
      'user.friend.accept': 'ha aceptado tu solicitud de amistad'
    },
    auth: {
      login: 'Iniciar sesion',
      register: 'Registrarse',
      logout: 'Cerrar sesion',
      forgot_password: 'Olvidaste tu contrasena?'
    },
    global: {
      save: 'Guardar', cancel: 'Cancelar', delete: 'Eliminar',
      edit: 'Editar', create: 'Crear', search: 'Buscar',
      loading: 'Cargando...', no_results: 'Sin resultados',
      confirm: 'Confirmar', back: 'Volver'
    }
  });
}

module.exports = { getLanguages, getMessages };
