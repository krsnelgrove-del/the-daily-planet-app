

export function getCurrentMeridianLocation(date = new Date(), degreesPerHour = 15) {
    const utcHrs = 
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600 +
    date.getUTCMilliseconds() / 3600000;

    let solarMeridianLocation = ((utcHrs - 12) * degreesPerHour);

    if (solarMeridianLocation > 180) solarMeridianLocation -= 360;
    if (solarMeridianLocation < -180) solarMeridianLocation += 360;

    return solarMeridianLocation;
}