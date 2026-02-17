const config = require('../config');

function formatEnum(value, list) {
  if (value == null) return null;
  const item = list.find(i => i.value === value);
  return item ? { value: item.value, label: item.label } : { value, label: String(value) };
}

function formatGender(value, type = 'USER') {
  return formatEnum(value, config.GENDERS[type] || config.GENDERS.USER);
}

function formatPosition(value) {
  return formatEnum(value, config.POSITIONS);
}

function formatGameStatus(value) {
  return formatEnum(value, config.GAME_STATUS);
}

function formatDate(unixTs) {
  if (!unixTs) return null;
  const d = new Date(unixTs * 1000);
  return d.toISOString();
}

function formatUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    firstname: user.firstname,
    lastname: user.lastname,
    name: user.name,
    username: user.username,
    email: user.email,
    description: user.description,
    img: user.img,
    position: formatPosition(user.position),
    gender: formatGender(user.gender),
    birthday: user.birthday,
    phone: user.phone,
    location_lat: user.location_lat,
    location_lng: user.location_lng,
    formatted_location: user.formatted_location,
    active: !!user.active,
    created_at: user.created_at
  };
}

function formatUserMin(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    firstname: user.firstname,
    lastname: user.lastname,
    username: user.username,
    img: user.img
  };
}

module.exports = { formatEnum, formatGender, formatPosition, formatGameStatus, formatDate, formatUser, formatUserMin };
